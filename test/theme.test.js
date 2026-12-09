// The shared theme check (#225, #201): extension/shared/theme.js reads ChatGPT's theme from
// <html>'s attributes alone, in one order: data-theme, data-appearance-mode, the dark/light class,
// then the OS preference. It never reads a computed style.
const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');

const source = fs.readFileSync(require.resolve('../extension/shared/theme.js'), 'utf8');

// A page whose <html> has `attrs` and `classes`, and an OS preference of `os`.
function theme({ attrs = {}, classes = [], os = false } = {}) {
  const ctx = {
    document: {
      documentElement: {
        getAttribute: (name) => attrs[name] ?? null,
        classList: { contains: (name) => classes.includes(name) },
      },
    },
    matchMedia: () => ({ matches: os }),
    getComputedStyle() {
      throw Error('a theme check must not force a style recalc');
    },
  };
  vm.runInNewContext(source, ctx);
  return ctx.ButterTheme;
}

test('data-theme decides before everything else', () => {
  const both = { 'data-theme': 'dark', 'data-appearance-mode': 'light' };
  assert.equal(theme({ attrs: both, classes: ['light'] }).dark(), true);
  const other = { 'data-theme': 'light', 'data-appearance-mode': 'dark' };
  assert.equal(theme({ attrs: other, classes: ['dark'], os: true }).dark(), false);
});

test('data-appearance-mode decides next, then the class, then the OS preference', () => {
  assert.equal(
    theme({ attrs: { 'data-appearance-mode': 'dark' }, classes: ['light'] }).dark(),
    true,
  );
  assert.equal(
    theme({ attrs: { 'data-appearance-mode': 'light' }, classes: ['dark'], os: true }).dark(),
    false,
  );
  assert.equal(theme({ classes: ['dark'] }).dark(), true);
  assert.equal(theme({ classes: ['light'], os: true }).dark(), false);
  assert.equal(theme({ os: true }).dark(), true);
  assert.equal(theme({ os: false }).dark(), false);
});

test('a value that is neither dark nor light (system, an empty one) is skipped', () => {
  assert.equal(
    theme({ attrs: { 'data-theme': 'system', 'data-appearance-mode': 'dark' } }).dark(),
    true,
  );
  assert.equal(
    theme({ attrs: { 'data-theme': '', 'data-appearance-mode': 'auto' }, os: true }).dark(),
    true,
  );
});

test('it names the attributes an observer of the theme watches', () => {
  assert.deepEqual([...theme().ATTRIBUTES].sort(), ['class', 'data-appearance-mode', 'data-theme']);
});
