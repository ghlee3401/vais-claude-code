'use strict';

const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { splitDeck, deckShots } = require('../lib/deck-shots');
const { findChrome } = require('../lib/screen-capture');

const deck = `<!DOCTYPE html><html><head><style>section{width:1920px;height:1080px}</style></head><body>
<deck-stage width="1280" height="720">
<section data-label="표지"><h1>하나</h1></section>
<section data-label="끝"><h1>둘</h1></section>
</deck-stage></body></html>`;

test('덱 나누기: 쪽마다 그 쪽만 남기고, 크기와 이름을 읽고, 넘김 목록(rail)을 끈다', () => {
  const { size, pages } = splitDeck(deck);
  assert.deepEqual(size, [1280, 720]);
  assert.deepEqual(pages.map(p => p.label), ['표지', '끝']);
  assert.match(pages[0].html, /하나/);
  assert.doesNotMatch(pages[0].html, /둘/);
  assert.match(pages[1].html, /<deck-stage no-rail width="1280"/);
  assert.match(pages[1].html, /<\/deck-stage><\/body><\/html>$/);
});

test('덱 나누기: section 이 없으면 빈 목록', () => {
  assert.deepEqual(splitDeck('<html><body>없음</body></html>').pages, []);
});

test('포트폴리오 양식은 쪽 16개, 1920×1080 이고 쪽마다 이름이 있다', () => {
  const html = fs.readFileSync(path.join(__dirname, '../skills/portfolio/template/portfolio.html'), 'utf8');
  const { size, pages } = splitDeck(html);
  assert.deepEqual(size, [1920, 1080]);
  assert.equal(pages.length, 16);
  assert.ok(pages.every(p => p.label), '모든 쪽에 data-label');
});

test('deck-shots: 쪽마다 PNG 를 만들고 임시 사본을 남기지 않는다', { skip: !findChrome() && 'Chrome 없음' }, () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'vais-deck-test-'));
  try {
    const file = path.join(dir, 'deck.html');
    fs.writeFileSync(file, deck);
    const result = deckShots(file, path.join(dir, 'shots'));
    assert.deepEqual(result.files.map(f => path.basename(f.file)), ['01.png', '02.png']);
    assert.ok(result.files.every(f => fs.statSync(f.file).size > 0));
    assert.deepEqual(fs.readdirSync(dir).filter(n => n.startsWith('.vais-page-')), []);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
