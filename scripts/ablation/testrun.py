"""Runs node --test inside a container and reads per-case results from its JUnit report.

A case's id is `<repo-relative file> :: <suite > ... > name>`. node --test ignores reporter flags
placed after the file globs, so `npm test` is run as its script with the JUnit reporter inserted
after `node --test` (when the script starts that way; otherwise it runs as is, exit code only).
The bases have no `npm test` script of their own; build_condition adds 3dc4738's (the tooling
overlay), and without it test_command falls back to `node --test`, the bases' CI command. The
spec output still goes to stdout for the packets.
"""
import json
import shlex
import xml.etree.ElementTree as ET

REPORTERS = ('--test-reporter=spec --test-reporter-destination=stdout '
             '--test-reporter=junit --test-reporter-destination=/tmp/abl-junit.xml')
REPO_DIR = '/work/repo'


def parse_junit(xml_text, root=REPO_DIR):
    """{case id: 'pass' | 'fail' | 'skip'} from node's JUnit XML."""
    out = {}
    if not xml_text.strip():
        return out

    def walk(el, path):
        for child in el:
            if child.tag == 'testsuite':
                walk(child, path + [child.get('name', '')])
            elif child.tag == 'testcase':
                f = child.get('file') or ''
                if f.startswith(root + '/'):
                    f = f[len(root) + 1:]
                name = ' > '.join(path + [child.get('name', '')])
                tags = {c.tag for c in child}
                status = 'fail' if tags & {'failure', 'error'} else 'skip' if 'skipped' in tags else 'pass'
                key = f'{f} :: {name}'
                # A name used twice in a file: keep the worse result.
                if out.get(key) != 'fail':
                    out[key] = status
    walk(ET.fromstring(xml_text), [])
    return out


def node_test(container, files, timeout=1800):
    """Run `node --test` on the given files; returns (exit code, spec output, {id: status})."""
    cmd = f'rm -f /tmp/abl-junit.xml; node --test {REPORTERS} ' + ' '.join(map(shlex.quote, files))
    code, out = container.sh(cmd, timeout=timeout)
    _, xml = container.sh('cat /tmp/abl-junit.xml 2>/dev/null')
    return code, out, parse_junit(xml if xml.lstrip().startswith('<') else '')


def test_command(package_json_text):
    """The scoring tree's test command: its `npm test` script (the tooling overlay's), or,
    without one, `node --test`, the command the bases' .github/workflows/check.yml runs. Fixed
    per task, so an agent's change to package.json does not change what is run."""
    try:
        return json.loads(package_json_text)['scripts']['test']
    except (ValueError, KeyError, TypeError):
        return 'node --test'


def npm_test(container, command, timeout=3600):
    """The test command, per case when it is `node --test ...`. Returns (code, output, cases or
    None)."""
    if command == 'node --test' or command.startswith('node --test '):
        rest = command[len('node --test'):]
        cmd = f'rm -f /tmp/abl-junit.xml; node --test {REPORTERS}{rest} 2>&1'
        code, out = container.sh(cmd, timeout=timeout)
        _, xml = container.sh('cat /tmp/abl-junit.xml 2>/dev/null')
        return code, out, parse_junit(xml if xml.lstrip().startswith('<') else '')
    code, out = container.sh(f'{command} 2>&1', timeout=timeout)
    return code, out, None
