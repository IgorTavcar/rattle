"""Single-player loopback bridge. One engine process holds the game."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Lock
import re
import subprocess
import sys

WEB = Path(__file__).resolve().parent / "web"
PORT = 18348
BATCH = re.compile(r"(?:reset \d{1,9}|left|right|turn|back|down|drop|hold|tick)"
                   r"(?: (?:reset \d{1,9}|left|right|turn|back|down|drop|hold|tick))*")


class Bridge(SimpleHTTPRequestHandler):
    # One connection for the whole game, and each answer in one packet.
    protocol_version = "HTTP/1.1"
    wbufsize = -1
    disable_nagle_algorithm = True

    def __init__(self, *args):
        super().__init__(*args, directory=str(WEB))

    def log_request(self, *args):
        pass

    def do_POST(self):
        # The custom header keeps other sites out, since they can't send it without CORS.
        size = self.headers.get("Content-Length", "")
        if not size.isdecimal() or int(size) > 2048 or self.headers.get("X-Tetris") != "1":
            self.close_connection = True
            self.send_error(400)
            return
        batch = self.rfile.read(int(size)).decode("ascii", "replace")
        if self.path != "/step" or not BATCH.fullmatch(batch):
            self.send_error(400)
            return
        with lock:
            try:
                engine.stdin.write(batch.encode() + b"\n")
                engine.stdin.flush()
                result = engine.stdout.readline()
            except BrokenPipeError:
                result = b""
        if not result:
            self.send_error(502, "Engine stopped")
            return
        self.send_response(200)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(result)))
        self.end_headers()
        self.wfile.write(result)


if __name__ == "__main__":
    lock = Lock()
    with ThreadingHTTPServer(("127.0.0.1", PORT), Bridge) as server:
        with subprocess.Popen([sys.argv[1]], stdin=subprocess.PIPE, stdout=subprocess.PIPE) as engine:
            print(f"Tetris at http://127.0.0.1:{PORT}", flush=True)
            try:
                server.serve_forever()
            except KeyboardInterrupt:
                pass
