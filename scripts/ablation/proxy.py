"""The host half of a run's only route out: an HTTP relay on a unix socket to the model API.

The container runs with --network none; inside, socat listens on 127.0.0.1:8317 and connects to
this socket (bind-mounted at /run/abl/api.sock). The container holds only a dummy credential
(DUMMY): this relay drops the request's Authorization and x-api-key headers and sets the real one
from the host's ANTHROPIC_AUTH_TOKEN (Authorization: Bearer) or ANTHROPIC_API_KEY (x-api-key),
so the real value never enters the container. Only the model routes Claude Code uses (ROUTES)
are forwarded, to the host, port and path prefix of $ANTHROPIC_BASE_URL (read from the
environment, never written down), over TLS when its scheme is https; anything else gets 403 and
is logged (method and path only) in `denied`. Responses stream back chunk by chunk (SSE).
"""
import http.client
import os
import socketserver
import threading
from http.server import BaseHTTPRequestHandler
from urllib.parse import urlparse, urlsplit

INNER_PORT = 8317
DUMMY = 'abl-dummy-credential'
ROUTES = {('POST', '/v1/messages'), ('POST', '/v1/messages/count_tokens')}
HOP = {'connection', 'keep-alive', 'proxy-authenticate', 'proxy-authorization', 'te', 'trailer',
       'transfer-encoding', 'upgrade', 'host', 'content-length'}
SECRET_HEADERS = {'authorization', 'x-api-key'}


def upstream():
    url = os.environ.get('ANTHROPIC_BASE_URL')
    if not url:
        raise SystemExit('ANTHROPIC_BASE_URL is not set')
    p = urlparse(url)
    port = p.port or (443 if p.scheme == 'https' else 80)
    return p.scheme, p.hostname, port, p.path.rstrip('/')


def inner_base_url():
    """ANTHROPIC_BASE_URL inside the container: the inner proxy (the relay adds the path prefix)."""
    return f'http://127.0.0.1:{INNER_PORT}'


def credential():
    """(header, value) of the host's real credential."""
    if os.environ.get('ANTHROPIC_AUTH_TOKEN'):
        return 'Authorization', f"Bearer {os.environ['ANTHROPIC_AUTH_TOKEN']}"
    if os.environ.get('ANTHROPIC_API_KEY'):
        return 'x-api-key', os.environ['ANTHROPIC_API_KEY']
    raise SystemExit('neither ANTHROPIC_AUTH_TOKEN nor ANTHROPIC_API_KEY is set')


def container_env():
    """The credential variable the container gets, holding only the dummy value."""
    name = 'ANTHROPIC_AUTH_TOKEN' if os.environ.get('ANTHROPIC_AUTH_TOKEN') else 'ANTHROPIC_API_KEY'
    return {name: DUMMY}


def allowed(method, path):
    return (method, urlsplit(path).path) in ROUTES


class _Handler(BaseHTTPRequestHandler):
    protocol_version = 'HTTP/1.1'

    def log_message(self, *args):
        pass

    def _body(self):
        if self.headers.get('Transfer-Encoding', '').lower() == 'chunked':
            out = b''
            while True:
                size = int(self.rfile.readline().split(b';')[0].strip() or b'0', 16)
                if size == 0:
                    self.rfile.readline()
                    return out
                out += self.rfile.read(size)
                self.rfile.readline()
        n = int(self.headers.get('Content-Length') or 0)
        return self.rfile.read(n) if n else b''

    def _relay(self):
        relay = self.server.relay
        body = self._body()
        if not allowed(self.command, self.path):
            relay.denied.append(f'{self.command} {urlsplit(self.path).path}')
            self.send_response(403)
            self.send_header('Content-Length', '0')
            self.end_headers()
            return
        headers = {k: v for k, v in self.headers.items()
                   if k.lower() not in HOP | SECRET_HEADERS}
        name, value = relay.credential
        headers[name] = value
        cls = http.client.HTTPSConnection if relay.scheme == 'https' else http.client.HTTPConnection
        conn = cls(relay.host, relay.port, timeout=900)
        try:
            conn.request(self.command, relay.prefix + self.path, body=body, headers=headers)
            resp = conn.getresponse()
            self.send_response(resp.status, resp.reason)
            for k, v in resp.getheaders():
                if k.lower() not in HOP:
                    self.send_header(k, v)
            self.send_header('Transfer-Encoding', 'chunked')
            self.end_headers()
            while True:
                chunk = resp.read1(65536)
                if not chunk:
                    break
                self.wfile.write(b'%x\r\n%s\r\n' % (len(chunk), chunk))
                self.wfile.flush()
            self.wfile.write(b'0\r\n\r\n')
        except OSError:
            self.close_connection = True
        finally:
            conn.close()

    do_POST = do_GET = do_PUT = do_PATCH = do_DELETE = do_OPTIONS = do_HEAD = _relay


class _Server(socketserver.ThreadingMixIn, socketserver.UnixStreamServer):
    daemon_threads = True


class Relay:
    """Serves on a unix socket path until close(); `denied` lists refused requests."""

    def __init__(self, path):
        self.path = str(path)
        self.scheme, self.host, self.port, self.prefix = upstream()
        self.credential = credential()
        self.denied = []
        self.server = _Server(self.path, _Handler)
        self.server.relay = self
        os.chmod(self.path, 0o600)
        threading.Thread(target=self.server.serve_forever, daemon=True).start()

    def close(self):
        self.server.shutdown()
        self.server.server_close()
        if os.path.exists(self.path):
            os.unlink(self.path)
