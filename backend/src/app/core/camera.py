class Camera:
    def __init__(self):
        self._timestamp_ms = None

    def get_timestamp_ms(self):
        return self._timestamp_ms

    def update_timestamp_ms(self, timestamp_ms):
        self._timestamp_ms = timestamp_ms