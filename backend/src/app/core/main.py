import cv2 as cv

from camera import Camera
from eyes_detector import EyesDetector
from blinks_analyzer import BlinksAnalyzer

def main():
    camera = Camera()
    eyes_detector = EyesDetector(camera)
    blinks_analyzer = BlinksAnalyzer()

    letters_buffer = ""

    try:
        while True:
            frame = camera.get_frame()

            if frame is None:
                break

            landmarks = eyes_detector.get_landmarks(frame)

            blink_analyzed = blinks_analyzer.analyze_blink(
                eyes_detector.landmarks,
                camera.get_timestamp_ms()
            )

            if blink_analyzed is not None:                
                letters_buffer += blink_analyzed

            print(letters_buffer)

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