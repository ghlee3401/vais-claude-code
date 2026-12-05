'use strict';

const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');
const { measure, describe } = require('../lib/screen-check');
const work = require('../lib/work');
const { findChrome } = require('../lib/screen-capture');

const chrome = findChrome();
const made = [];
test.after(() => made.forEach(dir => fs.rmSync(dir, { recursive: true, force: true })));

function page(wrapperStyle, extra = '') {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'vais-check-test-'));
  made.push(dir);
  const file = path.join(dir, 'page.html');
  fs.writeFileSync(file, `<!DOCTYPE html><html><head><meta name="viewport" content="width=device-width"><style>
body{margin:0} .wrap{${wrapperStyle}} @keyframes enter{from{transform:translateY(6px)}to{transform:none}}
.content{height:600px} .bar{position:fixed;left:0;right:0;bottom:0;height:64px;background:#333}
</style></head><body><div class="wrap"><div class="content">기록</div><div class="bar"></div></div>${extra}</body></html>`);
  return `file://${file}`;
}

test('수치 검사: transform 애니메이션 상자 안의 고정 막대가 바닥에서 떨어진 것을 잡는다', { skip: !chrome && 'Chrome 없음' }, async () => {
  const report = await measure(chrome, page('animation:enter .2s ease both'), [800, 900]);
  assert.equal(report.fixed.length, 1);
  assert.equal(report.fixed[0].holder, 'div.wrap');
  assert.ok(report.fixed[0].off.length > 0, '어긋난 거리를 잰다');
  assert.match(describe('데스크톱', report)[0], /^❌ .*div\.bar.*div\.wrap/);
});

test('수치 검사: 애니메이션이 없으면 고정 막대는 화면 바닥에 붙어 통과한다', { skip: !chrome && 'Chrome 없음' }, async () => {
  const report = await measure(chrome, page(''), [800, 900]);
  assert.deepEqual(report.fixed, []);
  assert.equal(report.overflow, null);
  assert.match(describe('데스크톱', report)[0], /^✓/);
});

test('수치 검사: 가로 넘침을 잡는다', { skip: !chrome && 'Chrome 없음' }, async () => {
  const report = await measure(chrome, page('width:900px'), [390, 844]);
  assert.ok(report.overflow && report.overflow.scrollWidth >= 900);
  assert.ok(describe('모바일', report).some(line => /가로 넘침/.test(line)));
});

test('작업 메모: git 폴더 안에 저장·요약·삭제, git 이 아니면 거절', () => {
  const repo = fs.mkdtempSync(path.join(os.tmpdir(), 'vais-work-'));
  made.push(repo);
  execFileSync('git', ['init', '-q'], { cwd: repo });
  assert.equal(work.read(repo), null);
  const file = work.save(repo, '# 회의록 다듬기\n지금: 3 만들기\n');
  assert.ok(file.includes(`${path.sep}.git${path.sep}vais${path.sep}`));
  assert.match(work.summary(repo), /^회의록 다듬기 \(갱신 \d{4}-\d{2}-\d{2} \d{2}:\d{2}\)$/);
  assert.equal(execFileSync('git', ['status', '--porcelain'], { cwd: repo, encoding: 'utf8' }), '', '커밋 대상에 섞이지 않는다');
  assert.equal(work.clear(repo), true);
  assert.equal(work.summary(repo), null);
  const plain = fs.mkdtempSync(path.join(os.tmpdir(), 'vais-nogit-'));
  made.push(plain);
  assert.throws(() => work.save(plain, 'x'), /git 저장소가 아니라/);
});

test('수치 검사: 가운데 토스트·inset 모달·화면 밖 서랍은 정상으로 본다 (오탐 없음)', { skip: !chrome && 'Chrome 없음' }, async () => {
  const extra = '<div style="position:fixed;left:50%;bottom:24px;transform:translateX(-50%);width:200px;height:40px">토스트</div>'
    + '<div style="position:fixed;inset:0;margin:auto;width:300px;height:200px">모달</div>'
    + '<nav style="position:fixed;top:0;left:0;bottom:0;width:240px;transform:translateX(-100%)">서랍</nav>';
  const report = await measure(chrome, page('', extra), [800, 900]);
  assert.deepEqual(report.fixed, []);
});

test('수치 검사: 열리지 않는 페이지는 ✓ 가 아니라 오류', { skip: !chrome && 'Chrome 없음' }, async () => {
  await assert.rejects(measure(chrome, 'http://127.0.0.1:1/', [800, 900]), /페이지가 열리지 않음/);
});

test('명령: --no-check 를 대상 앞에 써도 대상이 그대로 남는다', () => {
  const { COMMANDS } = require('../scripts/vais');
  assert.ok(COMMANDS.screenshot);
  const src = fs.readFileSync(path.join(__dirname, '..', 'scripts', 'vais.js'), 'utf8');
  assert.match(src, /BOOLEAN_FLAGS = new Set\(\['--no-check'/);
});
