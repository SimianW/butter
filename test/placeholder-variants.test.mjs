// The lab's placeholder-variant builder (lab/harness/placeholder-variants.mjs, issue #131): a
// rebuild that fails must leave the earlier build in the out dir as it was, since lab evidence
// was measured on it, and must leave no half-built variant beside it. Pure Node and git: no
// browser, no lab.
import test, { mock } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildVariant, VariantError } from '../lab/harness/placeholder-variants.mjs';

const extension = fileURLToPath(new URL('../extension', import.meta.url));
const scratch = () => fs.mkdtempSync(path.join(os.tmpdir(), 'ph-variants-'));
const versionName = (dir) =>
  JSON.parse(fs.readFileSync(path.join(dir, 'manifest.json'), 'utf8')).version_name;
// A copy of extension/ whose answer-block rule no longer reads as the patches expect.
const drifted = (to) => {
  fs.cpSync(extension, to, { recursive: true });
  const css = path.join(to, 'stream/containment.css');
  const text = fs.readFileSync(css, 'utf8');
  assert.ok(text.includes('contain-intrinsic-size: auto 120px;'));
  fs.writeFileSync(css, text.replace('auto 120px;', 'auto 121px;'));
  return to;
};

test('a rebuild whose patch does not apply keeps the earlier build and leaves nothing else', () => {
  const out = scratch();
  const ext = scratch();
  try {
    const first = buildVariant('fixed', out, { px: 34 });
    const css = path.join(first.dir, 'stream/containment.css');
    const before = fs.readFileSync(css, 'utf8');
    assert.match(before, /contain-intrinsic-size: auto 34px;/);

    assert.throws(
      () => buildVariant('fixed', out, { px: 40, extension: drifted(path.join(ext, 'ext')) }),
      (e) => e instanceof VariantError && /does not apply/.test(e.message),
    );

    assert.equal(versionName(first.dir), first.versionName);
    assert.equal(fs.readFileSync(css, 'utf8'), before);
    assert.deepEqual(fs.readdirSync(out), ['butter']);
  } finally {
    fs.rmSync(out, { recursive: true, force: true });
    fs.rmSync(ext, { recursive: true, force: true });
  }
});

test('a rebuild that succeeds replaces the earlier build', () => {
  const out = scratch();
  try {
    buildVariant('fixed', out, { px: 34 });
    const second = buildVariant('adaptive', out);
    assert.match(versionName(second.dir), /\+ph\.adaptive$/);
    assert.match(
      fs.readFileSync(path.join(second.dir, 'stream/containment.css'), 'utf8'),
      /var\(--butter-ph, 120px\)/,
    );
    assert.deepEqual(fs.readdirSync(out), ['butter']);
  } finally {
    fs.rmSync(out, { recursive: true, force: true });
  }
});

test('a first build whose patch does not apply leaves no build', () => {
  const out = scratch();
  const ext = scratch();
  try {
    assert.throws(
      () => buildVariant('adaptive', out, { extension: drifted(path.join(ext, 'ext')) }),
      VariantError,
    );
    assert.deepEqual(fs.readdirSync(out), []);
  } finally {
    fs.rmSync(out, { recursive: true, force: true });
    fs.rmSync(ext, { recursive: true, force: true });
  }
});

test('a finished build that cannot be put in place brings the earlier build back', () => {
  const out = scratch();
  try {
    const first = buildVariant('fixed', out, { px: 34 });
    // The one rename that installs the new build fails; the others (aside, and back) work.
    const rename = fs.renameSync;
    mock.method(fs, 'renameSync', (from, to) => {
      if (path.basename(to) === 'butter' && !from.endsWith('.old'))
        throw Object.assign(new Error('EACCES: permission denied, rename'), { code: 'EACCES' });
      return rename(from, to);
    });
    assert.throws(() => buildVariant('adaptive', out), /EACCES/);
    mock.restoreAll();
    assert.equal(versionName(first.dir), first.versionName);
    assert.deepEqual(fs.readdirSync(out), ['butter']);
  } finally {
    mock.restoreAll();
    fs.rmSync(out, { recursive: true, force: true });
  }
});

test('a folder beside the build that the builder did not make is left alone', () => {
  const out = scratch();
  try {
    const mine = path.join(out, 'butter.building');
    fs.mkdirSync(mine);
    fs.writeFileSync(path.join(mine, 'keep.txt'), 'mine');
    buildVariant('leave', out);
    buildVariant('leave', out);
    assert.equal(fs.readFileSync(path.join(mine, 'keep.txt'), 'utf8'), 'mine');
    assert.deepEqual(fs.readdirSync(out).sort(), ['butter', 'butter.building']);
  } finally {
    fs.rmSync(out, { recursive: true, force: true });
  }
});
