"""Start the Knight's Tour app from this folder on an available local port."""

from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import webbrowser


PROJECT_DIR = Path(__file__).resolve().parent


def main() -> None:
    # Port 0 asks the operating system for a free port. This avoids accidentally
    # connecting to another project that may already be using localhost:8000.
    handler = partial(SimpleHTTPRequestHandler, directory=str(PROJECT_DIR))
    server = ThreadingHTTPServer(("127.0.0.1", 0), handler)
    host, port = server.server_address
    url = f"http://{host}:{port}/"

    print("=" * 62)
    print(" KNIGHT'S TOUR — LOCAL SERVER")
    print("=" * 62)
    print(f"Project folder : {PROJECT_DIR}")
    print(f"App URL        : {url}")
    print("The browser should open automatically.")
    print("Keep this window open while using the app.")
    print("Press Ctrl+C to stop the server.")
    print("=" * 62)

    webbrowser.open(url)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nServer stopped.")
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
