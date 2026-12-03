class BlinksAnalyzer:
    def __init__(self):
        self._time_unit_ms = 500

        self._dot_ms = self._time_unit_ms
        self._dash_ms = self._time_unit_ms * 3

        self._symbol_gap_ms = self._time_unit_ms
        self._letter_gap_ms = self._time_unit_ms * 3
        self._word_gap_ms = self._time_unit_ms * 7

        self._eyes_opened_start_time = None
        self._eyes_closed_start_time = None

    def get_time_unit_ms(self):
        return self._time_unit_ms

    def update_time_unit_ms(self, time_unit_ms):
        if time_unit_ms:
            self._time_unit_ms = time_unit_ms

    def get_eye_aspect_ratio(self, landmarks, side):
        if side == "left":
            upper = landmarks[0][159]
            lower = landmarks[0][145]
            outer = landmarks[0][33]
            inner = landmarks[0][133]

            vertical = abs(upper.y - lower.y)
            horizontal = abs(outer.x - inner.x)

            return vertical / horizontal
        elif side == "right":
            upper = landmarks[0][386]
            lower = landmarks[0][374]
            outer = landmarks[0][263]
            inner = landmarks[0][362]

            vertical = abs(upper.y - lower.y)
            horizontal = abs(outer.x - inner.x)

            return vertical / horizontal

    def is_blinking(self, landmarks):
        if not landmarks:
            return False

        leftEyeAspectRatio = self.get_eye_aspect_ratio(landmarks, "left")
        rightEyeAspectRatio = self.get_eye_aspect_ratio(landmarks, "right")

        if leftEyeAspectRatio < 0.2 and rightEyeAspectRatio < 0.2:
            return True
        else:
            return False

    def analyze_blink(self, landmarks, timestamp_ms):
        is_blinking = self.is_blinking(landmarks)

        # Eyes are opened
        if is_blinking == False:
            if self._eyes_opened_start_time is None:
                self._eyes_opened_start_time = timestamp_ms

                if self._eyes_closed_start_time is not None:

                    eyes_closed_duration = timestamp_ms - self._eyes_closed_start_time
                
                    self._eyes_closed_start_time = None
                
                    if eyes_closed_duration >= self._dash_ms:
                        return "-"
                    elif eyes_closed_duration >= self._dot_ms:
                        return "."
                    else:
                        return None
        # Eyes are closed
        else:
            if self._eyes_closed_start_time is None:
                self._eyes_closed_start_time = timestamp_ms
            
                if self._eyes_opened_start_time is not None:
                    eyes_opened_duration = timestamp_ms - self._eyes_opened_start_time
                
                    self._eyes_opened_start_time = None
                
                    if eyes_opened_duration >= self._word_gap_ms:
                        return "/"
                    elif eyes_opened_duration >= self._letter_gap_ms:
                        return " "
                    else:
                        return None