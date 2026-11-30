import argparse
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import json
from pathlib import Path
from urllib.parse import parse_qs, urlsplit
from tasks import Store


def make_server(port):
    store = Store()
    root = Path(__file__).parent

    class Handler(BaseHTTPRequestHandler):
        def log_message(self, *_args):
            pass

        def send_json(self, status, value):
            body = json.dumps(value).encode()
            self.send_response(status)
            self.send_header('Content-Type', 'application/json')
            self.send_header('Content-Length', str(len(body)))
            self.end_headers()
            self.wfile.write(body)

        def do_GET(self):
            url = urlsplit(self.path)
            if url.path == '/api/tasks':
                query = parse_qs(url.query, keep_blank_values=True).get('q', [''])[0]
                return self.send_json(200, store.read(query))
            assets = {'/': ('index.html', 'text/html'), '/app.js': ('app.js', 'text/javascript')}
            if url.path not in assets:
                return self.send_json(404, {'error': 'Not found'})
            name, mime = assets[url.path]
            body = (root / name).read_bytes()
            self.send_response(200)
            self.send_header('Content-Type', mime + '; charset=utf-8')
            self.send_header('Content-Length', str(len(body)))
            self.end_headers()
            self.wfile.write(body)

        def do_POST(self):
            try:
                length = int(self.headers.get('Content-Length', '0'))
                if not 0 <= length <= 8192:
                    return self.send_json(413, {'error': 'Payload too large'})
                payload = json.loads(self.rfile.read(length) or b'{}')
            except (ValueError, UnicodeError):
                return self.send_json(400, {'error': 'Invalid JSON'})
            if self.path == '/api/reset':
                store.reset()
                return self.send_json(200, {'reset': True})
            if self.path != '/api/tasks':
                return self.send_json(404, {'error': 'Not found'})
            status, data = store.change(payload)
            self.send_json(status, data)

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
