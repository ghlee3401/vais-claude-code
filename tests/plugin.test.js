'use strict';

const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const { route, loadTeam } = require('../lib/team');
const { checkPlugin } = require('../lib/doctor');
const { extractSvg } = require('../lib/diagram-export');

const ROOT = path.join(__dirname, '..');

test('플러그인 구조 검증이 통과한다 (명단·역할·지식·스킬·훅·버전)', () => {
  const failures = checkPlugin(ROOT).filter(result => result.level === 'fail');
  assert.deepEqual(failures, []);
});

test('package.json 의 agents 목록이 agents/ 폴더와 같다', () => {
  const listed = require('../package.json')['claude-plugin'].agents.slice().sort();
  const actual = fs.readdirSync(path.join(ROOT, 'agents')).map(name => `agents/${name}`).sort();
  assert.deepEqual(listed, actual);
});

test('모든 전문가의 응답 모양 절이 테크 리드와 같다', () => {
  const section = text => /## 응답 모양[\s\S]*?(?=\n## )/.exec(text)[0];
  const base = section(fs.readFileSync(path.join(ROOT, 'agents/tech-lead.md'), 'utf8'));
  for (const member of loadTeam(ROOT).members) {
    assert.equal(section(fs.readFileSync(path.join(ROOT, `agents/${member.id}.md`), 'utf8')), base, member.id);
  }
});

test('질문에 맞는 전문가 후보를 고른다', () => {
  assert.deepEqual(route('로그인 API랑 DB 테이블').map(e => e.id).sort(), ['backend', 'data']);
  assert.equal(route('AI 챗봇 붙이고 싶어')[0].id, 'ai-engineer');
  assert.equal(route('main 함수 설명해줘').some(e => e.id === 'ai-engineer'), false);
  assert.deepEqual(route('음…').map(e => e.id), ['tech-lead']);
});

test('다이어그램 SVG 추출', () => {
  const svg = extractSvg('<html><svg viewBox="0 0 1 1"><text>a & b</text></svg></html>');
  assert.match(svg, /^<\?xml/);
  assert.match(svg, /xmlns="http:\/\/www.w3.org\/2000\/svg"/);
  assert.match(svg, /a &amp; b/);
});
