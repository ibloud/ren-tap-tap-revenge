'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '..');
const read = name => fs.readFileSync(path.join(root, name), 'utf8');
const origin = 'https://ceo.loptrlab.com/ren-tap-tap-revenge/';

test('one shared cached stylesheet and matching canonical, social and structured URLs', () => {
  for (const [file, suffix] of [['index.html',''], ['lesson.html','lesson.html'], ['visual-lesson.html','visual-lesson.html']]) {
    const html = read(file);
    assert.deepEqual([...html.matchAll(/<link rel="stylesheet" href="([^"]+)"/g)].map(m => m[1]), ['lesson.css?v=20261226-accessibility-rhythm']);
    assert.equal(html.match(/<link rel="canonical" href="([^"]+)"/)[1], origin + suffix);
    assert.equal(html.match(/<meta property="og:url" content="([^"]+)"/)[1], origin + suffix);
    assert.ok(!html.includes('https://ibloud.github.io/ren-tap-tap-revenge/'));
    const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]);
    assert.equal(ids.length, new Set(ids).size);
    const references = [...html.matchAll(/\b(?:aria-describedby|aria-labelledby)="([^"]+)"/g)].flatMap(m => m[1].split(/\s+/));
    for (const id of references) assert.ok(ids.includes(id), file + ': ' + id);
  }
  const urls = [...read('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
  assert.deepEqual(urls, [origin, origin + 'lesson.html', origin + 'visual-lesson.html']);
});

test('legacy canvas has honest text, selectable native controls, focus handoffs and unchanged intrinsic geometry', () => {
  const html = read('index.html');
  assert.match(html, /<canvas id="gameCanvas" width="450" height="750" role="img" aria-label="[^"]+" aria-describedby="game-canvas-description">/);
  assert.match(html, /untimed practice available/);
  assert.match(html, /nonvisual equivalents for every cue/);
  assert.equal((html.match(/<button type="button" class="song-card"/g) || []).length, 2);
  assert.match(html, /<label for="exportArea"[^>]*>Exported chart JSON/);
  for (const [id, fn] of [['menu-heading','showMainMenu'], ['selectTitle','showSongSelect'], ['pauseBtn','startPlayGame'], ['editor-type-button','startChartEditor'], ['pause-heading','pauseGame'], ['pauseBtn','resumeGame'], ['results-heading','endGame']]) {
    const body = html.match(new RegExp('function ' + fn + '\\([^)]*\\) \\{([\\s\\S]*?)\\n        \\}'))[1];
    assert.ok(body.includes("document.getElementById('" + id + "').focus();"), fn);
  }
  assert.match(html, /showMainMenu\(false\);/);
  assert.match(html, /e\.target\?\.matches\?\.\('input, textarea, select, \[contenteditable=true\]'\)/);
  const scripts = [...html.matchAll(/<script(?![^>]*src=)([^>]*)>([\s\S]*?)<\/script>/g)].filter(m => !m[1].includes('ld+json'));
  for (const block of scripts) assert.doesNotThrow(() => new vm.Script(block[2]));
});

test('reading size respects browser text settings and controls retain minimum sizing', () => {
  const css = read('lesson.css');
  assert.match(css, /font:100%\/1\.7 system-ui/);
  assert.match(css, /html\.rhythm-lesson\) body\{margin:0;font-size:1\.25rem;line-height:1\.7/);
  assert.match(css, /html\.rhythm-game\) \.controls\s*\{[^}]*font-size: 1\.25rem;[^}]*line-height: 1\.7;/);
  assert.match(css, /html\.rhythm-game\) \.btn\s*\{[^}]*min-block-size: 48px;/);
  assert.match(css, /html\.rhythm-game\) #pauseBtn\s*\{[^}]*min-block-size: 48px;/);
  assert.match(css, /html\.rhythm-game\) \.song-card\s*\{[^}]*min-block-size: 48px;/);
  assert.match(css, /html\.rhythm-game\) #editorOverlay\s*\{[^}]*max-block-size:[^}]*overflow: auto;/);
  assert.match(css, /prefers-reduced-motion: reduce/);
});


test('related rhythm learning routes have reciprocal destinations and rights guidance', () => {
  const lesson = read('lesson.html');
  assert.match(lesson, /<section class="rhythm-routes" id="rhythm-learning" aria-labelledby="rhythm-learning-title">/);
  for (const url of ['https://ceo.loptrlab.com/ren-rhapsody/journey.html#rhythm-learning', 'https://ceo.loptrlab.com/ren-rhapsody/play/', 'https://ceo.loptrlab.com/tarantula-clone-hero/', 'https://ceo.loptrlab.com/kujo-beatdown-beatsaber-map/game/', 'https://citizen-dj.labs.loc.gov/guide/', 'https://ceo.loptrlab.com/ecosystem/projects/pixie-creator/#archive']) {
    assert.ok(lesson.includes('href="' + url + '"'), url);
  }
  for (const file of ['index.html', 'visual-lesson.html']) assert.ok(read(file).includes('href="lesson.html#rhythm-learning"'), file);
  assert.match(lesson, /Artist songs remain credited listening references unless cleared/);
});
