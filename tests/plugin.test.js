'use strict';

const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const { route, loadTeam } = require('../lib/team');
const { checkPlugin, checkOutputs } = require('../lib/doctor');
const { TARGETS, loadStyles, readBlock, applyStyle, styleProblems } = require('../lib/styles');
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
  assert.equal(route('사용자 플로우 그리고 싶어')[0].id, 'product-planner');
  assert.deepEqual(route('음…').map(e => e.id), ['tech-lead']);
});

test('결과물 연결표가 어긋나면 잡는다', () => {
  const root = fs.mkdtempSync(path.join(require('os').tmpdir(), 'vais-outputs-'));
  fs.mkdirSync(path.join(root, 'skills/flow'), { recursive: true });
  fs.writeFileSync(path.join(root, 'skills/flow/SKILL.md'), '');
  const levels = outputs => {
    fs.writeFileSync(path.join(root, 'team.json'), JSON.stringify({ members: [{ id: 'a' }, { id: 'b' }], outputs }));
    return checkOutputs(root).map(result => result.level);
  };
  assert.deepEqual(levels([{ make: 'x', skill: 'flow', lead: 'a', reviewer: 'b' }]), ['ok']);
  assert.deepEqual(levels([{ make: 'x', skill: 'flow', lead: 'a', reviewer: 'a' }]), ['fail']);
  assert.deepEqual(levels([{ make: 'x', skill: 'none', lead: 'a', reviewer: 'b' }]), ['fail']);
  assert.deepEqual(levels([{ make: 'x', skill: 'flow', lead: 'c', reviewer: 'b' }]), ['fail']);
  assert.deepEqual(levels([]), ['fail']);
  fs.rmSync(root, { recursive: true });
});

test('파일을 만드는 전문가는 스킬을 부를 수 있다', () => {
  for (const member of loadTeam(ROOT).members.filter(m => m.kind === 'builder')) {
    assert.match(fs.readFileSync(path.join(ROOT, `agents/${member.id}.md`), 'utf8'), /^tools:.*\bSkill\b/m, member.id);
  }
});

test('다이어그램 SVG 추출', () => {
  const svg = extractSvg('<html><svg viewBox="0 0 1 1"><text>a & b</text></svg></html>');
  assert.match(svg, /^<\?xml/);
  assert.match(svg, /xmlns="http:\/\/www.w3.org\/2000\/svg"/);
  assert.match(svg, /a &amp; b/);
});

test('다이어그램 SVG 추출은 스타일 값을 풀어 넣는다', () => {
  const html = fs.readFileSync(path.join(ROOT, TARGETS.diagram.template), 'utf8');
  assert.match(extractSvg(html), /fill="#f5f5f5"/);
  assert.match(extractSvg(applyStyle(html, 'editorial-dark', ROOT)), /fill="#2d3142"/);
  assert.doesNotMatch(extractSvg(html), /var\(--/);
});

test('스타일을 바꿔도 스타일 자리 밖은 그대로다', () => {
  const html = fs.readFileSync(path.join(ROOT, TARGETS.report.template), 'utf8');
  const blue = applyStyle(html, 'blue', ROOT);
  assert.equal(readBlock(blue).style, 'blue');
  assert.notEqual(blue, html);
  assert.equal(applyStyle(blue, 'indigo', ROOT), html);
  assert.throws(() => applyStyle(html, 'quiet', ROOT), /indigo/);
  assert.throws(() => applyStyle('<html></html>', 'blue', ROOT), /스타일 자리/);
});

test('스타일이 어긋나면 잡는다', () => {
  const root = fs.mkdtempSync(path.join(require('os').tmpdir(), 'vais-styles-'));
  fs.cpSync(path.join(ROOT, 'styles'), path.join(root, 'styles'), { recursive: true });
  for (const { template } of Object.values(TARGETS)) {
    fs.mkdirSync(path.dirname(path.join(root, template)), { recursive: true });
    fs.copyFileSync(path.join(ROOT, template), path.join(root, template));
  }
  assert.deepEqual(styleProblems(root), []);
  const blue = path.join(root, 'styles/blue/report.css');
  fs.writeFileSync(blue, fs.readFileSync(blue, 'utf8').replace(/--kicker:[^;]+;/, ''));
  assert.match(styleProblems(root).join(), /blue\/report\.css: 빠진 값 --kicker/);
  fs.appendFileSync(path.join(root, 'styles/quiet/portfolio.css'), '\nsection{--line:red}');
  assert.match(styleProblems(root).join(), /portfolio\.html/);
  fs.rmSync(root, { recursive: true });
});

test('스킬과 양식은 색 값을 직접 쓰지 않는다', () => {
  // 내용으로서의 색: 포트폴리오의 프로젝트 강조색 줄, 디자인 토큰 예시 문구
  const content = line => /^\s*--p1:/.test(line) || line.includes('blue-600 =');
  const color = /#(?:[0-9a-f]{6}|[0-9a-f]{3})\b|rgba?\(\s*\d/i;
  const hits = [];
  const files = Object.values(TARGETS).map(t => t.template);
  for (const skill of new Set(Object.values(TARGETS).map(t => t.skill))) {
    for (const name of fs.readdirSync(path.join(ROOT, 'skills', skill), { recursive: true })) if (name.endsWith('.md')) files.push(`skills/${skill}/${name}`);
  }
  for (const file of files) {
    const text = fs.readFileSync(path.join(ROOT, file), 'utf8').replace(/\/\* vais:style [\s\S]*?\/\* \/vais:style \*\//, '');
    text.split('\n').forEach((line, i) => { if (color.test(line) && !content(line)) hits.push(`${file}:${i + 1}`); });
  }
  assert.deepEqual(hits, []);
  // 양식이 쓰는 var(--이름) 은 모두 어딘가에 정의돼 있다
  for (const { template } of Object.values(TARGETS)) {
    const html = fs.readFileSync(path.join(ROOT, template), 'utf8');
    const missing = [...new Set([...html.matchAll(/var\((--[\w-]+)\)/g)].map(m => m[1]))].filter(name => !new RegExp(`${name}\\s*:`).test(html));
    assert.deepEqual(missing, [], template);
  }
  assert.ok(loadStyles(ROOT).every(style => style.label && style.when));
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
