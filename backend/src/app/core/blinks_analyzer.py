class BlinksAnalyzer:
    def __init__(self):
        self._time_unit_ms = 500

        self._dot_ms = self._time_unit_ms
        self._dash_ms = self._time_unit_ms * 3

        self._symbol_gap_ms = self._time_unit_ms
        self._letter_gap_ms = self._time_unit_ms * 3
        self._word_gap_ms = self._time_unit_ms * 7

        self._eye_state = None
        self._eye_state_duration_ms = 0

    def get_time_unit_ms(self):
        return self._time_unit_ms

    def set_time_unit_ms(self, time_unit_ms):
        if time_unit_ms:
            self._time_unit_ms = time_unit_ms

    def get_eye_state(self):
        return self._eye_state

    def set_eye_state(self, eye_state):
        if eye_state == "eye_opened" or eye_state == "eye_closed":
            self._eye_state = eye_state

    def get_eye_state_duration_ms(self):
        return self._eye_state_duration_ms

    def set_eye_state_duration_ms(self, eye_state_duration_ms):
        if eye_state_duration_ms:
            self._eye_state_duration_ms = eye_state_duration_ms

    def analyze_blink(self):
        # Eyes are closed
        if self._eye_state == "eye_closed":
            if self._eye_state_duration_ms:
                print(self._eye_state)
                print(self._eye_state_duration_ms)
                if self._eye_state_duration_ms >= self._dash_ms:
                    self._eye_state = None
                    self._eye_state_duration_ms = 0
                    
                    return "-"
                elif self._eye_state_duration_ms >= self._dot_ms:
                    self._eye_state = None
                    self._eye_state_duration_ms = 0
                    
                    return "."
                else:
                    self._eye_state = None
                    self._eye_state_duration_ms = 0

                    return None
        # Eyes are opened
        elif self._eye_state == "eye_opened":
            if self._eye_state_duration_ms:
                print(self._eye_state)
                print(self._eye_state_duration_ms)
                if self._eye_state_duration_ms >= self._word_gap_ms:
                    self._eye_state = None
                    self._eye_state_duration_ms = 0
                
                    return "/"
                elif self._eye_state_duration_ms >= self._letter_gap_ms:
                    self._eye_state = None
                    self._eye_state_duration_ms = 0
                    
                    return " "
                else:
                    self._eye_state = None
                    self._eye_state_duration_ms = 0

                    return None