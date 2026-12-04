from fastapi import APIRouter

from app.api.routers import camera_route
from app.api.routers import face_route
from app.api.routers import morse_route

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
