from fastapi import APIRouter, Request

from src.app.schemas.camera_schema import IsCameraEnabled

router = APIRouter()

@router.post('/is-camera-enabled')
async def create_is_camera_enabled(is_camera_enabled: IsCameraEnabled, request: Request):
    request.app.state.camera.set_is_camera_enabled(is_camera_enabled)

    return {'message': is_camera_enabled}