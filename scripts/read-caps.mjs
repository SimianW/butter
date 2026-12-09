// Read the max-lines caps from eslint.config.mjs's source without running it.
//
// Usage: node scripts/read-caps.mjs < eslint.config.mjs
//
// Parses the source with espree and prints `{"caps": {path: cap}}`, or `{"error": "<why>"}` when
// the caps cannot be read unambiguously: there must be one `export const maxLinesCaps = { ... }`
// whose every property is a quoted path, given once, with a non-negative integer literal as its
// value, and every other use of the name must be `Object.entries(maxLinesCaps)`, so no assignment,
// spread or alias can change a cap where this script does not look. The source may not use
// `eval`, `import()` or import a local file (only packages), which could reach the caps under a
// computed name. Comments are not code, so a literal inside one is never read. scripts/check-pr-body.py runs this; exits 2 with a message
// when espree is missing.
import { readFileSync } from 'node:fs';

let espree;
try {
  espree = await import('espree');
} catch (error) {
  process.stderr.write(`read-caps: cannot load espree (${error.message}); run npm ci\n`);
  process.exit(2);
}

const NAME = 'maxLinesCaps';

function readCaps(source) {
  let ast;
  try {
    ast = espree.parse(source, { ecmaVersion: 'latest', sourceType: 'module', loc: true });
  } catch (error) {
    return { error: `cannot parse: ${error.message}` };
  }
  const lines = source.split(/\r?\n/);
  const declarations = [];
  const uses = [];
  let opaque = null; // a construct that can reach the caps under a computed name
  (function walk(node, parent) {
    const local = typeof node.source?.value === 'string' && !/^[\w@]/.test(node.source.value);
    if (
      (node.type === 'Identifier' && node.name === 'eval') ||
      node.type === 'ImportExpression' ||
      local
    ) {
      opaque ??= node;
    }
    if (node.type === 'Identifier' && node.name === NAME) {
      const declared = parent.type === 'VariableDeclarator' && parent.id === node;
      (declared ? declarations : uses).push({ node, parent });
    }
    for (const [key, value] of Object.entries(node)) {
      if (key === 'loc') continue;
      for (const child of Array.isArray(value) ? value : [value]) {
        if (child && typeof child.type === 'string') walk(child, node);
      }
    }
  })(ast, null);

  if (opaque) {
    return { error: `line ${opaque.loc.start.line} uses eval, import() or a local import` };
  }
  const exported = ast.body.filter(
    (statement) =>
      statement.type === 'ExportNamedDeclaration' &&
      statement.declaration?.kind === 'const' &&
      statement.declaration.declarations.some((declarator) => declarator.id.name === NAME),
  );
  if (declarations.length !== 1 || exported.length !== 1) {
    return { error: `no single \`export const ${NAME} = { ... };\`` };
  }
  const object = declarations[0].parent.init;
  if (object?.type !== 'ObjectExpression') {
    return { error: `\`${NAME}\` is not an object literal` };
  }
  for (const { node, parent } of uses) {
    const entries =
      parent.type === 'CallExpression' &&
      parent.arguments.length === 1 &&
      parent.arguments[0] === node &&
      parent.callee.type === 'MemberExpression' &&
      !parent.callee.computed &&
      parent.callee.object.name === 'Object' &&
      parent.callee.property.name === 'entries';
    if (!entries) {
      return { error: `line ${node.loc.start.line} uses \`${NAME}\` other than to read it` };
    }
  }
  const caps = Object.create(null);
  for (const property of object.properties) {
    const { key, value } = property;
    const readable =
      property.type === 'Property' &&
      key?.type === 'Literal' &&
      typeof key.value === 'string' &&
      !Object.hasOwn(caps, key.value) &&
      value.type === 'Literal' &&
      Number.isInteger(value.value) &&
      value.value >= 0;
    if (!readable) {
      return {
        error: `cannot read the ${NAME} line ${JSON.stringify(lines[property.loc.start.line - 1].trim())}`,
      };
    }
    caps[key.value] = value.value;
  }
  return { caps };
}

process.stdout.write(JSON.stringify(readCaps(readFileSync(0, 'utf8'))) + '\n');
