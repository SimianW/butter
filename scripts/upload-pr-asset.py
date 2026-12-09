#!/usr/bin/env python3
"""Upload PR recordings or screenshots to an orphan git branch (default: pr-assets).

Usage:
    python3 scripts/upload-pr-asset.py --slug 2026-12-09-my-fix before.gif after.gif
    python3 scripts/upload-pr-asset.py --slug 2026-12-09-my-fix --json before.gif

Commits the given files under `<slug>/<basename>` on `<remote>/<branch>` using a temporary git
index, without touching the working tree, HEAD, or the main branch. Prints one permanent
`raw.githubusercontent.com` URL per uploaded file (or JSON with `--json`) so PR bodies can embed
evidence without adding binary assets to code PRs.
"""

from __future__ import annotations

import argparse
import json
import os
import re
import subprocess
import sys
import tempfile
import urllib.parse
from pathlib import Path

DEFAULT_BRANCH = "pr-assets"
DEFAULT_REMOTE = "origin"
SAFE_SLUG = re.compile(r"^[A-Za-z0-9][A-Za-z0-9._-]*$")
GITHUB_REMOTE = re.compile(
    r"(?:git@github\.com:|https?://(?:[^@/]+@)?github\.com/)([^/]+)/([^/]+?)(?:\.git)?/?$"
)


class UploadError(Exception):
    pass


def run_git(args: list[str], *, cwd: Path, env: dict[str, str] | None = None, input_text: str | None = None) -> str:
    merged_env = os.environ.copy()
    if env:
        merged_env.update(env)
    proc = subprocess.run(
        ["git", *args],
        cwd=cwd,
        env=merged_env,
        input=input_text,
        text=True,
        capture_output=True,
    )
    if proc.returncode != 0:
        detail = (proc.stderr or proc.stdout).strip()
        raise UploadError(f"git {' '.join(args)} failed: {detail}")
    return proc.stdout.strip()


def parse_github_repo(remote_url: str) -> str:
    match = GITHUB_REMOTE.match(remote_url.strip())
    if not match:
        raise UploadError(
            f"cannot derive GitHub owner/repo from remote URL {remote_url!r}; pass --repo owner/repo"
        )
    return f"{match.group(1)}/{match.group(2)}"


def validate_slug(slug: str) -> str:
    if not SAFE_SLUG.match(slug) or ".." in slug:
        raise UploadError(f"invalid --slug {slug!r}: use letters, digits, '.', '_' or '-'")
    return slug


def validate_files(paths: list[str]) -> list[Path]:
    resolved: list[Path] = []
    seen_names: set[str] = set()
    for raw in paths:
        path = Path(raw).resolve()
        if not path.is_file():
            raise UploadError(f"file not found: {raw}")
        if path.stat().st_size == 0:
            raise UploadError(f"file is empty: {raw}")
        if path.name in seen_names:
            raise UploadError(f"duplicate file name in one upload: {path.name}")
        seen_names.add(path.name)
        resolved.append(path)
    return resolved


def fetch_parent(repo_root: Path, remote: str, branch: str) -> str | None:
    ls_out = run_git(["ls-remote", "--heads", remote, f"refs/heads/{branch}"], cwd=repo_root)
    if not ls_out:
        return None
    run_git(["fetch", "--no-tags", remote, f"refs/heads/{branch}"], cwd=repo_root)
    return run_git(["rev-parse", "FETCH_HEAD"], cwd=repo_root)


def build_commit(
    repo_root: Path,
    slug: str,
    files: list[Path],
    parent: str | None,
) -> tuple[str, list[tuple[Path, str]]]:
    with tempfile.TemporaryDirectory(prefix="butter-pr-asset-") as tmpdir:
        index_path = str(Path(tmpdir) / "index")
        index_env = {"GIT_INDEX_FILE": index_path}
        if parent:
            run_git(["read-tree", parent], cwd=repo_root, env=index_env)

        entries: list[tuple[Path, str]] = []
        for path in files:
            blob = run_git(["hash-object", "-w", "--", str(path)], cwd=repo_root)
            rel_path = f"{slug}/{path.name}"
            run_git(
                ["update-index", "--add", "--cacheinfo", f"100644,{blob},{rel_path}"],
                cwd=repo_root,
                env=index_env,
            )
            entries.append((path, rel_path))

        tree = run_git(["write-tree"], cwd=repo_root, env=index_env)
        commit_args = ["commit-tree", tree]
        if parent:
            commit_args.extend(["-p", parent])
        commit_args.extend(["-m", f"Add PR assets for {slug}"])
        commit = run_git(commit_args, cwd=repo_root)
        return commit, entries


def upload_assets(
    *,
    repo_root: Path,
    slug: str,
    files: list[Path],
    branch: str = DEFAULT_BRANCH,
    remote: str = DEFAULT_REMOTE,
    repo_slug: str | None = None,
    dry_run: bool = False,
) -> dict[str, object]:
    validate_slug(slug)
    if not repo_slug:
        remote_url = run_git(["remote", "get-url", remote], cwd=repo_root)
        repo_slug = parse_github_repo(remote_url)

    attempts = 2 if not dry_run else 1
    commit = ""
    entries: list[tuple[Path, str]] = []
    for attempt in range(attempts):
        parent = fetch_parent(repo_root, remote, branch)
        commit, entries = build_commit(repo_root, slug, files, parent)
        if dry_run:
            break
        try:
            run_git(["push", remote, f"{commit}:refs/heads/{branch}"], cwd=repo_root)
            break
        except UploadError as err:
            if attempt == attempts - 1 or not any(
                marker in str(err) for marker in ("non-fast-forward", "fetch first", "[rejected]")
            ):
                raise

    uploaded = [
        {
            "source": str(path),
            "path": rel_path,
            "url": f"https://raw.githubusercontent.com/{repo_slug}/{commit}/{urllib.parse.quote(rel_path, safe='/')}",
        }
        for path, rel_path in entries
    ]
    return {
        "repo": repo_slug,
        "branch": branch,
        "commit": commit,
        "dryRun": dry_run,
        "files": uploaded,
    }


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(
        description="Upload PR recordings/screenshots to an orphan git branch without touching main or PR diffs."
    )
    parser.add_argument("--slug", required=True, help="Folder name on the asset branch, e.g. 2026-12-09-my-fix")
    parser.add_argument("--branch", default=DEFAULT_BRANCH, help=f"Target branch name (default: {DEFAULT_BRANCH})")
    parser.add_argument("--remote", default=DEFAULT_REMOTE, help=f"Git remote name (default: {DEFAULT_REMOTE})")
    parser.add_argument("--repo", default=None, help="GitHub owner/repo (default: parsed from remote URL)")
    parser.add_argument("--dry-run", action="store_true", help="Build the commit locally without pushing")
    parser.add_argument("--json", action="store_true", help="Print structured JSON output")
    parser.add_argument("files", nargs="+", help="Local files to upload (e.g. before.gif after.gif)")
    args = parser.parse_args(argv)

    try:
        repo_root = Path(run_git(["rev-parse", "--show-toplevel"], cwd=Path.cwd()))
        files = validate_files(args.files)
        result = upload_assets(
            repo_root=repo_root,
            slug=args.slug,
            files=files,
            branch=args.branch,
            remote=args.remote,
            repo_slug=args.repo,
            dry_run=args.dry_run,
        )
    except UploadError as err:
        print(f"error: {err}", file=sys.stderr)
        return 1

    if args.json:
        print(json.dumps(result, indent=2))
    else:
        for item in result["files"]:
            print(item["url"])
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
