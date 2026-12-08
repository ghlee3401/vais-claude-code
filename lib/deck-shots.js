'use strict';

// 덱(<deck-stage> 안의 <section> 들) 을 쪽마다 PNG 로 찍는다.
// deck-stage 는 한 번에 한 쪽만 보여 주므로, 쪽 하나만 남긴 임시 사본을 같은 폴더에 만들어 찍고 지운다
// (같은 폴더라야 deck-stage.js·image-slot.js·screens/ 상대 경로가 그대로 맞는다).

const fs = require('fs');
const path = require('path');
const { rendererFor, shoot } = require('./screen-capture');

// 순수 함수: 덱 HTML 을 쪽별 HTML 로 나눈다. 테스트가 직접 부른다.
function splitDeck(html) {
  const sections = html.match(/<section\b[\s\S]*?<\/section>/g) || [];
  if (!sections.length) return { size: null, pages: [] };
  const start = html.indexOf(sections[0]);
  const end = html.lastIndexOf('</section>') + '</section>'.length;
  const head = html.slice(0, start).replace(/<deck-stage\b(?![^>]*\bno-rail\b)/, '<deck-stage no-rail');
  const tail = html.slice(end);
  const tag = (head.match(/<deck-stage\b[^>]*>/) || [''])[0];
  const width = Number((tag.match(/\bwidth="(\d+)"/) || [])[1]) || 1920;
  const height = Number((tag.match(/\bheight="(\d+)"/) || [])[1]) || 1080;
  return {
    size: [width, height],
    pages: sections.map(section => ({ label: (section.match(/data-label="([^"]*)"/) || [])[1] || '', html: head + section + tail })),
  };
}

function deckShots(file, outDir, options = {}) {
  const source = path.resolve(file);
  if (!fs.existsSync(source)) throw new Error(`덱 파일이 없다: ${source}`);
  const { size, pages } = splitDeck(fs.readFileSync(source, 'utf8'));
  if (!pages.length) throw new Error('<section> 쪽을 찾지 못했다 (deck-stage 덱인지 확인)');
  const renderer = rendererFor(options);
  const out = path.resolve(outDir);
  fs.mkdirSync(out, { recursive: true });
  const digits = String(pages.length).length < 2 ? 2 : String(pages.length).length;
  const files = [];
  pages.forEach((page, index) => {
    const temp = path.join(path.dirname(source), `.vais-page-${process.pid}-${index + 1}.html`);
    const png = path.join(out, `${String(index + 1).padStart(digits, '0')}.png`);
    try {
      fs.writeFileSync(temp, page.html);
      shoot(renderer, `file://${temp}`, png, size);
    } finally {
      fs.rmSync(temp, { force: true });
    }
    files.push({ page: index + 1, label: page.label, file: png });
  });
  return { size, files };
}

module.exports = { splitDeck, deckShots };
