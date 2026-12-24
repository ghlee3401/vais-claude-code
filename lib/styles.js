'use strict';

// 스타일: 같은 결과물을 어떤 모습으로 보일지. styles/<id>/style.md(설명) + styles/<id>/<대상>.css(값).
// 양식(skills/*/template)과 산출물은 스타일 값을 아래 표시 사이에 한 덩어리로 품고, 나머지는 var(--이름) 으로만 쓴다.
//   /* vais:style indigo/report */ … /* /vais:style */
// 그래서 스타일을 바꾸는 일은 이 덩어리를 갈아 끼우는 것이 전부다.

const fs = require('fs');
const path = require('path');
const { PLUGIN_ROOT } = require('./team');

const TARGETS = {
  report: { skill: 'brief', title: '보고서', template: 'skills/brief/template/report.html' },
  deck: { skill: 'brief', title: '슬라이드', template: 'skills/brief/template/deck.html' },
  diagram: { skill: 'diagram', title: '다이어그램', template: 'skills/diagram/assets/template.html' },
  flow: { skill: 'flow', title: '플로우', template: 'skills/flow/template/flow.html' },
  portfolio: { skill: 'portfolio', title: '포트폴리오', template: 'skills/portfolio/template/portfolio.html' },
  paper: { skill: 'paper', title: '논문 노트', template: 'skills/paper/template/paper.html' },
};

const BLOCK = /\/\* vais:style ([a-z0-9-]+)\/([a-z]+) \*\/\n([\s\S]*?)\n\/\* \/vais:style \*\//;

function loadStyles(root = PLUGIN_ROOT) {
  const dir = path.join(root, 'styles');
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).filter(entry => entry.isDirectory()).map(entry => {
    const folder = path.join(dir, entry.name);
    const file = path.join(folder, 'style.md');
    const meta = {};
    const head = fs.existsSync(file) ? /^---\n([\s\S]*?)\n---/.exec(fs.readFileSync(file, 'utf8')) : null;
    for (const line of head ? head[1].split('\n') : []) {
      const pair = /^([a-z]+):\s*(.*)$/.exec(line);
      if (pair) meta[pair[1]] = pair[2].trim();
    }
    const css = {};
    for (const name of fs.readdirSync(folder)) {
      if (name.endsWith('.css')) css[name.slice(0, -4)] = fs.readFileSync(path.join(folder, name), 'utf8').trim();
    }
    return { id: entry.name, name: meta.name, label: meta.label, when: meta.when, scheme: meta.scheme, defaults: (meta.default || '').split(',').map(s => s.trim()).filter(Boolean), css };
  });
}

function readBlock(html) {
  const match = BLOCK.exec(html);
  return match ? { style: match[1], target: match[2], css: match[3] } : null;
}

function applyStyle(html, id, root = PLUGIN_ROOT) {
  const block = readBlock(html);
  if (!block) throw new Error('스타일 자리(vais:style)가 없는 파일이다. VAIS 양식으로 만든 파일인지 확인');
  const styles = loadStyles(root);
  const css = styles.find(style => style.id === id)?.css[block.target];
  if (!css) {
    const usable = styles.filter(style => style.css[block.target]).map(style => style.id);
    throw new Error(`${TARGETS[block.target]?.title || block.target}에 쓸 수 있는 스타일이 아니다: ${id} (있는 것: ${usable.join(', ')})`);
  }
  return html.replace(BLOCK, () => `/* vais:style ${id}/${block.target} */\n${css}\n/* /vais:style */`);
}

const variables = css => [...new Set([...css.matchAll(/(--[a-z0-9-]+)\s*:/g)].map(match => match[1]))].sort();

// 구조 검사. 문제 문장 목록을 돌려준다.
function styleProblems(root = PLUGIN_ROOT) {
  const styles = loadStyles(root);
  if (!styles.length) return ['styles/ 에 스타일이 없음'];
  const problems = [];
  for (const style of styles) {
    if (style.name !== style.id) problems.push(`styles/${style.id}: style.md 의 name 불일치`);
    if (!style.label || !style.when) problems.push(`styles/${style.id}: label·when 이 없음`);
    if (!Object.keys(style.css).length) problems.push(`styles/${style.id}: <대상>.css 가 없음`);
    for (const target of [...Object.keys(style.css), ...style.defaults]) if (!TARGETS[target]) problems.push(`styles/${style.id}: 모르는 대상 ${target}`);
    for (const target of style.defaults) if (!style.css[target]) problems.push(`styles/${style.id}: 기본이라는 ${target}.css 가 없음`);
  }
  for (const [target, { template }] of Object.entries(TARGETS)) {
    const base = styles.filter(style => style.defaults.includes(target));
    if (base.length !== 1) { problems.push(`${target}: 기본 스타일이 하나여야 함 (지금 ${base.length}개)`); continue; }
    const css = base[0].css[target];
    if (!css) continue;
    const html = fs.readFileSync(path.join(root, template), 'utf8');
    const block = readBlock(html);
    if (!block || block.style !== base[0].id || block.target !== target || block.css !== css) problems.push(`${template}: 품은 스타일이 styles/${base[0].id}/${target}.css 와 다름 (vais.js style apply 로 맞춘다)`);
    for (const style of styles) {
      if (!style.css[target]) continue;
      const missing = variables(css).filter(name => !variables(style.css[target]).includes(name));
      if (missing.length) problems.push(`styles/${style.id}/${target}.css: 빠진 값 ${missing.join(', ')}`);
    }
  }
  return problems;
}

module.exports = { TARGETS, loadStyles, readBlock, applyStyle, styleProblems };
