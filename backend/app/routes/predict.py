from fastapi import APIRouter, File, Form, HTTPException, Request, UploadFile

from app.config import DEFAULT_MODEL_ID, MAX_UPLOAD_BYTES, MAX_UPLOAD_MB, MODEL_REGISTRY
from app.schemas.prediction import PredictResponse
from app.services.image_io import ImageError, load_image
from app.services.pipeline import analyze

router = APIRouter()


@router.get("/models")
def list_models() -> dict:
    return {
        "default": DEFAULT_MODEL_ID,
        "models": [
            {
                "id": cfg["id"],
                "name": cfg["name"],
                "subtitle": cfg["subtitle"],
            }
            for cfg in MODEL_REGISTRY.values()
        ],
    }


@router.post("/predict", response_model=PredictResponse)
def predict_emotion(
    request: Request,
    file: UploadFile = File(...),
    model: str = Form(DEFAULT_MODEL_ID),
) -> PredictResponse:
    detector = getattr(request.app.state, "detector", None)
    model_manager = getattr(request.app.state, "model_manager", None)
    default_model = getattr(request.app.state, "model", None)

    if detector is None or (model_manager is None and default_model is None):
        raise HTTPException(
            status_code=503,
            detail="Model is still loading. Please try again shortly.",
        )

    if model not in MODEL_REGISTRY:
        raise HTTPException(
            status_code=400,
            detail=f"Unknown model '{model}'. Valid options: {', '.join(MODEL_REGISTRY.keys())}",
        )

    selected_model = (
        model_manager.get(model) if model_manager is not None else default_model
    )

    # Read up to limit plus one byte to detect oversized uploads
    content = file.file.read(MAX_UPLOAD_BYTES + 1)
    if len(content) > MAX_UPLOAD_BYTES:
        raise HTTPException(
            status_code=413,
            detail=f"File exceeds maximum upload size of {MAX_UPLOAD_MB} MB.",
        )

    if not content:
        raise HTTPException(
            status_code=400,
            detail="The uploaded file is empty.",
        )

    try:
        image = load_image(content)
    except ImageError as exc:
        raise HTTPException(status_code=exc.status_code, detail=exc.message)

    return analyze(image, detector, selected_model)

