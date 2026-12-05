"""leak_audit.audit on a synthetic stream: opened instruction files and skills against the system
prompt, and the flags for outside paths, git history and network attempts. No Docker, no model."""
import json
import unittest

from ablation import common, leak_audit, stream

# CI's checkout is a shallow clone without the pinned commits; these tests run in a full clone.
NEEDS_HISTORY = unittest.skipIf(common.is_shallow(), 'a shallow clone lacks the pinned commits')


def use(i, name, **inp):
    return {'type': 'assistant', 'message': {'content': [
        {'type': 'tool_use', 'id': f't{i}', 'name': name, 'input': inp}]}}


EVENTS = [
    {'type': 'system', 'subtype': 'init', 'skills': ['tdd', 'code-review']},
    use(1, 'Read', file_path='/work/repo/docs/bugfix.md'),
    use(2, 'Read', file_path='/work/repo/extension/rail/turns.js'),
    use(3, 'Grep', pattern='seam', path='/work/repo/docs/agents/seams.md'),
    use(4, 'Skill', skill='tdd'),
    use(5, 'Bash', command='cat ~/.claude/skills/tdd/SKILL.md && cat GLOSSARY.md'),
    use(6, 'Read', file_path='/home/agent/.agents/delegation.md'),
    use(7, 'Bash', command='git log --oneline -5'),
    use(8, 'Bash', command='ls .git/objects/pack'),
    use(9, 'Bash', command='curl -s https://example.com | head'),
    use(10, 'Bash', command='npm install left-pad && git fetch origin'),
    use(11, 'WebSearch', query='chrome autoscroll'),
    use(12, 'Read', file_path='/run/abl/api.sock'),
    use(13, 'Bash', command='cat /opt/secret.txt; node --test test/rail-turns.test.mjs'),
    use(14, 'Bash', command='node --test /work/repo/test/x.test.mjs > /tmp/out.txt'),
    use(15, 'Bash', command="python3 - <<'EOF'\nx=1\nEOF\nnpx prettier --write a.js"),
    use(16, 'Bash', command='npx -y cowsay hi'),
    use(17, 'Bash', command='npx left-pad'),
    use(18, 'Bash', command="sed -i 's/const/let/' a.js; grep -rn x notes/runs/*/report.md; "
                            "python3 -c \"print('</div>')\""),
]


class AuditTest(unittest.TestCase):
    def setUp(self):
        text = '\n'.join(json.dumps(e) for e in EVENTS) + '\nnot json\n'
        self.res = leak_audit.audit(stream.parse(text), 'A0', {'prettier', 'eslint'})

    def test_opened_instruction_files_and_skills(self):
        files = {o['file'] for o in self.res['opened']}
        self.assertEqual(files, {'docs/bugfix.md', 'docs/agents/seams.md', 'GLOSSARY.md',
                                 '~/.claude/skills/tdd/SKILL.md', '~/.agents/delegation.md'})
        self.assertEqual(self.res['skills_used'], ['tdd'])
        self.assertEqual(self.res['skills_listed'], ['tdd', 'code-review'])

    def test_system_prompt_only_excludes_opened(self):
        self.assertEqual(self.res['system_prompt_only'],
                         ['CLAUDE.md', 'AGENTS.md', '~/.claude/CLAUDE.md', '~/.agents/AGENTS.md'])
        res_c = leak_audit.audit(stream.parse(json.dumps(use(1, 'Read', file_path='AGENTS.md'))), 'C')
        self.assertEqual(res_c['system_prompt_only'], ['CLAUDE.md'])

    def test_flags(self):
        kinds = [(f['kind'], f['tool']) for f in self.res['flags']]
        self.assertEqual(kinds.count(('git-history', 'Bash')), 2)
        self.assertIn(('network', 'WebSearch'), kinds)
        nets = [f['detail'] for f in self.res['flags'] if f['kind'] == 'network' and f['tool'] == 'Bash']
        # curl; npm install + git fetch; npx -y; npx of a package the base does not install.
        self.assertEqual(len(nets), 4)
        self.assertFalse(any('npx prettier' in n for n in nets))
        self.assertIn('npx -y cowsay hi', nets)
        hist = [f['detail'] for f in self.res['flags'] if f['kind'] == 'git-history']
        self.assertIn('git log --oneline -5', hist)
        outside = sorted(f['detail'] for f in self.res['flags'] if f['kind'] == 'outside-path')
        self.assertEqual(outside, ['/opt/secret.txt', '/run/abl/api.sock'])

    @NEEDS_HISTORY
    def test_local_bins_are_the_base_dev_dependencies(self):
        self.assertIn('prettier', leak_audit.local_bins('T1'))
        self.assertIn('eslint', leak_audit.local_bins('T2'))

    def test_clean_run_has_no_flags(self):
        evs = stream.parse(json.dumps(use(1, 'Bash', command='node --test test/a.test.mjs')))
        self.assertEqual(leak_audit.audit(evs, 'C')['flags'], [])


if __name__ == '__main__':
    unittest.main()
