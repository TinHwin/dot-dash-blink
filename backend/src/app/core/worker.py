import threading

class Worker:
    def __init__(self, app, target):
        self.app = app

        self.target = target

        self.run_event = threading.Event()
        self.stop_event = threading.Event()

        self.thread = None

    def start_thread(self):
        print("Thread Started")

        if self.thread is not None and self.thread.is_alive():
            self.resume_thread()

            return

        self.run_event.set()
        self.stop_event.clear()

        self.thread = threading.Thread(
            target=self.target,
            args=(self.app, self.run_event, self.stop_event),
            daemon=True
        )

        print("THREAD STARTING!")
        self.thread.start()

    def pause_thread(self):
        print("Thread Paused")

        if self.thread is not None and self.thread.is_alive():
            self.run_event.clear()

    def resume_thread(self):
        print("Thread Resumed")

        if self.thread is not None and self.thread.is_alive():
            self.run_event.set()
        else:
            print("RESTART")
            self.start_thread()

    def stop_thread(self):
        print("Thread Stopped")

        if self.thread is not None and self.thread.is_alive():
            self.run_event.set()
            self.stop_event.set()

            self.thread.join(timeout=1)

            if self.thread.is_alive():
                raise TimeoutError("ERROR")

    def is_thread_running(self):
        return (
            self.thread.is_alive()
            and self.run_event.is_set()
            and not self.stop_event.is_set()
        )

    def is_thread_alive(self):
        return (
            self.thread is not None
            and self.thread.is_alive()
        )