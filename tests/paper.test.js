'use strict';

const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');
const paper = require('../lib/paper');
const { findChrome } = require('../lib/screen-capture');

const TEMPLATE = path.join(__dirname, '..', 'skills', 'paper', 'template', 'paper.html');
const sample = () => paper.extractData(fs.readFileSync(TEMPLATE, 'utf8'));
const para = (data, id) => data.sections.flatMap(s => s.paras).find(p => p.id === id);

test('양식의 견본 데이터는 검사를 오류·경고 없이 통과한다', () => {
  const result = paper.validate(sample());
  assert.deepEqual(result.errors, []);
  assert.deepEqual(result.warnings, []);
  assert.ok(result.stats.marks > 0);
});

test('형광펜 구절이 원문에 글자 그대로 없으면 잡는다', () => {
  const data = sample();
  para(data, 'p1').marks[0].quote = 'accuracy drops sharply';
  assert.ok(paper.validate(data).errors.some(e => e.includes('글자 그대로 없습니다')));
});

test('원문 어디에도 없는 숫자를 잡는다 (해설·형광펜·요약)', () => {
  const data = sample();
  para(data, 'p2').note = '정확도가 93.7% 까지 오른다.';
  para(data, 'p1').marks[1].note = '조각은 1024토큰이다.';
  data.summary.problem.text = '정확도가 12.5% 떨어진다.';
  const errors = paper.validate(data).errors.join('\n');
  assert.match(errors, /문단 p2 해설: 숫자 93\.7/);
  assert.match(errors, /형광펜 2: 숫자 1024/);
  assert.match(errors, /요약 문제: 숫자 12\.5/);
});

test('천 단위 쉼표는 같은 숫자로 보고, 인용 목록 쉼표는 나눈다', () => {
  assert.deepEqual(paper.numbersIn('128,000 tokens'), ['128000']);
  assert.deepEqual(paper.numbersIn('[3,4]'), ['3', '4']);
  const data = sample();
  para(data, 'p2').note = '128000토큰을 받는다.';
  assert.deepEqual(paper.validate(data).errors, []);
});

test('요약 근거가 빠지거나 없는 문단을 가리키면 잡는다', () => {
  const data = sample();
  data.summary.background.refs = [];
  data.summary.method.refs = ['p99'];
  data.summary.contributions = data.summary.contributions.slice(0, 1);
  const errors = paper.validate(data).errors.join('\n');
  assert.match(errors, /요약 배경: refs/);
  assert.match(errors, /근거 문단 p99/);
  assert.match(errors, /요약 기여: 1개/);
});

test('절 제목의 번호와 연도는 지어낸 숫자로 보지 않는다', () => {
  const data = sample();
  para(data, 'p7').note = '3절 결과다. 2026년 논문이다.';
  assert.deepEqual(paper.validate(data).errors, []);
});

test('화면에 칠해지지 않는 형광펜(수식)을 잡는다', () => {
  const data = sample();
  para(data, 'p6').marks = [{ quote: 'cos', type: 'term', note: '코사인' }];
  assert.ok(paper.validate(data).errors.some(e => e.includes('칠해지지 않습니다')));
});

test('해설 없는 문단, 모르는 종류, 겹치는 형광펜, id 중복을 잡는다', () => {
  const data = sample();
  para(data, 'p3').note = '';
  para(data, 'p4').marks[0].type = 'claim';
  para(data, 'p5').marks.push({ quote: '512 tokens', type: 'term', note: '조각 크기' });
  para(data, 'p7').id = 'p6';
  const errors = paper.validate(data).errors.join('\n');
  assert.match(errors, /문단 p3: note/);
  assert.match(errors, /type "claim"/);
  assert.match(errors, /겹칩니다/);
  assert.match(errors, /문단 id 중복: p6/);
});

test('번역처럼 긴 해설은 경고한다', () => {
  const data = sample();
  const p = para(data, 'p1');
  p.note = '대형 언어 모델은 답이 긴 문서 속에 묻혀 있는 질문에서 자주 실패한다. 입력이 일정 길이를 넘으면 벤치마크 정확도가 크게 떨어진다. 우리는 문서를 조각으로 나누고 관련도로 순위를 매긴 뒤 답하는 두 단계 방법을 제안한다. 세 벤치마크에서 이 방법은 읽는 토큰을 줄이면서 정확도를 평균적으로 높인다.';
  assert.ok(paper.validate(data).warnings.some(w => w.includes('p1') && (w.includes('번역') || w.includes('자'))));
});

test('PDF 대조용 정규화: 합자·줄 끝 하이픈·공백·기호 차이를 지운다', () => {
  assert.equal(paper.normalize('the eﬃcient trans-\nformer, (2023)'), paper.normalize('the efficient transformer 2023'));
});

test('검사 결과는 --pdf 없이도 대조 미확인을 알린다', () => {
  const result = paper.check(TEMPLATE);
  assert.equal(result.ok, true);
  assert.equal(result.pdf.ran, false);
});

test('Chrome 으로 인쇄한 견본 PDF 와 원문 문단이 일치한다', { skip: !findChrome() || !paper.hasPdftotext() }, () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'vais-paper-'));
  const pdf = path.join(dir, 'sample.pdf');
  const profile = path.join(dir, 'profile');
  spawnSync(findChrome(), ['--headless=new', '--disable-gpu', `--user-data-dir=${profile}`, '--no-pdf-header-footer', '--virtual-time-budget=2000', `--print-to-pdf=${pdf}`, `file://${TEMPLATE}`], { timeout: 60000 });
  assert.ok(fs.existsSync(pdf), 'PDF 가 만들어져야 한다');
  const data = sample();
  const ok = paper.compareWithPdf(data, pdf);
  assert.equal(ok.ran, true);
  assert.deepEqual(ok.mismatches, []);
  // 몇 글자 바꾼 문단은 부분 일치(⚠), 다른 문장으로 바꾼 문단은 불일치(❌)
  para(data, 'p2').text = para(data, 'p2').text.replace('legal review', 'legal reviews');
  para(data, 'p3').text = 'Our own sentence that does not appear in the paper at all, written from memory instead of copied.';
  const result = paper.compareWithPdf(data, pdf);
  assert.deepEqual(result.partial, ['p2']);
  assert.deepEqual(result.mismatches, ['p3']);
  fs.rmSync(dir, { recursive: true, force: true });
});

test('문단 대조는 쪽 넘김으로 끼어든 머리글이 있어도 부분 일치로 본다', () => {
  const text = 'However, a larger window does not mean the model uses it well. Prior work reports that models attend mostly to the beginning and end of the input.';
  const pdfLike = 'However, a larger window does not mean the model uses it well. Prior work reports\n\nPreprint 7\n\nthat models attend mostly to the beginning and end of the input.';
  assert.equal(paper.matchText(text, paper.normalize(pdfLike)), 'partial');
  assert.equal(paper.matchText(text, paper.normalize(text)), 'ok');
  assert.equal(paper.matchText('A completely different sentence written from memory about long inputs.', paper.normalize(pdfLike)), 'mismatch');
});
