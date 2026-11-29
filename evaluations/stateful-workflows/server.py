"""Loopback-only synthetic server; no external services or durable database."""
import argparse
from http.cookies import SimpleCookie
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import json
from pathlib import Path
from uuid import uuid4
from accounts import Store


def make_server(port):
    store = Store()
    root = Path(__file__).parent

    class Handler(BaseHTTPRequestHandler):
        def log_message(self, *_args):
            pass

        def session_id(self):
            cookie = SimpleCookie(self.headers.get('Cookie', ''))
            return cookie['fixture'].value if 'fixture' in cookie else uuid4().hex

        def send_json(self, status, data, session=None):
            body = json.dumps(data).encode()
            self.send_response(status)
            self.send_header('Content-Type', 'application/json')
            self.send_header('Content-Length', str(len(body)))
            if session:
                self.send_header('Set-Cookie', f'fixture={session}; HttpOnly; SameSite=Strict; Path=/')
            self.end_headers()
            self.wfile.write(body)

        def do_GET(self):
            if self.path == '/api/session':
                session = self.session_id()
                return self.send_json(200, store.current(session), session)
            if self.path == '/api/accounts':
                return self.send_json(200, store.accounts)
            assets = {'/': ('index.html', 'text/html'), '/app.js': ('app.js', 'text/javascript')}
            if self.path not in assets:
                return self.send_json(404, {'error': 'Not found'})
            name, mime = assets[self.path]
            body = (root / name).read_bytes()
            self.send_response(200)
            self.send_header('Content-Type', mime + '; charset=utf-8')
            self.send_header('Content-Length', str(len(body)))
            self.end_headers()
            self.wfile.write(body)

        def do_POST(self):
            if not self.path.startswith('/api/'):
                return self.send_json(404, {'error': 'Not found'})
            try:
                length = int(self.headers.get('Content-Length', '0'))
                if not 0 <= length <= 8192:
                    return self.send_json(413, {'error': 'Payload too large'})
                data = json.loads(self.rfile.read(length))
            except (ValueError, UnicodeError):
                return self.send_json(400, {'error': 'Invalid JSON'})
            session = self.session_id()
            status, result = store.call(session, self.path.removeprefix('/api/'), data)
            self.send_json(status, result, session)

    return ThreadingHTTPServer(('127.0.0.1', port), Handler)


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--port', type=int, default=0)
    server = make_server(parser.parse_args().port)
    print(f'READY http://127.0.0.1:{server.server_port}', flush=True)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()
