'use strict';

// 논의용 사용자 플로우(skills/flow) 도구: 데이터 검사 · 배치 검사(Chrome) · 화면 캡처 넣기(공유용 한 파일).
// 엔진과 데이터 형식은 skills/flow/template/flow.html 과 skills/flow/SKILL.md.

const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const { findChrome } = require('./screen-capture');

const TYPES = ['start', 'end', 'action', 'next', 'decision', 'wait', 'store', 'input', 'ai', 'system'];
const KINDS = ['next', 'back', 'call', 'result'];
const DATA_RE = /(<script type="application\/json" id="flow-data">)([\s\S]*?)(<\/script>)/;
const IMGS_RE = /<script id="flow-imgs">[\s\S]*?<\/script>/;
const MAX_LABEL_LINE = 12;
const MAX_NOTE_LINE = 18;

function readHtml(file) {
  if (!fs.existsSync(file)) throw new Error(`파일이 없습니다: ${file}`);
  return fs.readFileSync(file, 'utf8');
}

function extractData(html) {
  const match = DATA_RE.exec(html);
  if (!match) throw new Error('flow-data 블록(<script type="application/json" id="flow-data">)이 없습니다');
  try {
    return JSON.parse(match[2]);
  } catch (error) {
    throw new Error(`flow-data JSON 을 읽지 못했습니다: ${error.message}`);
  }
}

function embeddedImages(html) {
  const match = /window\.__IMGS\s*=\s*(\{[\s\S]*?\});?\s*<\/script>/.exec(html);
  if (!match) return new Set();
  try { return new Set(Object.keys(JSON.parse(match[1]))); } catch (_) { return new Set(); }
}

const list = value => (value == null ? [] : Array.isArray(value) ? value : [value]);
const lineLengths = text => String(text || '').split('\n').map(line => [...line].length);

// 데이터 형식 검사. errors 는 그림이 틀리게 나오는 것, warnings 는 읽기 어렵거나 빠진 것.
function validate(data, options = {}) {
  const errors = [];
  const warnings = [];
  if (!data.title) warnings.push('title(제목)이 없습니다');
  const lanes = list(data.lanes);
  const laneIds = new Set(lanes.map(lane => lane.id));
  if (!lanes.length) errors.push('lanes(줄)가 하나도 없습니다');
  if (laneIds.size !== lanes.length) errors.push('lanes 에 겹치는 id 가 있습니다');

  const nodes = list(data.nodes);
  const ids = new Map();
  const cells = new Map();
  for (const node of nodes) {
    if (!node.id) { errors.push(`id 없는 노드: ${node.label || '(이름 없음)'}`); continue; }
    if (ids.has(node.id)) errors.push(`노드 id 가 겹칩니다: ${node.id}`);
    ids.set(node.id, node);
    const type = node.type || 'action';
    if (!TYPES.includes(type)) errors.push(`${node.id}: 모르는 type "${type}" (가능: ${TYPES.join(', ')})`);
    if (!laneIds.has(node.lane)) errors.push(`${node.id}: 없는 줄(lane) "${node.lane}"`);
    if (typeof node.col !== 'number' || node.col < 0) errors.push(`${node.id}: col 은 0 이상의 숫자여야 합니다`);
    if (!node.label) errors.push(`${node.id}: label(이름)이 없습니다`);
    const cell = `${node.lane}|${node.col}|${node.row || 0}`;
    if (cells.has(cell)) errors.push(`${node.id} 와 ${cells.get(cell)} 가 같은 칸(줄 ${node.lane}, 열 ${node.col}, 행 ${node.row || 0})에 있습니다`);
    cells.set(cell, node.id);
    const longest = Math.max(...lineLengths(node.label));
    if (longest > MAX_LABEL_LINE) warnings.push(`${node.id}: 이름 한 줄이 ${longest}자 — ${MAX_LABEL_LINE}자 이내로 \\n 줄바꿈을 넣으세요`);
    if (node.note && Math.max(...lineLengths(node.note)) > MAX_NOTE_LINE) warnings.push(`${node.id}: 메모 한 줄이 ${MAX_NOTE_LINE}자를 넘습니다 — \\n 으로 나누세요`);
  }

  const edges = list(data.edges);
  const outs = new Map();
  const touched = new Set();
  const connected = new Set();
  for (const edge of edges) {
    const kind = edge.kind || 'next';
    if (!ids.has(edge.from)) errors.push(`선의 출발 노드가 없습니다: ${edge.from}`);
    if (!ids.has(edge.to)) errors.push(`선의 도착 노드가 없습니다: ${edge.to}`);
    if (!KINDS.includes(kind)) errors.push(`${edge.from}>${edge.to}: 모르는 kind "${kind}" (가능: ${KINDS.join(', ')})`);
    if (edge.branch && (ids.get(edge.from)?.type !== 'decision')) warnings.push(`${edge.from}>${edge.to}: 갈래(branch)는 판단(decision)에서만 씁니다`);
    if (!outs.has(edge.from)) outs.set(edge.from, []);
    outs.get(edge.from).push(edge);
    touched.add(edge.from); touched.add(edge.to);
    connected.add(`${edge.from}>${edge.to}`);
  }
  for (const node of nodes) {
    if (node.type === 'decision') {
      const branches = (outs.get(node.id) || []).filter(edge => edge.branch);
      if (branches.length < 2) errors.push(`${node.id}: 판단에는 갈래(branch)가 붙은 선이 2개 이상 있어야 합니다 (지금 ${branches.length}개)`);
    }
    if (!touched.has(node.id)) warnings.push(`${node.id}: 어떤 선과도 이어지지 않았습니다`);
  }

  const happy = list(data.happyPath);
  for (const id of happy) if (!ids.has(id)) errors.push(`happyPath 에 없는 노드: ${id}`);
  for (let i = 0; i + 1 < happy.length; i += 1) {
    if (!connected.has(`${happy[i]}>${happy[i + 1]}`)) errors.push(`happyPath 의 ${happy[i]} → ${happy[i + 1]} 사이에 선이 없습니다`);
  }
  if (!happy.length) warnings.push('happyPath(기본 경로)가 없습니다 — 「기본 경로」 버튼이 꺼집니다');

  list(data.changes).forEach((change, i) => {
    if (!ids.has(change.node)) errors.push(`changes[${i + 1}]: 없는 노드 ${change.node}`);
    if (!change.text) errors.push(`changes[${i + 1}]: text 가 없습니다`);
  });
  for (const stage of list(data.stages)) {
    if (!(stage.from <= stage.to)) errors.push(`단계 "${stage.label}": from 이 to 보다 큽니다`);
  }
  if (!list(data.scope).length) warnings.push('scope(그린 범위)가 없습니다 — 무엇을 그리고 뺐는지 적으면 회의가 빨라집니다');

  if (options.baseDir) {
    const embedded = options.embedded || new Set();
    for (const node of nodes) {
      for (const file of list(node.screen)) {
        if (!embedded.has(file) && !fs.existsSync(path.resolve(options.baseDir, file))) warnings.push(`${node.id}: 화면 파일이 없습니다 — ${file}`);
      }
    }
  }
  return { errors, warnings };
}

function decodeEntities(text) {
  return text.replace(/&quot;/g, '"').replace(/&gt;/g, '>').replace(/&lt;/g, '<').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
}

// 엔진이 브라우저에서 계산한 배치 문제(선이 상자·메모를 지나감, 상자 겹침)를 Chrome 으로 읽는다.
function layoutCheck(file, options = {}) {
  const chrome = options.chrome || findChrome();
  if (!chrome) return { ran: false, issues: [], reason: 'Chrome 이 없어 배치 검사를 하지 못했습니다' };
  const result = spawnSync(chrome, ['--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check',
    '--virtual-time-budget=1500', '--dump-dom', `file://${path.resolve(file)}`], { encoding: 'utf8', timeout: 20000, maxBuffer: 64 * 1024 * 1024 });
  const match = /data-flow-issues="([^"]*)"/.exec(result.stdout || '');
  if (!match) return { ran: false, issues: [], reason: '엔진이 결과를 내지 않았습니다 (JSON 오류로 그림이 안 그려졌을 수 있습니다)' };
  return { ran: true, issues: JSON.parse(decodeEntities(match[1])) };
}

function check(file, options = {}) {
  const html = readHtml(file);
  const data = extractData(html);
  const report = validate(data, { baseDir: path.dirname(path.resolve(file)), embedded: embeddedImages(html) });
  const layout = options.layout === false ? { ran: false, issues: [], reason: '건너뜀' } : layoutCheck(file, options);
  return { ...report, layout, ok: report.errors.length === 0 && layout.issues.length === 0 };
}

const MIME = { '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.gif': 'image/gif', '.webp': 'image/webp', '.svg': 'image/svg+xml' };

// 화면 캡처를 base64 로 넣은 공유용 한 파일(<이름>.share.html)을 만든다. 원본은 그대로 둔다.
function embed(file) {
  const html = readHtml(file);
  const data = extractData(html);
  const baseDir = path.dirname(path.resolve(file));
  const images = {};
  const missing = [];
  for (const node of list(data.nodes)) {
    for (const ref of list(node.screen)) {
      const source = path.resolve(baseDir, ref);
      const mime = MIME[path.extname(ref).toLowerCase()];
      if (!mime || !fs.existsSync(source)) { missing.push(ref); continue; }
      images[ref] = `data:${mime};base64,${fs.readFileSync(source).toString('base64')}`;
    }
  }
  const script = `<script id="flow-imgs">window.__IMGS=${JSON.stringify(images)};</script>`;
  const out = IMGS_RE.test(html) ? html.replace(IMGS_RE, () => script) : html.replace('</head>', () => `${script}\n</head>`);
  const target = path.resolve(file).replace(/\.html?$/i, '') + '.share.html';
  fs.writeFileSync(target, out);
  return { file: target, embedded: Object.keys(images).length, missing, bytes: Buffer.byteLength(out) };
}

module.exports = { TYPES, KINDS, extractData, validate, layoutCheck, check, embed, embeddedImages };
