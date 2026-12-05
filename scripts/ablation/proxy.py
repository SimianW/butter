"""The host half of a run's only route out: a unix socket that forwards to the model API.

The container runs with --network none; inside, socat listens on 127.0.0.1:8317 and connects to
this socket (bind-mounted at /run/abl/api.sock). Here each connection is relayed byte for byte to
the host and port of $ANTHROPIC_BASE_URL (read from the environment, never written down), over
TLS when its scheme is https. The host has no socat, so this is a small Python relay with the same
job: socat UNIX-LISTEN:<sock>,fork TCP:<host>:<port>.
"""
import os
import socket
import ssl
import threading
from urllib.parse import urlparse

INNER_PORT = 8317


def upstream():
    url = os.environ.get('ANTHROPIC_BASE_URL')
    if not url:
        raise SystemExit('ANTHROPIC_BASE_URL is not set')
    p = urlparse(url)
    port = p.port or (443 if p.scheme == 'https' else 80)
    return p.scheme, p.hostname, port, p.path.rstrip('/')


def inner_base_url():
    """What ANTHROPIC_BASE_URL is inside the container (the same path, on the inner proxy)."""
    return f'http://127.0.0.1:{INNER_PORT}{upstream()[3]}'


def _pump(src, dst):
    """Copy src to dst until EOF, then half-close dst so the other direction can finish."""
    try:
        while True:
            data = src.recv(65536)
            if not data:
                break
            dst.sendall(data)
    except OSError:
        pass
    try:
        dst.shutdown(socket.SHUT_WR)
    except OSError:
        pass


class Relay:
    """Listens on a unix socket path until close()."""

    def __init__(self, path):
        self.path = str(path)
        self.scheme, self.host, self.port, _ = upstream()
        self.sock = socket.socket(socket.AF_UNIX, socket.SOCK_STREAM)
        self.sock.bind(self.path)
        os.chmod(self.path, 0o600)
        self.sock.listen(64)
        self.closed = False
        threading.Thread(target=self._accept, daemon=True).start()

    def _accept(self):
        while not self.closed:
            try:
                conn, _ = self.sock.accept()
            except OSError:
                return
            threading.Thread(target=self._serve, args=(conn,), daemon=True).start()

    def _serve(self, conn):
        try:
            up = socket.create_connection((self.host, self.port), timeout=30)
            up.settimeout(None)
            if self.scheme == 'https':
                up = ssl.create_default_context().wrap_socket(up, server_hostname=self.host)
        except OSError:
            conn.close()
            return
        back = threading.Thread(target=_pump, args=(up, conn), daemon=True)
        back.start()
        _pump(conn, up)
        back.join()
        conn.close()
        up.close()

    def close(self):
        self.closed = True
        try:
            self.sock.close()
        finally:
            if os.path.exists(self.path):
                os.unlink(self.path)
