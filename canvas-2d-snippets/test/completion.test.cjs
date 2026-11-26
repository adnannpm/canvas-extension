const assert = require('node:assert/strict');
const { test } = require('node:test');
const { existsSync } = require('node:fs');

function complete(source, language = 'javascript') {
  const modulePath = require('node:path').join(__dirname, '../completion.cjs');
  assert.ok(existsSync(modulePath), 'Canvas completion resolver is missing');
  const { completionsAt } = require(modulePath);
  const offset = source.indexOf('|');
  return completionsAt(source.replace('|', ''), offset, language);
}

const setup = `const canvas = document.getElementById('canvas');
const context = canvas.getContext('2d');
const ctx = context;
`;

test('canvas offers element members and no rendering-context members', () => {
  const items = complete(`${setup}canvas.|`);
  assert.ok(items.some(({ name }) => name === 'width'));
  assert.ok(items.some(({ name, insert }) => name === 'getContext' && insert.includes('2d')));
  assert.ok(!items.some(({ name }) => name === 'fillRect'));
});

test('aliased context offers documented methods with argument stops and plain properties', () => {
  const items = complete(`${setup}ctx.|`);
  const rect = items.find(({ name }) => name === 'fillRect');
  assert.match(rect.detail, /x, y, width, height/);
  assert.match(rect.insert, /\$\{1:x\}/);
  assert.ok(rect.documentation);
  assert.equal(items.find(({ name }) => name === 'fillStyle').insert, 'fillStyle');
  assert.ok(!items.some(({ name }) => name === 'getContext'));
});

test('accepts custom variable names and a partial property in JSX', () => {
  const source = `const surface = document.createElement('canvas');
const pen = surface.getContext('2d');
const view = <div>{pen?.draw|Image}</div>;`;
  assert.ok(complete(source, 'javascriptreact').some(({ name }) => name === 'drawImage'));
});

for (const source of [
  'const canvas = {}; canvas.|',
  'const canvas = document.getElementById("menu"); canvas.|',
  'const context = document.createElement("canvas").getContext("webgl"); context.|',
  `${setup}function draw(ctx) { ctx.| }`,
  `${setup}function draw() { const ctx = {}; ctx.| }`,
  `${setup}// canvas.|`,
  `${setup}const note = "ctx.|";`,
  'function setup(document) { const canvas = document.createElement("canvas"); canvas.| }',
]) {
  test(`ignores ${source.split('\n').at(-1)}`, () => assert.deepEqual(complete(source), []));
}
