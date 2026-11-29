"""Offline synthetic UI fixture; binds loopback and keeps all state in memory."""

import argparse
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import json
from pathlib import Path
from urllib.parse import urlsplit


def order_result(payload):
    if not isinstance(payload, dict):
        return 400, {"error": "Expected an object"}
    required = ("fullName", "email", "customerType")
    if any(not isinstance(payload.get(key), str) or not payload[key].strip() for key in required):
        return 422, {"error": "Complete the contact details"}
    if "@" not in payload["email"] or payload["customerType"] not in ("personal", "company"):
        return 422, {"error": "Invalid contact details"}
    if payload["customerType"] == "company":
        if any(not isinstance(payload.get(key), str) or not payload[key].strip()
               for key in ("companyName", "taxId")):
            return 422, {"error": "Company name and tax ID are required"}
    if payload.get("simulate_failure"):
        return 503, {"error": "Service unavailable. Please retry."}
    return 201, {"accepted": True}


def discount_status(role):
    return 200 if role == "admin" else 403


def make_server(port):
    root = Path(__file__).parent
    orders = []

    class Handler(BaseHTTPRequestHandler):
        def log_message(self, *_args):
            pass

        def send_json(self, status, body):
            data = json.dumps(body).encode()
            self.send_response(status)
            self.send_header("Content-Type", "application/json")
            self.send_header("Content-Length", str(len(data)))
            self.end_headers()
            self.wfile.write(data)

        def do_GET(self):
            path = urlsplit(self.path).path
            if path == "/api/orders":
                return self.send_json(200, orders)
            assets = {"/": ("index.html", "text/html"), "/app.js": ("app.js", "text/javascript")}
            if path not in assets:
                return self.send_json(404, {"error": "Not found"})
            name, mime = assets[path]
            data = (root / name).read_bytes()
            self.send_response(200)
            self.send_header("Content-Type", mime + "; charset=utf-8")
            self.send_header("Content-Length", str(len(data)))
            self.end_headers()
            self.wfile.write(data)

        def do_POST(self):
            path = urlsplit(self.path).path
            if path == "/api/discount":
                status = discount_status(self.headers.get("X-Fixture-Role"))
                return self.send_json(status, {"allowed": status == 200})
            if path != "/api/orders":
                return self.send_json(404, {"error": "Not found"})
            try:
                length = int(self.headers.get("Content-Length", "0"))
                if not 0 <= length <= 8192:
                    return self.send_json(413, {"error": "Payload too large"})
                payload = json.loads(self.rfile.read(length))
            except (ValueError, UnicodeError):
                return self.send_json(400, {"error": "Invalid JSON"})
            status, body = order_result(payload)
            if status == 201:
                body["id"] = len(orders) + 1
                orders.append({"id": body["id"], **payload})
            self.send_json(status, body)

    return ThreadingHTTPServer(("127.0.0.1", port), Handler)


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--port", type=int, default=0)
    args = parser.parse_args()
    server = make_server(args.port)
    print(f"READY http://127.0.0.1:{server.server_port}", flush=True)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()
