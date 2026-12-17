from fastapi import APIRouter

from src.app.routes import camera_route
from src.app.routes import face_route
from src.app.routes import morse_route
from src.app.routes import worker_route

router = APIRouter()

router.include_router(
    camera_route.router,
    prefix="/camera",
    tags=["camera"]
)

router.include_router(
    face_route.router,
    prefix="/face",
    tags=["face"]
)

router.include_router(
    morse_route.router,
    prefix="/morse",
    tags=["morse"]
)

router.include_router(
    worker_route.router,
    prefix="/worker",
    tags=["worker"]
)