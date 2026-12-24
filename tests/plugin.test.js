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

test('모든 전문가의 응답 모양 절이 테크 리드와 같다', () => {
  const section = text => /## 응답 모양[\s\S]*?(?=\n## )/.exec(text)[0];
  const base = section(fs.readFileSync(path.join(ROOT, 'agents/tech-lead.md'), 'utf8'));
  for (const phrase of ['답하기 전에', '진짜 목표', '질문 밖', '다르게 봅니다', '먼저 말씀드리면', '그 안이 맞다', '입장 지키기']) assert.ok(base.includes(phrase), phrase);
  for (const member of loadTeam(ROOT).members) {
    assert.equal(section(fs.readFileSync(path.join(ROOT, `agents/${member.id}.md`), 'utf8')), base, member.id);
  }
});

test('질문에 맞는 전문가 후보를 고른다', () => {
  assert.deepEqual(route('로그인 API랑 DB 테이블').map(e => e.id).sort(), ['backend', 'data']);
  assert.equal(route('AI 챗봇 붙이고 싶어')[0].id, 'ai-engineer');
  assert.equal(route('main 함수 설명해줘').some(e => e.id === 'ai-engineer'), false);
  assert.deepEqual(route('결제 붙이고 싶어').map(e => e.id).sort(), ['backend', 'security']);
  assert.deepEqual(route('파일 업로드 넣어줘').map(e => e.id).sort(), ['backend', 'security']);
  for (const id of ['backend', 'data', 'security']) assert.ok(route('회원 탈퇴 기능 추가해줘').some(e => e.id === id), id);
  assert.deepEqual(route('사이트가 느려').map(e => e.id).sort(), ['data', 'frontend']);
  assert.deepEqual(route('음…').map(e => e.id), ['tech-lead']);
});

test('다이어그램 SVG 추출', () => {
  const svg = extractSvg('<html><svg viewBox="0 0 1 1"><text>a & b</text></svg></html>');
  assert.match(svg, /^<\?xml/);
  assert.match(svg, /xmlns="http:\/\/www.w3.org\/2000\/svg"/);
  assert.match(svg, /a &amp; b/);
});

test('저장소 파일에 브랜드명·원본 이름이 없다 (흡수 결과물에 출처를 남기지 않는다)', () => {
  // 금지어 목록은 그 자체가 흔적이 되지 않도록 base64 로 둔다
  const banned = JSON.parse(Buffer.from('WyJ2YXJjbyIsInZhZXRraSIsIm5jc29mdCIsIm5jIGFpIiwibmNhaSIsIu2ZlOuptO2VtOyEpCIsIm1iYyJd', 'base64').toString('utf8'));
  const { execFileSync } = require('child_process');
  const files = execFileSync('git', ['ls-files', '-co', '--exclude-standard', '-z'], { cwd: ROOT, encoding: 'utf8' }).split('\0').filter(Boolean);
  const hits = [];
  for (const file of files) {
    const full = path.join(ROOT, file);
    if (!fs.existsSync(full) || fs.statSync(full).size > 2 * 1024 * 1024) continue;
    const text = fs.readFileSync(full, 'utf8').toLowerCase();
    const name = file.toLowerCase();
    for (const word of banned) if (text.includes(word) || name.includes(word)) hits.push(`${file}: ${word.length}자 금지어`);
  }
  assert.deepEqual(hits, []);
});
