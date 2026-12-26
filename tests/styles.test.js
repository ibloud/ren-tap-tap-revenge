const test = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {join} = require('node:path');

test('every public page uses one shared stylesheet with no inline overrides', () => {
  for (const [path, scope] of [['index.html', 'rhythm-game'], ['lesson.html', 'rhythm-lesson'], ['visual-lesson.html', 'rhythm-lesson']]) {
    const html = readFileSync(join(__dirname, '..', path), 'utf8');
    const stylesheets = [...html.matchAll(/<link\s+rel="stylesheet"\s+href="([^"]+)"/g)].map(match => match[1]);
    assert.deepEqual(stylesheets, ['lesson.css?v=20261226-accessibility-rhythm'], path);
    assert.doesNotMatch(html, /<style\b|\sstyle="/i, path);
    assert.match(html, new RegExp('<html[^>]+class="' + scope + '"'), path);
  }
});
