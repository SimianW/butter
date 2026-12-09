"""Run with: python3 -m unittest discover -s scripts -p 'test_*.py'.

Runs the `run:` steps of .github/workflows/pr-body.yml, as a non-draft PR would, against a
throwaway head repository, so the tests judge whatever workflow is in this checkout. The
`pr-state` step runs against a fake `gh`, with the jq and openssl GitHub's runners have.
"""
import json
import os
from pathlib import Path
import re
import shutil
import subprocess
import sys
import tempfile
import unittest


ROOT = Path(__file__).resolve().parent.parent
WORKFLOW = ROOT / ".github" / "workflows" / "pr-body.yml"
GATE_COPIES = (
    "scripts/check-pr-body.py",
    "scripts/review-tier.py",
    "scripts/same-code.mjs",
    "scripts/read-caps.mjs",
    "scripts/list-items.mjs",
    "package.json",
    "package-lock.json",
    ".gitignore",
)
TYPES = "[opened, edited, synchronize, reopened, ready_for_review]"
DRAFT_ONLY = "${{ needs.pr-state.outputs.draft != 'false' }}"
NOT_DRAFT = "${{ needs.pr-state.outputs.draft == 'false' }}"
STATE_ENV = {"github.token": "t0ken", "github.repository": "o/r", "github.event.pull_request.number": "7"}
# Stands in for `gh`: answers `gh api` for PR 7 with $FAKE_PR, or fails when it is empty.
FAKE_GH = f"""#!{sys.executable}
import os, sys
if sys.argv[1:] != ["api", "repos/o/r/pulls/7"] or os.environ["GH_TOKEN"] != "t0ken" or not os.environ["FAKE_PR"]:
    sys.exit("gh: HTTP 502")
print(os.environ["FAKE_PR"])
"""
EXPRESSION = re.compile(r"\$\{\{\s*(.*?)\s*\}\}")
KEY = re.compile(r"([A-Za-z0-9_.-]+):(?: +(.*))?")


class WorkflowYaml:
    """The subset of YAML pr-body.yml uses: block mappings, sequences of mappings, `|` block
    scalars, quoted and plain scalars, and whole-line comments. Flow values such as `[a, b]` stay
    as their text."""

    def __init__(self, text):
        self.lines = text.splitlines()
        self.i = 0

    @classmethod
    def parse(cls, text):
        parser = cls(text)
        value = parser.block(0)
        if parser.peek() is not None:
            raise ValueError(f"line {parser.i + 1}: unexpected indentation")
        return value

    def peek(self):
        """(indent, text) of the next line that is not blank or a comment, or None at the end."""
        while self.i < len(self.lines):
            line = self.lines[self.i]
            text = line.strip()
            if text and not text.startswith("#"):
                return len(line) - len(line.lstrip(" ")), text
            self.i += 1
        return None

    def block(self, indent):
        """The mapping or sequence whose lines start at indent or deeper, or None when none do."""
        line = self.peek()
        if line is None or line[0] < indent:
            return None
        if line[1].startswith("- "):
            return self.sequence(line[0])
        return self.mapping(line[0])

    def sequence(self, indent):
        items = []
        while (line := self.peek()) is not None and line[0] == indent and line[1].startswith("- "):
            raw = self.lines[self.i]
            # `- key: value` opens a mapping whose keys sit two columns in.
            self.lines[self.i] = raw[:indent] + " " + raw[indent + 1 :]
            items.append(self.mapping(indent + 2))
        return items

    def mapping(self, indent):
        result = {}
        while (line := self.peek()) is not None and line[0] >= indent:
            if line[0] > indent or line[1].startswith("- "):
                raise ValueError(f"line {self.i + 1}: unexpected {line[1]!r}")
            match = KEY.fullmatch(line[1])
            if match is None:
                raise ValueError(f"line {self.i + 1}: not a `key: value` line: {line[1]!r}")
            key, rest = match.group(1), match.group(2)
            self.i += 1
            if rest is None:
                result[key] = self.block(indent + 1)
            elif rest in ("|", "|-"):
                result[key] = self.block_scalar(indent, keep_newline=rest == "|")
            else:
                result[key] = scalar(rest)
        return result

    def block_scalar(self, indent, keep_newline):
        body = []
        while self.i < len(self.lines):
            line = self.lines[self.i]
            if line.strip() and len(line) - len(line.lstrip(" ")) <= indent:
                break
            body.append(line)
            self.i += 1
        while body and not body[-1].strip():
            body.pop()
        if not body:
            return ""
        margin = min(len(line) - len(line.lstrip(" ")) for line in body if line.strip())
        text = "\n".join(line[margin:] for line in body)
        return text + "\n" if keep_newline else text


def scalar(text):
    if len(text) >= 2 and text[0] == text[-1] == "'":
        return text[1:-1].replace("''", "'")
    if len(text) >= 2 and text[0] == text[-1] == '"':
        return text[1:-1].replace('\\"', '"').replace("\\\\", "\\")
    return text


def substitute(value, known):
    """value with the ${{ }} expressions in known filled in; any other expression fails the test."""

    def fill(match):
        if match.group(1) not in known:
            raise AssertionError(f"the emulation does not know ${{{{ {match.group(1)} }}}} in {value!r}")
        return known[match.group(1)]

    return EXPRESSION.sub(fill, value)


def git(cwd, *args):
    return subprocess.run(
        ["git", "-c", "user.name=t", "-c", "user.email=t@example.com", *args],
        cwd=cwd,
        check=True,
        capture_output=True,
        text=True,
    ).stdout


class PrBodyWorkflowTest(unittest.TestCase):
    """A non-draft pr-body run on a PR whose head edits the review gate."""

    def setUp(self):
        temporary = tempfile.TemporaryDirectory()
        self.addCleanup(temporary.cleanup)
        self.workspace = Path(temporary.name) / "workspace"
        self.workspace.mkdir()
        self.job = WorkflowYaml.parse(WORKFLOW.read_text(encoding="utf-8"))["jobs"]["pr-body"]
        checkout = [step for step in self.job["steps"] if step.get("uses", "").startswith("actions/checkout@")]
        self.assertEqual(len(checkout), 1, "pr-body.yml has one checkout step")
        self.head = self.workspace / ((checkout[0].get("with") or {}).get("path") or "")
        self.head.mkdir(parents=True, exist_ok=True)

    def open_pr(self, change):
        """Commit the gate files on main, then change(head) on a `pr` branch, checked out."""
        git(self.head, "init", "-q", "-b", "main")
        for path in GATE_COPIES:
            (self.head / path).parent.mkdir(parents=True, exist_ok=True)
            shutil.copyfile(ROOT / path, self.head / path)
        (self.head / "README.md").write_text("Butter\n", encoding="utf-8")
        git(self.head, "add", "-A")
        git(self.head, "commit", "-q", "-m", "base")
        git(self.head, "update-ref", "refs/remotes/origin/main", "main")
        git(self.head, "checkout", "-q", "-b", "pr")
        change(self.head)
        git(self.head, "add", "-A")
        git(self.head, "commit", "-q", "-m", "pr change")
        return git(self.head, "rev-parse", "--short", "HEAD").strip()

    def run_workflow(self, body):
        """(returncode, output) of the job's run steps, stopping at the first that fails."""
        job_env = self.job.get("env") or {}
        output = []
        for step in self.job["steps"]:
            guard = step.get("if")
            if guard == DRAFT_ONLY:
                continue
            self.assertIn(guard, (None, NOT_DRAFT), f"the emulation does not know `if: {guard}`")
            if "run" not in step:
                continue
            known = {"github.event.pull_request.base.ref": "main", "needs.pr-state.outputs.body": body}
            cwd = self.workspace / substitute(step.get("working-directory", ""), known)
            run = substitute(step["run"], known)
            if run.startswith("npm ci"):
                self.assertTrue((cwd / "package-lock.json").exists(), f"`{run}` runs where no lock is")
                # The tests' PRs touch no JavaScript, so node_modules is only lent when present.
                if (ROOT / "node_modules").exists() and not (cwd / "node_modules").exists():
                    (cwd / "node_modules").symlink_to(ROOT / "node_modules")
                continue
            env = {**os.environ}
            for key, value in {**job_env, **(step.get("env") or {})}.items():
                env[key] = substitute(value, known)
            result = subprocess.run(
                ["bash", "--noprofile", "--norc", "-eo", "pipefail", "-c", run],
                cwd=cwd,
                env=env,
                capture_output=True,
                text=True,
            )
            output.append(f"$ {step.get('name', run.splitlines()[0])}\n{result.stdout}{result.stderr}")
            if result.returncode != 0:
                return result.returncode, "".join(output)
        return 0, "".join(output)

    def weaken_review_tier(self, head):
        """Make head's review-tier.py classify every change as tier 0."""
        path = head / "scripts" / "review-tier.py"
        text = path.read_text(encoding="utf-8")
        marker = 'if __name__ == "__main__":'
        self.assertIn(marker, text)
        weak = "def classify(paths, manifest_before, manifest_after, format_only=frozenset()):\n"
        weak += '    return 0, ["weakened"]\n\n\n'
        path.write_text(text.replace(marker, weak + marker), encoding="utf-8")

    def test_a_pr_cannot_lower_its_tier_by_editing_review_tier(self):
        # A head review-tier.py whose classify always returns tier 0 would pass a tier 0 body if
        # the check ran the PR's own copy; the base branch's copy still computes tier 2.
        self.open_pr(self.weaken_review_tier)
        code, output = self.run_workflow("## Review\n\n- **Tier:** 0")
        self.assertNotEqual(code, 0, output)
        self.assertIn("tier 2", output)
        self.assertIn("scripts/review-tier.py (review gate)", output)

    def test_a_pr_cannot_pass_itself_by_editing_check_pr_body(self):
        # A head check-pr-body.py whose main returns 0 at once would pass any body if the check
        # ran the PR's own copy.
        def weaken(head):
            path = head / "scripts" / "check-pr-body.py"
            text = path.read_text(encoding="utf-8")
            self.assertIn("def main(argv):\n", text)
            path.write_text(text.replace("def main(argv):\n", "def main(argv):\n    return 0\n"), encoding="utf-8")

        self.open_pr(weaken)
        code, output = self.run_workflow("## Review\n\n- **Tier:** 0")
        self.assertNotEqual(code, 0, output)
        self.assertIn("scripts/check-pr-body.py (review gate)", output)

    def test_a_tag_named_like_the_base_branch_does_not_pick_the_gate(self):
        # git resolves a short `origin/main` to a tag of that name before the remote-tracking
        # branch, so a pushed tag `origin/main` on a weakened commit would supply the gate.
        def touch(head):
            path = head / "scripts" / "review-tier.py"
            path.write_text(path.read_text(encoding="utf-8") + "# A harmless comment.\n", encoding="utf-8")

        self.open_pr(touch)
        git(self.head, "checkout", "-q", "-b", "weak", "main")
        self.weaken_review_tier(self.head)
        git(self.head, "commit", "-q", "-am", "weakened gate")
        git(self.head, "tag", "origin/main")
        git(self.head, "checkout", "-q", "pr")
        code, output = self.run_workflow("## Review\n\n- **Tier:** 0")
        self.assertNotEqual(code, 0, output)
        self.assertIn("scripts/review-tier.py (review gate)", output)

    def test_a_reviewed_gate_change_still_passes(self):
        # Judging with the base branch's copy must not block a PR that legitimately changes the
        # gate: at tier 2 with a Verdict on its head, it merges.
        def touch(head):
            path = head / "scripts" / "review-tier.py"
            path.write_text(path.read_text(encoding="utf-8") + "# A harmless comment.\n", encoding="utf-8")

        sha = self.open_pr(touch)
        diff = subprocess.run(
            [sys.executable, str(ROOT / "scripts" / "check-pr-body.py"), "diff-hash", "refs/remotes/origin/main"],
            cwd=self.head,
            capture_output=True,
            text=True,
            check=True,
        ).stdout.strip()
        verdict = f"- **Verdict:** approved at {sha} (diff {diff})"
        code, output = self.run_workflow(f"## Review\n\n- **Tier:** 2\n{verdict}")
        self.assertEqual(code, 0, output)


def run_bash(step, env, cwd, pipefail=True):
    flags = ["-eo", "pipefail"] if pipefail else ["-e"]  # GitHub's `shell: bash`, or a bare run.
    command = ["bash", "--noprofile", "--norc", *flags, "-c", step["run"]]
    return subprocess.run(command, cwd=cwd, env={**os.environ, **env}, capture_output=True, text=True)


def read_outputs(raw):
    """$GITHUB_OUTPUT as GitHub reads it: `name=value`, or `name<<delimiter` up to the first line
    equal to the delimiter."""
    outputs, lines = {}, raw.decode("utf-8").split("\n")
    while lines:
        line = lines.pop(0)
        if "<<" in line:
            name, delimiter = line.split("<<", 1)
            end = lines.index(delimiter)
            outputs[name], lines = "\n".join(lines[:end]), lines[end + 1 :]
        elif line:
            name, value = line.split("=", 1)
            outputs[name] = value
    return outputs


class PrStateTest(unittest.TestCase):
    """The pr-state step against a fake `gh api`, and the draft step it feeds."""

    def setUp(self):
        temporary = tempfile.TemporaryDirectory()
        self.addCleanup(temporary.cleanup)
        self.dir = Path(temporary.name)
        (self.dir / "gh").write_text(FAKE_GH, encoding="utf-8")
        (self.dir / "gh").chmod(0o755)
        self.jobs = WorkflowYaml.parse(WORKFLOW.read_text(encoding="utf-8"))["jobs"]

    def read(self, pr):
        """(returncode, $GITHUB_OUTPUT bytes) of the pr-state step, with `gh api` answering pr."""
        [step] = self.jobs["pr-state"]["steps"]
        self.assertEqual(step["shell"], "bash")
        out = self.dir / "github-output"
        out.write_bytes(b"")
        env = {key: substitute(value, STATE_ENV) for key, value in step["env"].items()}
        env.update(PATH=f"{self.dir}{os.pathsep}{os.environ['PATH']}", GITHUB_OUTPUT=str(out))
        env["FAKE_PR"] = "" if pr is None else json.dumps(pr)
        return run_bash(step, env, self.dir).returncode, out.read_bytes()

    def test_reads_the_current_draft_state(self):
        for draft in (True, False):
            with self.subTest(draft=draft):
                code, raw = self.read({"draft": draft, "body": "b"})
                self.assertEqual((code, read_outputs(raw)), (0, {"draft": str(draft).lower(), "body": "b"}))

    def test_passes_the_body_through_unchanged(self):
        # Bytes, not text: universal newlines would hide a lost \r. A body line like a fixed
        # delimiter, or shell syntax, must neither end the value nor run.
        marker = self.dir / "ran"
        for body, expected in (
            ("## Review\r\n\r\n- **Tier:** 0\r\n", None),
            (f"$(touch {marker})\n`touch {marker}`\n'\"\\\n${{{{ github.token }}}}\nEOF\nbody<<EOF\ndraft=true\n", None),
            ("trailing\n\n", None),
            ("", None),
            (None, ""),
        ):
            with self.subTest(body=body):
                code, raw = self.read({"draft": False, "body": body})
                want = body if expected is None else expected
                self.assertEqual((code, read_outputs(raw)), (0, {"draft": "false", "body": want}))
        self.assertFalse(marker.exists(), "the body ran as a command")

    def test_a_failed_read_writes_no_outputs(self):
        # With no outputs the gate is named as a draft and its first step fails, so `pr-body`
        # stays expected.
        for pr in (None, {"body": "no draft field"}, {"draft": "no", "body": ""}):
            with self.subTest(pr=pr):
                code, raw = self.read(pr)
                self.assertNotEqual(code, 0)
                self.assertEqual(raw, b"")

    def test_the_draft_step_passes_only_a_read_draft(self):
        step = self.jobs["pr-body"]["steps"][0]
        self.assertEqual(step["env"], {"DRAFT": "${{ needs.pr-state.outputs.draft }}"})
        for draft, code in (("true", 0), ("", 1), ("null", 1)):
            with self.subTest(draft=draft):
                self.assertEqual(run_bash(step, {"DRAFT": draft}, self.dir, pipefail=False).returncode, code)


class WorkflowStructureTest(unittest.TestCase):
    """The expressions GitHub evaluates, pinned as written."""

    def setUp(self):
        self.text = WORKFLOW.read_text(encoding="utf-8")
        self.workflow = WorkflowYaml.parse(self.text)
        self.jobs = self.workflow["jobs"]

    def test_triggers_and_a_read_only_token(self):
        self.assertEqual(self.workflow["on"], {"pull_request": {"types": TYPES}})
        self.assertEqual(self.workflow["permissions"], {"contents": "read", "pull-requests": "read"})
        self.assertTrue(all("permissions" not in job for job in self.jobs.values()))

    def test_draft_state_and_body_come_from_pr_state_not_the_event(self):
        # #101: an `edited` run created last can carry a stale `draft: true` in its payload.
        self.assertNotIn("github.event.pull_request.draft", self.text)
        self.assertNotIn("github.event.pull_request.body", self.text)
        outputs = {"draft": "${{ steps.read.outputs.draft }}", "body": "${{ steps.read.outputs.body }}"}
        self.assertEqual(self.jobs["pr-state"]["outputs"], outputs)
        job = self.jobs["pr-body"]
        self.assertEqual(job["needs"], "pr-state")
        [check] = [step for step in job["steps"] if step.get("name") == "Check the Review section"]
        self.assertEqual(check["env"], {"PR_BODY": "${{ needs.pr-state.outputs.body }}"})

    def test_only_a_read_false_gets_the_required_name(self):
        # A skipped `pr-body` counts as passed: the job runs after a failed pr-state (it would be
        # skipped without `if`), and anything but a read `false` keeps the draft name.
        job = self.jobs["pr-body"]
        self.assertEqual(job["if"], "${{ !cancelled() }}")
        name = "${{ needs.pr-state.outputs.draft == 'false' && 'pr-body' || 'pr-body (draft, runs when ready)' }}"
        self.assertEqual(job["name"], name)
        self.assertEqual(job["steps"][0]["if"], DRAFT_ONLY)
        for step in job["steps"][1:]:
            with self.subTest(step=step.get("name") or step.get("uses") or step.get("run")):
                self.assertEqual(step["if"], NOT_DRAFT)

    def test_no_script_interpolates_an_expression_and_only_pr_state_has_the_token(self):
        # Values reach scripts through env; the token never sits beside the head checkout.
        for job in self.jobs.values():
            for step in job["steps"]:
                self.assertNotIn("${{", step.get("run", ""))
        [read] = self.jobs["pr-state"]["steps"]
        self.assertNotIn("uses", read)
        self.assertEqual(read["env"]["GH_TOKEN"], "${{ github.token }}")
        job = self.jobs["pr-body"]
        for step in job["steps"]:
            values = " ".join({**job["env"], **(step.get("env") or {}), **(step.get("with") or {})}.values())
            self.assertNotIn("token", values)
            self.assertNotIn("secrets", values)


class WorkflowYamlTest(unittest.TestCase):
    def test_reads_steps_env_and_block_scalars(self):
        # The emulation is only as good as its reading of the workflow: a misread step would
        # silently drop a run or its working directory.
        job = WorkflowYaml.parse(
            "jobs:\n"
            "  j:\n"
            "    env:\n"
            "      A: origin/x\n"
            "    steps:\n"
            "      - if: cond\n"
            '        run: echo "hi"\n'
            "      # A comment.\n"
            "      - name: Two\n"
            "        uses: a/b@v1\n"
            "        with:\n"
            "          path: head\n"
            "          python-version: '3.x'\n"
            "        working-directory: head\n"
            "        run: |\n"
            "          one\n"
            "\n"
            "            two # not a comment\n"
        )["jobs"]["j"]
        self.assertEqual(job["env"], {"A": "origin/x"})
        self.assertEqual(job["steps"][0], {"if": "cond", "run": 'echo "hi"'})
        self.assertEqual(
            job["steps"][1],
            {
                "name": "Two",
                "uses": "a/b@v1",
                "with": {"path": "head", "python-version": "3.x"},
                "working-directory": "head",
                "run": "one\n\n  two # not a comment\n",
            },
        )


if __name__ == "__main__":
    unittest.main()
