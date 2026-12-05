"""The model-API relay (proxy.py) and the secret handling around a run (run.py): the container's
credential is a dummy, the relay swaps in the real one and forwards only the model routes, and a
bundle holding a secret value is caught. Review finding L1. A local fake upstream; no Docker."""
import http.client
import http.server
import os
import socket
import subprocess
import tempfile
import threading
import unittest
from pathlib import Path
from unittest import mock

from ablation import proxy, run

REAL = 'real-secret-token-0123456789'


class _Upstream(http.server.BaseHTTPRequestHandler):
    seen = []

    def log_message(self, *a):
        pass

    def do_POST(self):
        n = int(self.headers.get('Content-Length') or 0)
        body = self.rfile.read(n)
        _Upstream.seen.append((self.path, dict(self.headers), body))
        out = b'event: ping\ndata: {}\n\n' * 3
        self.send_response(200)
        self.send_header('Content-Type', 'text/event-stream')
        self.send_header('Content-Length', str(len(out)))
        self.end_headers()
        self.wfile.write(out)

    do_GET = do_POST


class _UnixConnection(http.client.HTTPConnection):
    def __init__(self, path):
        super().__init__('localhost')
        self.unix_path = path

    def connect(self):
        self.sock = socket.socket(socket.AF_UNIX, socket.SOCK_STREAM)
        self.sock.connect(self.unix_path)


class RelayTest(unittest.TestCase):
    def setUp(self):
        _Upstream.seen = []
        self.up = http.server.ThreadingHTTPServer(('127.0.0.1', 0), _Upstream)
        threading.Thread(target=self.up.serve_forever, daemon=True).start()
        self.tmp = tempfile.TemporaryDirectory()
        env = {'ANTHROPIC_BASE_URL': f'http://127.0.0.1:{self.up.server_port}/prefix',
               'ANTHROPIC_AUTH_TOKEN': REAL}
        self.env = mock.patch.dict(os.environ, env)
        self.env.start()
        os.environ.pop('ANTHROPIC_API_KEY', None)
        self.relay = proxy.Relay(Path(self.tmp.name) / 'api.sock')

    def tearDown(self):
        self.relay.close()
        self.env.stop()
        self.up.shutdown()
        self.up.server_close()
        self.tmp.cleanup()

    def request(self, method, path, headers):
        c = _UnixConnection(self.relay.path)
        c.request(method, path, body=b'{"x":1}', headers=headers)
        r = c.getresponse()
        out = r.status, r.read()
        c.close()
        return out

    def test_injects_the_real_credential_and_drops_the_dummy(self):
        status, body = self.request('POST', '/v1/messages?beta=true',
                                    {'Authorization': f'Bearer {proxy.DUMMY}', 'x-api-key': 'k',
                                     'Content-Type': 'application/json'})
        self.assertEqual(status, 200)
        self.assertEqual(body.count(b'event: ping'), 3)
        path, headers, sent = _Upstream.seen[0]
        self.assertEqual(path, '/prefix/v1/messages?beta=true')
        self.assertEqual(headers.get('Authorization'), f'Bearer {REAL}')
        self.assertNotIn('x-api-key', {k.lower() for k in headers})
        self.assertNotIn(proxy.DUMMY, str(headers))
        self.assertEqual(sent, b'{"x":1}')

    def test_other_routes_are_refused_and_never_forwarded(self):
        for method, path in (('GET', '/v1/models'), ('POST', '/api/oauth/token'),
                             ('POST', '/v1/messages/../files')):
            status, _ = self.request(method, path, {})
            self.assertEqual(status, 403, path)
        self.assertEqual(_Upstream.seen, [])
        self.assertEqual(len(self.relay.denied), 3)


class EnvFileTest(unittest.TestCase):
    def test_env_file_holds_only_a_dummy(self):
        with tempfile.TemporaryDirectory() as d, mock.patch.dict(
                os.environ, {'ANTHROPIC_BASE_URL': 'http://h:1', 'ANTHROPIC_AUTH_TOKEN': REAL}):
            run.write_env_file(Path(d) / 'env')
            text = (Path(d) / 'env').read_text()
        self.assertNotIn(REAL, text)
        self.assertIn(f'ANTHROPIC_AUTH_TOKEN={proxy.DUMMY}', text)


class BundleScanTest(unittest.TestCase):
    def make_bundle(self, d, content, message='m'):
        env = {**run.agentdiff.ENV, 'GIT_AUTHOR_NAME': 'a', 'GIT_AUTHOR_EMAIL': 'a@x',
               'GIT_COMMITTER_NAME': 'a', 'GIT_COMMITTER_EMAIL': 'a@x'}
        repo = Path(d) / 'r'
        subprocess.run(['git', 'init', '-q', '-b', 'main', str(repo)], check=True, env=env)
        (repo / 'a.txt').write_text('clean\n')
        subprocess.run(['git', 'add', '-A'], cwd=repo, check=True, env=env)
        subprocess.run(['git', 'commit', '-qm', 'Initial commit'], cwd=repo, check=True, env=env)
        (repo / 'a.txt').write_text(content)
        subprocess.run(['git', 'commit', '-qam', message], cwd=repo, check=True, env=env)
        (repo / 'a.txt').write_text('clean again\n')
        subprocess.run(['git', 'commit', '-qam', 'later'], cwd=repo, check=True, env=env)
        subprocess.run(['git', 'bundle', 'create', '-q', str(Path(d) / 'b'), '--all'], cwd=repo,
                       check=True, env=env)
        return Path(d) / 'b'

    def test_secret_in_an_earlier_commit_or_message_is_found(self):
        with tempfile.TemporaryDirectory() as d:
            self.assertTrue(run.bundle_has_secret(self.make_bundle(d, f'tok={REAL}\n'), [REAL.encode()]))
        with tempfile.TemporaryDirectory() as d:
            b = self.make_bundle(d, 'x\n', message=f'leak {REAL}')
            self.assertTrue(run.bundle_has_secret(b, [REAL.encode()]))
        with tempfile.TemporaryDirectory() as d:
            self.assertFalse(run.bundle_has_secret(self.make_bundle(d, 'x\n'), [REAL.encode()]))


if __name__ == '__main__':
    unittest.main()
