import json
import zipfile
from pathlib import Path
import h5py
import numpy as np
import torch
import torch.nn as nn
import torch.nn.functional as F
import torchvision.models as tvm


class BlurPool(nn.Module):
    """Anti-aliased strided downsampling layer matching antialiased-cnns."""

    def __init__(self, channels: int, filt_size: int = 4, stride: int = 2):
        super().__init__()
        self.channels = channels
        self.filt_size = filt_size
        self.stride = stride
        self.pad = [
            int(1.0 * (filt_size - 1) / 2),
            int(1.0 * (filt_size - 1) / 2 + 0.5),
            int(1.0 * (filt_size - 1) / 2),
            int(1.0 * (filt_size - 1) / 2 + 0.5),
        ]
        self.register_buffer("filt", torch.zeros(channels, 1, filt_size, filt_size))

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        padded = F.pad(x, self.pad, mode="reflect")
        return F.conv2d(padded, self.filt, stride=self.stride, groups=self.channels)


class BasicConv2d(nn.Module):
    def __init__(self, in_planes: int, out_planes: int, kernel_size, stride=1, padding=0):
        super().__init__()
        self.conv = nn.Conv2d(in_planes, out_planes, kernel_size=kernel_size, stride=stride, padding=padding, bias=False)
        self.bn = nn.BatchNorm2d(out_planes, eps=0.001, momentum=0.1, affine=True)
        self.relu = nn.ReLU(inplace=False)

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        return self.relu(self.bn(self.conv(x)))


class Block35(nn.Module):
    def __init__(self, scale: float = 0.17):
        super().__init__()
        self.scale = scale
        self.branch0 = BasicConv2d(256, 32, kernel_size=1, stride=1)
        self.branch1 = nn.Sequential(
            BasicConv2d(256, 32, kernel_size=1, stride=1),
            BasicConv2d(32, 32, kernel_size=3, stride=1, padding=1),
        )
        self.branch2 = nn.Sequential(
            BasicConv2d(256, 32, kernel_size=1, stride=1),
            BasicConv2d(32, 32, kernel_size=3, stride=1, padding=1),
            BasicConv2d(32, 32, kernel_size=3, stride=1, padding=1),
        )
        self.conv2d = nn.Conv2d(96, 256, kernel_size=1, stride=1)
        self.relu = nn.ReLU(inplace=False)

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        out = torch.cat([self.branch0(x), self.branch1(x), self.branch2(x)], dim=1)
        out = self.conv2d(out)
        return self.relu(out * self.scale + x)


class Mixed6a(nn.Module):
    def __init__(self):
        super().__init__()
        self.branch0 = BasicConv2d(256, 384, kernel_size=3, stride=2)
        self.branch1 = nn.Sequential(
            BasicConv2d(256, 192, kernel_size=1, stride=1),
            BasicConv2d(192, 192, kernel_size=3, stride=1, padding=1),
            BasicConv2d(192, 256, kernel_size=3, stride=2),
        )
        self.branch2 = nn.MaxPool2d(3, stride=2)

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        return torch.cat([self.branch0(x), self.branch1(x), self.branch2(x)], dim=1)


class Block17(nn.Module):
    def __init__(self, scale: float = 0.10):
        super().__init__()
        self.scale = scale
        self.branch0 = BasicConv2d(896, 128, kernel_size=1, stride=1)
        self.branch1 = nn.Sequential(
            BasicConv2d(896, 128, kernel_size=1, stride=1),
            BasicConv2d(128, 128, kernel_size=(1, 7), stride=1, padding=(0, 3)),
            BasicConv2d(128, 128, kernel_size=(7, 1), stride=1, padding=(3, 0)),
        )
        self.conv2d = nn.Conv2d(256, 896, kernel_size=1, stride=1)
        self.relu = nn.ReLU(inplace=False)

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        out = torch.cat([self.branch0(x), self.branch1(x)], dim=1)
        out = self.conv2d(out)
        return self.relu(out * self.scale + x)


class Mixed7a(nn.Module):
    def __init__(self):
        super().__init__()
        self.branch0 = nn.Sequential(
            BasicConv2d(896, 256, kernel_size=1, stride=1),
            BasicConv2d(256, 384, kernel_size=3, stride=2),
        )
        self.branch1 = nn.Sequential(
            BasicConv2d(896, 256, kernel_size=1, stride=1),
            BasicConv2d(256, 256, kernel_size=3, stride=2),
        )
        self.branch2 = nn.Sequential(
            BasicConv2d(896, 256, kernel_size=1, stride=1),
            BasicConv2d(256, 256, kernel_size=3, stride=1, padding=1),
            BasicConv2d(256, 256, kernel_size=3, stride=2),
        )
        self.branch3 = nn.MaxPool2d(3, stride=2)

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        return torch.cat(
            [self.branch0(x), self.branch1(x), self.branch2(x), self.branch3(x)], dim=1
        )


class Block8(nn.Module):
    def __init__(self, scale: float = 0.20, no_relu: bool = False):
        super().__init__()
        self.scale = scale
        self.no_relu = no_relu
        self.branch0 = BasicConv2d(1792, 192, kernel_size=1, stride=1)
        self.branch1 = nn.Sequential(
            BasicConv2d(1792, 192, kernel_size=1, stride=1),
            BasicConv2d(192, 192, kernel_size=(1, 3), stride=1, padding=(0, 1)),
            BasicConv2d(192, 192, kernel_size=(3, 1), stride=1, padding=(1, 0)),
        )
        self.conv2d = nn.Conv2d(384, 1792, kernel_size=1, stride=1)
        if not no_relu:
            self.relu = nn.ReLU(inplace=False)

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        out = torch.cat([self.branch0(x), self.branch1(x)], dim=1)
        out = self.conv2d(out)
        out = out * self.scale + x
        return out if self.no_relu else self.relu(out)


def build_vggface2_features() -> nn.Sequential:
    return nn.Sequential(
        BasicConv2d(3, 32, kernel_size=3, stride=2),
        BasicConv2d(32, 32, kernel_size=3, stride=1),
        BasicConv2d(32, 64, kernel_size=3, stride=1, padding=1),
        nn.MaxPool2d(3, stride=2),
        BasicConv2d(64, 80, kernel_size=1, stride=1),
        BasicConv2d(80, 192, kernel_size=3, stride=1),
        BasicConv2d(192, 256, kernel_size=3, stride=2),
        nn.Sequential(*[Block35(scale=0.17) for _ in range(5)]),
        Mixed6a(),
        nn.Sequential(*[Block17(scale=0.10) for _ in range(10)]),
        Mixed7a(),
        nn.Sequential(*[Block8(scale=0.20) for _ in range(5)]),
        Block8(scale=1.0, no_relu=True),
    )


def build_resnext_aa_features(aa_filter_size: int = 4) -> nn.Sequential:
    base = tvm.resnext50_32x4d(weights=None)
    for layer_name in ("layer2", "layer3", "layer4"):
        layer = getattr(base, layer_name)
        block0 = layer[0]
        block0.conv2.stride = (1, 1)
        in_ch = block0.conv3.in_channels
        block0.conv3 = nn.Sequential(BlurPool(in_ch, aa_filter_size, stride=2), block0.conv3)
        if block0.downsample is not None:
            ds_in = block0.downsample[0].in_channels
            block0.downsample[0].stride = (1, 1)
            block0.downsample = nn.Sequential(
                BlurPool(ds_in, aa_filter_size, stride=2),
                block0.downsample[0],
                block0.downsample[1],
            )
    return nn.Sequential(
        base.conv1,
        base.bn1,
        base.relu,
        nn.Sequential(nn.MaxPool2d(kernel_size=3, stride=1, padding=1), BlurPool(64, aa_filter_size, stride=2)),
        base.layer1,
        base.layer2,
        base.layer3,
        base.layer4,
    )


def build_vgg19_aa_features(aa_filter_size: int = 4) -> nn.Sequential:
    feats = tvm.vgg19_bn(weights=None).features
    new_layers = []
    cur_ch = 3
    for layer in feats:
        if isinstance(layer, nn.Conv2d):
            cur_ch = layer.out_channels
            new_layers.append(layer)
        elif isinstance(layer, nn.MaxPool2d):
            new_layers.append(nn.MaxPool2d(kernel_size=2, stride=1))
            new_layers.append(BlurPool(cur_ch, aa_filter_size, stride=2))
        else:
            new_layers.append(layer)
    return nn.Sequential(*new_layers)


def build_backbone(arch_name: str, aa_filter_size: int = 4) -> nn.Module:
    if arch_name == "convnext":
        base = tvm.convnext_tiny(weights=None)
        return nn.Sequential(*base.features, base.classifier[0])
    if arch_name == "densenet":
        return nn.Sequential(tvm.densenet121(weights=None).features, nn.ReLU(inplace=False))
    if arch_name == "resnext":
        return build_resnext_aa_features(aa_filter_size)
    if arch_name == "vgg19":
        return build_vgg19_aa_features(aa_filter_size)
    if arch_name == "vggface2":
        return build_vggface2_features()
    raise ValueError(f"Unsupported backbone architecture: {arch_name}")


class KerasTorchClassifier(nn.Module):
    """Native PyTorch equivalent of the Keras + TorchBackboneWrapper emotion classifiers."""

    def __init__(
        self,
        arch_name: str,
        out_channels: int,
        num_classes: int = 7,
        aa_filter_size: int = 4,
        rescaling_scale: float = 1.0 / 255.0,
        rescaling_offset: float = 0.0,
        norm_mean: list[float] | None = None,
        norm_var: list[float] | None = None,
        emb_activation: str = "relu",
        head_norm_type: str = "batch_norm",
        head_norm_eps: float = 1e-3,
    ):
        super().__init__()
        self.rescaling_scale = rescaling_scale
        self.rescaling_offset = rescaling_offset
        if norm_mean is not None and norm_var is not None:
            std = [float(v) ** 0.5 for v in norm_var]
            self.register_buffer("norm_mean", torch.tensor(norm_mean, dtype=torch.float32).view(1, 3, 1, 1))
            self.register_buffer("norm_std", torch.tensor(std, dtype=torch.float32).view(1, 3, 1, 1))
        else:
            self.norm_mean = None
            self.norm_std = None

        self.backbone = build_backbone(arch_name, aa_filter_size)
        if head_norm_type == "layer_norm":
            self.head_norm: nn.Module = nn.LayerNorm(out_channels * 2, eps=head_norm_eps)
        else:
            self.head_norm = nn.BatchNorm1d(out_channels * 2, eps=head_norm_eps)
        self.fc1 = nn.Linear(out_channels * 2, 256)
        self.emb_act = nn.GELU() if emb_activation == "gelu" else nn.ReLU()
        self.fc2 = nn.Linear(256, num_classes)

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        # Input x is NCHW float32 in [0, 255]
        x = x * self.rescaling_scale + self.rescaling_offset
        if self.norm_mean is not None and self.norm_std is not None:
            x = (x - self.norm_mean) / self.norm_std
        feats = self.backbone(x)
        gap = feats.mean(dim=(2, 3))
        gmp = feats.amax(dim=(2, 3))
        cat = torch.cat([gap, gmp], dim=1)
        out = self.head_norm(cat)
        out = self.emb_act(self.fc1(out))
        logits = self.fc2(out)
        return torch.softmax(logits, dim=1)


def load_keras_zip_into_torch(keras_path: Path) -> KerasTorchClassifier:
    with zipfile.ZipFile(keras_path) as z:
        cfg = json.loads(z.read("config.json"))
        layers = {l["config"].get("name"): l["config"] for l in cfg["config"]["layers"]}
        resc = layers.get("rescaling", {})
        norm = layers.get("normalization", {})
        tbw = layers["torch_backbone_wrapper"]
        use_ln = "layer_normalization" in layers
        head_norm_cfg = layers["layer_normalization"] if use_ln else layers["batch_normalization"]
        emb = layers["fer_embedding"]

        model = KerasTorchClassifier(
            arch_name=tbw["arch_name"],
            out_channels=tbw["out_channels"],
            aa_filter_size=tbw.get("aa_filter_size", 4),
            rescaling_scale=float(resc.get("scale", 1.0 / 255.0)),
            rescaling_offset=float(resc.get("offset", 0.0)),
            norm_mean=norm.get("mean"),
            norm_var=norm.get("variance"),
            emb_activation=emb.get("activation", "relu"),
            head_norm_type="layer_norm" if use_ln else "batch_norm",
            head_norm_eps=float(head_norm_cfg.get("epsilon", 1e-3)),
        )

        with z.open("model.weights.h5") as f:
            with h5py.File(f, "r") as h:
                tbw_sd = {}
                prefix = "layers/torch_backbone_wrapper/vars/"
                h.visititems(
                    lambda n, o: tbw_sd.__setitem__(
                        n[len(prefix):], torch.as_tensor(np.array(o[()]))
                    )
                    if isinstance(o, h5py.Dataset) and n.startswith(prefix)
                    else None
                )
                model.backbone.load_state_dict(tbw_sd, strict=True)

                if use_ln:
                    model.head_norm.weight.data = torch.from_numpy(h["layers/layer_normalization/vars/0"][()].copy()).float()
                    model.head_norm.bias.data = torch.from_numpy(h["layers/layer_normalization/vars/1"][()].copy()).float()
                else:
                    model.head_norm.weight.data = torch.from_numpy(h["layers/batch_normalization/vars/0"][()].copy()).float()
                    model.head_norm.bias.data = torch.from_numpy(h["layers/batch_normalization/vars/1"][()].copy()).float()
                    model.head_norm.running_mean.data = torch.from_numpy(h["layers/batch_normalization/vars/2"][()].copy()).float()
                    model.head_norm.running_var.data = torch.from_numpy(h["layers/batch_normalization/vars/3"][()].copy()).float()

                model.fc1.weight.data = torch.from_numpy(h["layers/dense/vars/0"][()].copy()).float().t()
                model.fc1.bias.data = torch.from_numpy(h["layers/dense/vars/1"][()].copy()).float()
                model.fc2.weight.data = torch.from_numpy(h["layers/dense_1/vars/0"][()].copy()).float().t()
                model.fc2.bias.data = torch.from_numpy(h["layers/dense_1/vars/1"][()].copy()).float()

    model.eval()
    return model
