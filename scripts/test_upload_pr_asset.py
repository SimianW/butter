import importlib.util
import subprocess
import tempfile
import unittest
from pathlib import Path

SPEC = importlib.util.spec_from_file_location(
    "upload_pr_asset", Path(__file__).resolve().parent / "upload-pr-asset.py"
)
upload_pr_asset = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(upload_pr_asset)


def git(cwd: Path, *args: str) -> str:
    proc = subprocess.run(["git", *args], cwd=cwd, text=True, capture_output=True, check=True)
    return proc.stdout.strip()


class UploadPrAssetTests(unittest.TestCase):
    def setUp(self) -> None:
        self.tmp = tempfile.TemporaryDirectory()
        root = Path(self.tmp.name)
        self.remote = root / "remote.git"
        self.work = root / "work"
        self.remote.mkdir()
        self.work.mkdir()

        git(self.remote, "init", "--bare")
        git(self.work, "init", "-b", "main")
        git(self.work, "config", "user.name", "Test")
        git(self.work, "config", "user.email", "test@example.com")
        (self.work / "README.md").write_text("hello\n")
        git(self.work, "add", "README.md")
        git(self.work, "commit", "-m", "initial")
        git(self.work, "remote", "add", "origin", str(self.remote))
        git(self.work, "push", "-u", "origin", "main")

    def tearDown(self) -> None:
        self.tmp.cleanup()

    def test_parse_github_repo(self) -> None:
        self.assertEqual(
            upload_pr_asset.parse_github_repo("git@github.com:SimianW/butter.git"),
            "SimianW/butter",
        )
        self.assertEqual(
            upload_pr_asset.parse_github_repo("https://github.com/SimianW/butter.git"),
            "SimianW/butter",
        )
        self.assertEqual(
            upload_pr_asset.parse_github_repo("https://github.com/SimianW/butter"),
            "SimianW/butter",
        )
        with self.assertRaises(upload_pr_asset.UploadError):
            upload_pr_asset.parse_github_repo("/tmp/local.git")

    def test_validate_slug_rejects_traversal(self) -> None:
        self.assertEqual(upload_pr_asset.validate_slug("2026-12-09-fix"), "2026-12-09-fix")
        for bad in ("../escape", "a/b", ".hidden", "has space", "a..b"):
            with self.assertRaises(upload_pr_asset.UploadError):
                upload_pr_asset.validate_slug(bad)

    def test_creates_orphan_branch_and_appends_without_touching_worktree(self) -> None:
        # Leave dirty uncommitted state in main worktree to ensure the script never touches it.
        (self.work / "README.md").write_text("dirty edit\n")
        head_before = git(self.work, "rev-parse", "HEAD")

        assets_dir = Path(self.tmp.name) / "assets"
        assets_dir.mkdir()
        before_gif = assets_dir / "before.gif"
        after_gif = assets_dir / "after.gif"
        before_gif.write_bytes(b"GIF89a-before")
        after_gif.write_bytes(b"GIF89a-after")

        first = upload_pr_asset.upload_assets(
            repo_root=self.work,
            slug="2026-12-09-first",
            files=[before_gif],
            repo_slug="SimianW/butter",
        )
        self.assertEqual(first["branch"], "pr-assets")
        self.assertEqual(
            first["files"][0]["url"],
            f"https://raw.githubusercontent.com/SimianW/butter/{first['commit']}/2026-12-09-first/before.gif",
        )
        # Orphan commit has no parent.
        self.assertEqual(git(self.remote, "rev-list", "--parents", "-n", "1", "refs/heads/pr-assets"), first["commit"])

        # Second upload appends on top of the first commit and preserves earlier files.
        second = upload_pr_asset.upload_assets(
            repo_root=self.work,
            slug="2026-12-09-second",
            files=[after_gif],
            repo_slug="SimianW/butter",
        )
        parents = git(self.remote, "rev-list", "--parents", "-n", "1", "refs/heads/pr-assets").split()
        self.assertEqual(parents, [second["commit"], first["commit"]])

        tree_files = git(self.remote, "ls-tree", "-r", "--name-only", "refs/heads/pr-assets").splitlines()
        self.assertEqual(
            sorted(tree_files),
            ["2026-12-09-first/before.gif", "2026-12-09-second/after.gif"],
        )
        # Main branch and dirty working tree are untouched.
        self.assertEqual(git(self.work, "rev-parse", "HEAD"), head_before)
        self.assertEqual((self.work / "README.md").read_text(), "dirty edit\n")
        self.assertEqual(git(self.work, "branch", "--show-current"), "main")

    def test_url_percent_encodes_special_characters(self) -> None:
        gif = Path(self.tmp.name) / "before#1.gif"
        gif.write_bytes(b"GIF89a-hash")
        result = upload_pr_asset.upload_assets(
            repo_root=self.work,
            slug="2026-12-09-hash",
            files=[gif],
            repo_slug="SimianW/butter",
        )
        self.assertTrue(result["files"][0]["url"].endswith("/before%231.gif"))
        self.assertEqual(result["files"][0]["path"], "2026-12-09-hash/before#1.gif")

    def test_retries_when_remote_advances_between_fetch_and_push(self) -> None:
        assets = Path(self.tmp.name) / "assets"
        assets.mkdir()
        first_gif = assets / "first.gif"
        second_gif = assets / "second.gif"
        first_gif.write_bytes(b"GIF89a-first")
        second_gif.write_bytes(b"GIF89a-second")
        upload_pr_asset.upload_assets(
            repo_root=self.work, slug="seed", files=[first_gif], repo_slug="SimianW/butter"
        )

        other = Path(self.tmp.name) / "other"
        git(Path(self.tmp.name), "clone", str(self.remote), str(other))
        git(other, "config", "user.name", "Other")
        git(other, "config", "user.email", "other@example.com")
        git(other, "checkout", "pr-assets")
        (other / "racer").mkdir()
        (other / "racer" / "racer.gif").write_bytes(b"GIF89a-racer")
        git(other, "add", "racer/racer.gif")
        git(other, "commit", "-m", "racer")

        real_fetch = upload_pr_asset.fetch_parent
        calls = []

        def racing_fetch(*args, **kwargs):
            result = real_fetch(*args, **kwargs)
            calls.append(result)
            if len(calls) == 1:
                git(other, "push", "origin", "pr-assets")
            return result

        upload_pr_asset.fetch_parent = racing_fetch
        try:
            upload_pr_asset.upload_assets(
                repo_root=self.work, slug="mine", files=[second_gif], repo_slug="SimianW/butter"
            )
        finally:
            upload_pr_asset.fetch_parent = real_fetch

        self.assertEqual(len(calls), 2)
        tree_files = git(self.remote, "ls-tree", "-r", "--name-only", "refs/heads/pr-assets").splitlines()
        self.assertEqual(sorted(tree_files), ["mine/second.gif", "racer/racer.gif", "seed/first.gif"])

    def test_dry_run_does_not_push(self) -> None:
        gif = Path(self.tmp.name) / "demo.gif"
        gif.write_bytes(b"GIF89a-demo")
        result = upload_pr_asset.upload_assets(
            repo_root=self.work,
            slug="2026-12-09-dry",
            files=[gif],
            repo_slug="SimianW/butter",
            dry_run=True,
        )
        self.assertTrue(result["dryRun"])
        self.assertEqual(git(self.remote, "ls-remote", "--heads", str(self.remote), "pr-assets"), "")


if __name__ == "__main__":
    unittest.main()
