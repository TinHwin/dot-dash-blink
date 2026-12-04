from fastapi import APIRouter, Request

from app.schemas.camera_schema import IsCameraEnabled

router = APIRouter()

@router.post('/is-camera-enabled')
async def create_is_camera_on(is_camera_enabled: IsCameraEnabled, request: Request):
    request.app.state.camera.set_is_camera_enabled(is_camera_enabled)

    return {"message": "GOT CAMERA"}