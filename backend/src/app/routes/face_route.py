from fastapi import APIRouter, Request

from src.app.schemas.face_schema import FaceLandmarkerResult

router = APIRouter()

@router.post('/face-landmarker-result')
async def create_face_landmarker_result(face_landmarker_result: FaceLandmarkerResult, request: Request):
    request.app.state.camera.update_timestamp_ms(int(face_landmarker_result.timestamp_ms))

    if face_landmarker_result.face_landmarks is not None and face_landmarker_result.face_landmarks[0] is not None:
        request.app.state.eyes_detector.set_face_landmarks(face_landmarker_result.face_landmarks[0])

    return {"message": "Face Landmarker Result Received"}