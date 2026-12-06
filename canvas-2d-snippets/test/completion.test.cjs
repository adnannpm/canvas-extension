const assert = require('node:assert/strict');
const { test } = require('node:test');
const { existsSync } = require('node:fs');

function loadModule() {
  const modulePath = require('node:path').join(__dirname, '../completion.cjs');
  assert.ok(existsSync(modulePath), 'Canvas completion resolver is missing');
  return require(modulePath);
}

function complete(source, language = 'javascript') {
  const { completionsAt } = loadModule();
  const offset = source.indexOf('|');
  return completionsAt(source.replace('|', ''), offset, language);
}

function completeValue(source, language = 'javascript') {
  const { valueCompletionsAt } = loadModule();
  const offset = source.indexOf('|');
  return valueCompletionsAt(source.replace('|', ''), offset, language);
}

const setup = `const canvas = document.getElementById('canvas');
const context = canvas.getContext('2d');
const ctx = context;
`;

test('canvas offers element members and no rendering-context members', () => {
  const items = complete(`${setup}canvas.|`);
  assert.ok(items.some(({ name }) => name === 'width'));
  assert.ok(items.some(({ name }) => name === 'clientWidth'));
  assert.ok(items.some(({ name, insert }) => name === 'getContext' && insert.includes('2d')));
  assert.ok(!items.some(({ name }) => name === 'fillRect'));
});

test('aliased context offers comprehensive documented Canvas 2D API', () => {
  const items = complete(`${setup}ctx.|`);
  assert.ok(items.length >= 65, `expected >= 65 context members, got ${items.length}`);

  const rect = items.find(({ name }) => name === 'fillRect');
  assert.match(rect.detail, /x, y, width, height/);
  assert.match(rect.insert, /\$\{1:x\}/);
  assert.ok(rect.documentation);
  assert.equal(items.find(({ name }) => name === 'fillStyle').insert, 'fillStyle');

  for (const expectedName of [
    'lineCap', 'lineJoin', 'miterLimit', 'setLineDash', 'getLineDash', 'lineDashOffset',
    'shadowBlur', 'shadowColor', 'shadowOffsetX', 'shadowOffsetY',
    'globalCompositeOperation', 'filter', 'imageSmoothingEnabled', 'imageSmoothingQuality',
    'createRadialGradient', 'createConicGradient', 'createPattern',
    'arcTo', 'isPointInStroke', 'createImageData', 'transform', 'reset', 'direction',
  ]) {
    assert.ok(items.some(({ name }) => name === expectedName), `missing ${expectedName}`);
  }
  assert.ok(!items.some(({ name }) => name === 'getContext'));
});

test('works with any element id, querySelector, or arbitrary receiver calling getContext("2d")', () => {
  const cases = [
    `const myCanvas = document.getElementById('gameBoard'); const ctx = myCanvas.getContext('2d'); ctx.|`,
    `const board = document.querySelector('#main-canvas'); const ctx = board.getContext('2d', { alpha: false }); ctx.|`,
    `const ctx = canvasRef.current?.getContext('2d'); ctx.|`,
    `document.getElementById('stage').getContext('2d').|`,
  ];
  for (const src of cases) {
    assert.ok(complete(src).some(({ name }) => name === 'fillRect'), `failed for: ${src}`);
  }
});

test('supports let, var, deferred assignment, class this.ctx, and object properties', () => {
  const cases = [
    `let ctx = document.getElementById('game').getContext('2d'); ctx.|`,
    `var ctx = el.getContext('2d'); ctx.|`,
    `let ctx; ctx = el.getContext('2d'); ctx.|`,
    `let ctx = null; function draw() { ctx.| } function init() { ctx = el.getContext('2d'); }`,
    `class Renderer { constructor(el) { this.ctx = el.getContext('2d'); } draw() { this.ctx.| } }`,
    `const state = { ctx: el.getContext('2d') }; state.ctx.|`,
  ];
  for (const src of cases) {
    assert.ok(complete(src).some(({ name }) => name === 'beginPath'), `failed for: ${src}`);
  }
});

test('supports ctx.canvas, OffscreenCanvas, querySelector canvas, and getElementsByTagName', () => {
  const cases = [
    `${setup}ctx.canvas.|`,
    `const off = new OffscreenCanvas(300, 150); off.|`,
    `const c = document.querySelector('canvas#hero'); c.|`,
    `const c = document.getElementsByTagName('canvas')[0]; c.|`,
  ];
  for (const src of cases) {
    assert.ok(complete(src).some(({ name }) => name === 'getContext'), `failed for: ${src}`);
  }
});

test('supports JSDoc and TypeScript type annotations', () => {
  const jsDocSrc = `/** @param {CanvasRenderingContext2D} ctx */\nfunction draw(ctx) { ctx.| }`;
  assert.ok(complete(jsDocSrc, 'javascript').some(({ name }) => name === 'arc'));

  const tsSrc = `function draw(ctx: CanvasRenderingContext2D) { ctx.| }`;
  assert.ok(complete(tsSrc, 'typescript').some(({ name }) => name === 'arc'));

  const tsAs = `const c = document.getElementById('game') as HTMLCanvasElement; c.|`;
  assert.ok(complete(tsAs, 'typescript').some(({ name }) => name === 'getContext'));
});

test('supports derived Canvas 2D objects (gradient, pattern, imageData, textMetrics, Path2D)', () => {
  assert.ok(complete(`${setup}const g = ctx.createLinearGradient(0, 0, 100, 0); g.|`).some(({ name }) => name === 'addColorStop'));
  assert.ok(complete(`${setup}const g = ctx.createRadialGradient(0, 0, 5, 0, 0, 50); g.|`).some(({ name }) => name === 'addColorStop'));
  assert.ok(complete(`${setup}const p = ctx.createPattern(img, 'repeat'); p.|`).some(({ name }) => name === 'setTransform'));
  assert.ok(complete(`${setup}const d = ctx.getImageData(0, 0, 10, 10); d.|`).some(({ name }) => name === 'data'));
  assert.ok(complete(`${setup}const m = ctx.measureText('halo'); m.|`).some(({ name }) => name === 'width'));
  assert.ok(complete(`const path = new Path2D(); path.|`).some(({ name }) => name === 'roundRect'));
});

test('supports inline <script> inside HTML files', () => {
  const html = `<!doctype html>
<html><body>
<canvas id="game"></canvas>
<script>
  const c = document.getElementById('game');
  const ctx = c.getContext('2d');
  ctx.|
</script>
</body></html>`;
  assert.ok(complete(html, 'html').some(({ name }) => name === 'fillRect'));

  const outsideScript = `<canvas id="game"></canvas><p>ctx.|</p>`;
  assert.deepEqual(complete(outsideScript, 'html'), []);

  const jsonScript = `<script type="application/json">{ "a": ctx.| }</script>`;
  assert.deepEqual(complete(jsonScript, 'html'), []);
});

test('suggests valid string values for Canvas 2D enum properties', () => {
  const alignValues = completeValue(`${setup}ctx.textAlign = "|"`);
  assert.ok(alignValues.some(({ name }) => name === 'center'));

  const capValues = completeValue(`${setup}ctx.lineCap = 'r|'`);
  assert.ok(capValues.some(({ name }) => name === 'round'));

  const compValues = completeValue(`${setup}ctx.globalCompositeOperation = "|"`);
  assert.ok(compValues.some(({ name }) => name === 'multiply'));

  assert.deepEqual(completeValue(`const obj = {}; obj.textAlign = "|"`), []);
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
