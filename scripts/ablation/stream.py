"""Reads Claude Code's stream-json output (stream.jsonl): its events, tool calls and tool results."""
import json
from pathlib import Path


def parse(text):
    """The JSON objects of a stream, one per line; other lines are skipped."""
    out = []
    for line in text.splitlines():
        try:
            ev = json.loads(line)
        except ValueError:
            continue
        if isinstance(ev, dict):
            out.append(ev)
    return out


def events(path):
    return parse(Path(path).read_text(errors='replace'))


def _content(ev):
    msg = ev.get('message') or {}
    c = msg.get('content')
    return c if isinstance(c, list) else []


def tool_uses(evs):
    """[{id, name, input}] in order."""
    return [{'id': b.get('id'), 'name': b.get('name'), 'input': b.get('input') or {}}
            for ev in evs if ev.get('type') == 'assistant'
            for b in _content(ev) if isinstance(b, dict) and b.get('type') == 'tool_use']


def result_text(block):
    c = block.get('content')
    if isinstance(c, str):
        return c
    if isinstance(c, list):
        return '\n'.join(x.get('text', '') for x in c if isinstance(x, dict))
    return ''


def tool_results(evs):
    """{tool_use_id: text}."""
    return {b.get('tool_use_id'): result_text(b)
            for ev in evs if ev.get('type') == 'user'
            for b in _content(ev) if isinstance(b, dict) and b.get('type') == 'tool_result'}


def final(evs):
    res = [ev for ev in evs if ev.get('type') == 'result']
    return res[-1] if res else None
