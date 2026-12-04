from fastapi import APIRouter, Request

from app.schemas.face_landmarker_result import FaceLandmarkerResult

router = APIRouter()

@router.post('/face-landmarker-result')
async def create_face_landmarker_result(face_landmark_result: FaceLandmarkerResult, request: Request):
    request.app.state.camera.update_timestamp_ms(int(face_landmark_result.timestampMS))

    if face_landmark_result.faceLandmarks is not None and face_landmark_result.faceLandmarks[0] is not None:
        request.app.state.eyes_detector.set_face_landmarks(face_landmark_result.faceLandmarks[0])
    #print("Face Blendshapes:", faceLandmarkerResult.faceBlendshapes)
    
    #print(request.app.state.eyes_detector.get_face_landmarks())

    return {"message": "FACE DATA RECEIVED!"}