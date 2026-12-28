import os
os.environ.setdefault("KERAS_BACKEND", "torch")
os.environ.setdefault("TF_CPP_MIN_LOG_LEVEL", "3")
os.environ.setdefault("TF_ENABLE_ONEDNN_OPTS", "0")

import logging
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import ALLOWED_ORIGINS, DEFAULT_MODEL_ID, LOG_LEVEL
from app.routes import health, predict
from app.services.emotion_model import ModelManager
from app.services.face_detector import FaceDetector

logging.basicConfig(
    level=getattr(logging, LOG_LEVEL, logging.INFO),
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
)
logger = logging.getLogger("emotion_lens")


@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info("Loading face detector and default emotion model")
    app.state.detector = FaceDetector()
    app.state.model_manager = ModelManager(preload_default=True)
    app.state.model = app.state.model_manager.get(DEFAULT_MODEL_ID)
    logger.info("Detector and model manager ready")
    yield
    app.state.detector = None
    app.state.model_manager = None
    app.state.model = None


app = FastAPI(
    title="Emotion Lens API",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["GET", "POST"],
    allow_headers=["*"],
)

app.include_router(health.router)
app.include_router(predict.router)

