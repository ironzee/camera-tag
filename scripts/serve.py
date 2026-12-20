#!/usr/bin/env python3
"""Local development server. LAN/remote access is never opened by default."""
from argparse import ArgumentParser
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import ssl

p = ArgumentParser(description=__doc__)
p.add_argument('directory', type=Path)
p.add_argument('--bind', default='127.0.0.1')
p.add_argument('--port', type=int, default=8000)
p.add_argument('--cert', type=Path)
p.add_argument('--key', type=Path)
a = p.parse_args()
root = a.directory.resolve()
if not (root / 'index.html').is_file():
    p.error('The directory must contain the extracted web build or npm run build output.')
if bool(a.cert) != bool(a.key) or (a.bind != '127.0.0.1' and not a.cert):
    p.error('Non-loopback serving requires an explicit TLS certificate and key.')
if any(f.is_symlink() for f in root.rglob('*')):
    p.error('Use a self-contained build directory with no symbolic links.')
if any(f and (f.resolve() == root or root in f.resolve().parents) for f in (a.cert,a.key)):
    p.error('Keep both certificate and key outside the served build directory.')

class Handler(SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Permissions-Policy', 'camera=(self), microphone=(), geolocation=()')
        self.send_header('Referrer-Policy', 'no-referrer')
        self.send_header('X-Content-Type-Options', 'nosniff')
        super().end_headers()

with ThreadingHTTPServer((a.bind,a.port), partial(Handler,directory=root)) as server:
    if a.cert:
        tls=ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER)
        tls.load_cert_chain(a.cert,a.key)
        server.socket=tls.wrap_socket(server.socket,server_side=True)
    print(f'Camera Tag · {"https" if a.cert else "http"}://{a.bind}:{server.server_port}/',flush=True)
    try: server.serve_forever()
    except KeyboardInterrupt: pass
