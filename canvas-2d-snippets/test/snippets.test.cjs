const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');
const { Script, runInNewContext } = require('node:vm');

const readJSON = (file) => JSON.parse(readFileSync(path.resolve(__dirname, '..', file), 'utf8'));
function expand(snippet) {
  const source = snippet.body.join('\n');
  const defaults = new Map(Array.from(source.matchAll(/\$\{(\d+):([^}]*)\}/g), ([, index, value]) => [index, value]));
  return source.replace(/\$\{(\d+):[^}]*\}|\$(\d+)/g, (_, placeholder, mirror) => defaults.get(placeholder ?? mirror) ?? '');
}
const expected = {
  html: ['canvas-element', 'canvas-page'],
  javascript: [
    'canvas-init', 'canvas-rect', 'canvas-circle', 'canvas-line', 'canvas-path', 'canvas-text', 'canvas-image',
    'canvas-clear', 'canvas-gradient', 'canvas-animate', 'canvas-pointer', 'canvas-pick-circle', 'canvas-transform',
    'canvas-hidpi', 'canvas-export', 'canvas-triangle', 'canvas-round-rect', 'canvas-ellipse', 'canvas-diamond',
    'canvas-polygon', 'canvas-star', 'canvas-heart', 'canvas-arrow',
    'canvas-class-circle', 'canvas-class-rect', 'canvas-class-scene',
  ],
};

expected.javascriptreact = expected.javascript;

function classSnippets(...prefixes) {
  const snippets = Object.values(readJSON('snippets/javascript.json'));
  return prefixes.map((prefix) => {
    const snippet = snippets.find((item) => item.prefix === prefix);
    assert.ok(snippet, `missing ${prefix}`);
    return expand(snippet);
  }).join('\n');
}

test('moving a circle updates hit testing and keeps its radius', () => {
  const result = runInNewContext(`${classSnippets('canvas-class-circle')}
    const circle = new Circle(10, 20, 5);
    circle.moveBy(20, -5);
    JSON.stringify([circle.contains(10, 20), circle.contains(33, 19), circle.contains(34, 19)]);
  `);
  assert.deepEqual(JSON.parse(result), [false, true, false]);
});

test('moving a rectangle updates its bounds', () => {
  const result = runInNewContext(`${classSnippets('canvas-class-rect')}
    const rect = new Rectangle(5, 10, 8, 4);
    rect.moveBy(20, 3);
    JSON.stringify([rect.contains(5, 10), rect.contains(33, 17), rect.contains(34, 17)]);
  `);
  assert.deepEqual(JSON.parse(result), [false, true, false]);
});

test('scene selects the topmost overlapping shape using scaled pointer coordinates and clears selection outside', () => {
  const source = classSnippets('canvas-class-circle', 'canvas-class-rect', 'canvas-class-scene');
  const frames = [];
  let onPointer;
  const canvas = {
    width: 640, height: 360,
    getBoundingClientRect: () => ({ left: 10, top: 20, width: 320, height: 180 }),
    addEventListener: (type, handler) => { if (type === 'pointerdown') onPointer = handler; },
  };
  const ctx = {
    clearRect() { frames.push([]); },
    beginPath() {}, arc() {},
    fill() { frames.at(-1).push(['circle', this.fillStyle]); },
    fillRect() { frames.at(-1).push(['rectangle', this.fillStyle]); },
  };
  runInNewContext(source, { canvas, ctx });
  onPointer({ clientX: 60, clientY: 60 }); // (100, 80) in the bitmap
  onPointer({ clientX: 11, clientY: 21 }); // outside both shapes
  assert.deepEqual(frames, [
    [['circle', '#2563eb'], ['rectangle', '#16a34a']],
    [['circle', '#2563eb'], ['rectangle', '#f59e0b']],
    [['circle', '#2563eb'], ['rectangle', '#16a34a']],
  ]);
});

for (const [language, prefixes] of Object.entries(expected)) {
  test(`${language} snippets are registered, discoverable, and expand to valid defaults`, () => {
    const entry = readJSON('package.json').contributes.snippets.find((item) => item.language === language);
    assert.ok(entry, `missing registration for ${language}`);
    const snippets = Object.values(readJSON(entry.path));
    assert.equal(new Set(snippets.map(({ prefix }) => prefix)).size, snippets.length);
    for (const prefix of prefixes) assert.ok(snippets.some((item) => item.prefix === prefix), `missing ${prefix}`);
    for (const snippet of snippets) {
      assert.ok(snippet.description);
      const source = expand(snippet);
      if (language !== 'html') assert.doesNotThrow(() => new Script(source), snippet.prefix);
      if (snippet.prefix === 'canvas-page') {
        const script = source.match(/<script>([\s\S]+)<\/script>/);
        assert.ok(script);
        assert.match(source, /<canvas id="canvas"/);
        assert.doesNotThrow(() => new Script(script[1]));
      }
      if (snippet.prefix === 'canvas-element') {
        assert.match(source, /<canvas id="canvas"[^>]*>[^<]*<\/canvas>/);
        assert.match(source, /<script src="main\.js" defer><\/script>/);
      }
    }
  });
}
