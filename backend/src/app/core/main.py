import cv2 as cv

from camera import Camera
from eyes_detector import EyesDetector
from blinks_analyzer import BlinksAnalyzer
from morse_decoder import MorseDecoder

@app.post("/face-landmarks")
async def receive_face_landmarks(face_landmarks):
    if not face_landmarks:
        return {
            "message": "No face landmarks"
        }

    landmarks = face_landmarks[0]

    print("Total landmarks:", len(landmarks))

    return {
        "message": "Landmarks recieved successfully"
    }

def main():
    camera = Camera()
    eyes_detector = EyesDetector(camera)
    blinks_analyzer = BlinksAnalyzer()
    morse_decoder = MorseDecoder()

    try:
        while True:
            frame = camera.get_frame()

            if frame is None:
                break

            landmarks = eyes_detector.get_landmarks(frame)

            morse = blinks_analyzer.analyze_blink(
                eyes_detector.landmarks,
                camera.get_timestamp_ms()
            )

            if morse is not None:                
                morse_decoder.update_morse_buffer(morse)

            print(morse_decoder.get_morse_buffer())

            print(morse_decoder.get_decoded_str())

            cv.imshow(
                "MediaPipe Facial Landmarks",
                frame
            )

            if cv.waitKey(1) & 0xFF == ord("q"):
                break 
    finally:
        camera.release()

if __name__ == "__main__":
    main()