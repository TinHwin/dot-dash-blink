class EyesDetector:
    def __init__(self):
        self._face_landmarks = []

    def get_face_landmarks(self):
        return self._face_landmarks

    def set_face_landmarks(self, face_landmarks):
        self._face_landmarks = face_landmarks