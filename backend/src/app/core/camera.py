class Camera:
    def __init__(self):
        self._is_camera_enabled = False

        self._timestamp_ms = None

    def get_is_camera_enabled(self):
        return self._is_camera_enabled

    def set_is_camera_enabled(self, is_camera_enabled):
        self._is_camera_enabled = is_camera_enabled

    def get_timestamp_ms(self):
        return self._timestamp_ms

    def update_timestamp_ms(self, timestamp_ms):
        self._timestamp_ms = timestamp_ms