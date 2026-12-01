'use strict';

const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const flow = require('../lib/flow');
const { findChrome } = require('../lib/screen-capture');

const TEMPLATE = path.join(__dirname, '..', 'skills', 'flow', 'template', 'flow.html');

function withData(mutate) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'vais-flow-'));
  const html = fs.readFileSync(TEMPLATE, 'utf8');
  const data = flow.extractData(html);
  mutate(data, dir);
  const file = path.join(dir, 'flow.html');
  fs.writeFileSync(file, html.replace(/(<script type="application\/json" id="flow-data">)[\s\S]*?(<\/script>)/, (_, a, b) => `${a}\n${JSON.stringify(data, null, 2)}\n${b}`));
  return { dir, file, data };
}

test('양식의 견본 데이터는 형식 검사를 통과한다', () => {
  const data = flow.extractData(fs.readFileSync(TEMPLATE, 'utf8'));
  const result = flow.validate(data);
  assert.deepEqual(result.errors, []);
});

test('형식 오류를 잡는다: 없는 노드·갈래 부족·같은 칸·기본 경로 끊김·모르는 종류', () => {
  const { data } = withData(d => {
    d.edges.push({ from: 'pick', to: 'ghost' });
    d.edges = d.edges.filter(e => !(e.from === 'more' && e.branch === 'Y'));
    d.nodes.push({ id: 'dup', type: 'action', label: '겹침', lane: 'user', col: 1 });
    d.happyPath = ['start', 'cart'];
    d.nodes.push({ id: 'odd', type: 'cloud', label: '이상', lane: 'user', col: 9 });
  });
  const { errors } = flow.validate(data);
  const text = errors.join('\n');
  assert.match(text, /도착 노드가 없습니다: ghost/);
  assert.match(text, /more: 판단에는 갈래/);
  assert.match(text, /같은 칸/);
  assert.match(text, /start → cart 사이에 선이 없습니다/);
  assert.match(text, /모르는 type "cloud"/);
});

test('긴 이름 한 줄은 경고한다 (상자가 지나치게 넓어지거나 읽기 어려움)', () => {
  const { data } = withData(d => { d.nodes[1].label = '아주아주아주아주긴상자이름입니다'; });
  assert.ok(flow.validate(data).warnings.some(w => /이름 한 줄이/.test(w)));
});

test('embed 는 화면을 base64 로 넣은 공유용 파일을 따로 만든다', () => {
  const { dir, file } = withData((d, base) => {
    fs.mkdirSync(path.join(base, 'screens'));
    fs.writeFileSync(path.join(base, 'screens', 'option.png'), Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==', 'base64'));
  });
  const before = fs.readFileSync(file, 'utf8');
  const result = flow.embed(file);
  assert.equal(result.embedded, 1);
  assert.deepEqual(result.missing, []);
  const shared = fs.readFileSync(result.file, 'utf8');
  assert.match(shared, /window\.__IMGS=\{"screens\/option\.png":"data:image\/png;base64,/);
  assert.equal(fs.readFileSync(file, 'utf8'), before);
  assert.ok(flow.embeddedImages(shared).has('screens/option.png'));
  assert.equal(path.dirname(result.file), dir);
});

test('배치 검사: 견본은 문제 없음, 선이 상자를 지나가면 잡는다 (Chrome 있을 때)', { skip: !findChrome() && 'Chrome 없음' }, () => {
  assert.deepEqual(flow.layoutCheck(TEMPLATE).issues, []);
  const { file } = withData(d => { d.nodes.find(n => n.id === 'db').col = 6; d.nodes.find(n => n.id === 'db').lane = 'user'; d.nodes.find(n => n.id === 'db').row = 2; d.edges.push({ from: 'ok', to: 'db', kind: 'call' }); });
  const issues = flow.layoutCheck(file).issues;
  assert.ok(issues.some(x => x.type === 'edge-through-node' && x.node === 'fix'), JSON.stringify(issues));
});
