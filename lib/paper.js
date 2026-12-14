'use strict';

// 논문 읽기 노트(skills/paper) 도구: 데이터 검사 · PDF 글자 뽑기 · 원문 대조.
// 엔진과 데이터 형식은 skills/paper/template/paper.html 과 skills/paper/SKILL.md.

const fs = require('fs');
const { spawnSync } = require('child_process');

const DATA_RE = /(<script type="application\/json" id="paper-data">)([\s\S]*?)(<\/script>)/;
const MARK_TYPES = ['problem', 'method', 'result', 'limit', 'term'];
const PARA_KINDS = ['text', 'equation', 'figure', 'table'];
const SUMMARY_KEYS = { background: '배경', problem: '문제', method: '방법' };
const LIMITS = {
  noteChars: 220, // 문단 해설 — 이보다 길면 번역에 가깝다
  noteRatio: 0.45, // 해설 글자 수 / 원문(영어) 글자 수 — 한국어 번역은 대개 0.35~0.5 라 이보다 크면 번역에 가깝다
  markNoteChars: 260,
  marksPerPara: 3,
  summaryChars: 260,
  oneLineChars: 90,
  contributions: [2, 5],
};

function readHtml(file) {
  if (!fs.existsSync(file)) throw new Error(`파일이 없습니다: ${file}`);
  return fs.readFileSync(file, 'utf8');
}

function extractData(html) {
  const match = DATA_RE.exec(html);
  if (!match) throw new Error('paper-data 블록(<script type="application/json" id="paper-data">)이 없습니다');
  try {
    return JSON.parse(match[2]);
  } catch (error) {
    throw new Error(`paper-data JSON 을 읽지 못했습니다: ${error.message}`);
  }
}

const list = value => (Array.isArray(value) ? value : []);
const chars = text => [...String(text || '')].length;
const blank = text => !String(text || '').trim();
// 문장 수: 영어는 마침표 뒤 대문자, 한국어는 문장 끝 부호로 센다 (et al. · e.g. 는 빼고)
const sentencesEn = text => (String(text || '').replace(/\b(?:et al|e\.g|i\.e|Fig|Eq|Sec|vs)\./g, '').match(/[.!?](?=\s+[A-Z(\[]|\s*$)/g) || []).length;
const sentencesKo = text => (String(text || '').match(/[.!?](?=\s|$)/g) || []).length;
// 숫자 비교용: 1,024 → 1024, 소수점 유지
const numbersIn = text => (String(text || '').match(/\d+(?:,\d{3})*(?:\.\d+)?/g) || []).map(n => n.replace(/,/g, ''));
// PDF 대조용: 합자·하이픈 줄바꿈·기호 차이를 지우고 글자와 숫자만 남긴다
const normalize = text => String(text || '')
  .replace(/ﬀ/g, 'ff').replace(/ﬁ/g, 'fi').replace(/ﬂ/g, 'fl').replace(/ﬃ/g, 'ffi').replace(/ﬄ/g, 'ffl')
  .replace(/-\s*\n\s*/g, '')
  .toLowerCase()
  .replace(/[^a-z0-9]/g, '');

function validate(data) {
  const errors = [];
  const warnings = [];
  const paras = new Map();
  const where = id => `문단 ${id}`;

  if (!data || typeof data !== 'object') return { errors: ['데이터가 객체가 아닙니다'], warnings, stats: {} };
  const meta = data.meta || {};
  if (blank(meta.title)) errors.push('meta.title(논문 제목)이 없습니다');
  if (!list(meta.authors).length) warnings.push('meta.authors(저자)가 비어 있습니다');
  if (blank(data.oneLine)) errors.push('oneLine(한 문장 요약)이 없습니다');
  else if (chars(data.oneLine) > LIMITS.oneLineChars) warnings.push(`oneLine 이 ${chars(data.oneLine)}자 — ${LIMITS.oneLineChars}자 이내로`);

  // 문단부터 모은다 (요약 근거가 문단을 가리키므로)
  const sections = list(data.sections);
  if (!sections.length) errors.push('sections 가 비어 있습니다');
  const sectionIds = new Set();
  let allText = ` ${meta.title || ''} ${meta.venue || ''} ${meta.year || ''}`;
  for (const [si, section] of sections.entries()) {
    const label = section.title || `sections[${si}]`;
    if (blank(section.id)) errors.push(`${label}: id 가 없습니다`);
    else if (sectionIds.has(section.id)) errors.push(`절 id 중복: ${section.id}`);
    sectionIds.add(section.id);
    if (blank(section.title)) errors.push(`sections[${si}]: title(원문 절 제목)이 없습니다`);
    allText += ` ${section.title || ''}`;
    if (!list(section.paras).length) warnings.push(`${label}: 문단이 없습니다`);
    for (const para of list(section.paras)) {
      if (blank(para.id)) { errors.push(`${label}: id 없는 문단이 있습니다`); continue; }
      if (paras.has(para.id)) errors.push(`문단 id 중복: ${para.id}`);
      paras.set(para.id, para);
      allText += ` ${para.text || ''} ${para.caption || ''}`;
    }
  }

  for (const id of paras.keys()) if (sectionIds.has(id)) errors.push(`문단 id ${id} 가 절 id 와 같습니다`);

  const stats = { sections: sections.length, paras: paras.size, marks: 0, byType: Object.fromEntries(MARK_TYPES.map(t => [t, 0])) };
  const numberCheck = (text, own, label) => {
    const ownNums = new Set(numbersIn(own));
    const allNums = new Set(numbersIn(allText));
    for (const n of numbersIn(text)) {
      if (ownNums.has(n)) continue;
      if (!allNums.has(n)) errors.push(`${label}: 숫자 ${n} 이 원문 어디에도 없습니다 (지어낸 숫자인지 확인)`);
      else warnings.push(`${label}: 숫자 ${n} 이 근거 문단에는 없고 다른 문단에 있습니다`);
    }
  };

  for (const para of paras.values()) {
    const kind = para.kind || 'text';
    if (!PARA_KINDS.includes(kind)) errors.push(`${where(para.id)}: kind "${kind}" 는 모르는 종류입니다 (${PARA_KINDS.join('·')})`);
    if (blank(para.text) && blank(para.caption)) errors.push(`${where(para.id)}: text(원문)가 없습니다`);
    if (blank(para.note)) errors.push(`${where(para.id)}: note(해설)가 없습니다`);
    else {
      const source = `${para.text || ''} ${para.caption || ''}`;
      if (chars(para.note) > LIMITS.noteChars) warnings.push(`${where(para.id)}: 해설이 ${chars(para.note)}자 — ${LIMITS.noteChars}자 이내로 (번역이 아니라 해설)`);
      if (kind === 'text' && chars(source) > 200) {
        const ratio = chars(para.note) / chars(source);
        const [ko, en] = [sentencesKo(para.note), sentencesEn(source)];
        if (ratio > LIMITS.noteRatio) warnings.push(`${where(para.id)}: 해설이 원문 길이의 ${Math.round(ratio * 100)}% — 번역처럼 보입니다`);
        else if (en >= 3 && ko >= en) warnings.push(`${where(para.id)}: 해설 ${ko}문장 / 원문 ${en}문장 — 문장마다 옮긴 번역처럼 보입니다`);
      }
      numberCheck(para.note, source, `${where(para.id)} 해설`);
    }
    const marks = list(para.marks);
    const markable = kind === 'text' || ((kind === 'figure' || kind === 'table') && !blank(para.caption) && !blank(para.text));
    if (marks.length && !markable) errors.push(`${where(para.id)}: 이 문단에는 형광펜이 화면에 칠해지지 않습니다 (수식, 또는 caption 없는 그림·표) — marks 를 빼고 해설에 쓴다`);
    if (marks.length > LIMITS.marksPerPara) warnings.push(`${where(para.id)}: 형광펜 ${marks.length}개 — ${LIMITS.marksPerPara}개 이내로`);
    const spans = [];
    for (const [mi, mark] of marks.entries()) {
      const label = `${where(para.id)} 형광펜 ${mi + 1}`;
      stats.marks += 1;
      if (!MARK_TYPES.includes(mark.type)) errors.push(`${label}: type "${mark.type}" 는 모르는 종류입니다 (${MARK_TYPES.join('·')})`);
      else stats.byType[mark.type] += 1;
      if (blank(mark.note)) errors.push(`${label}: note(설명)가 없습니다`);
      else {
        if (chars(mark.note) > LIMITS.markNoteChars) warnings.push(`${label}: 설명이 ${chars(mark.note)}자 — ${LIMITS.markNoteChars}자 이내로`);
        numberCheck(mark.note, para.text, label);
      }
      if (blank(mark.quote)) { errors.push(`${label}: quote(표시할 원문 구절)가 없습니다`); continue; }
      const at = String(para.text || '').indexOf(mark.quote);
      if (at < 0) { errors.push(`${label}: quote "${mark.quote.slice(0, 40)}" 가 원문에 글자 그대로 없습니다`); continue; }
      const end = at + mark.quote.length;
      if (spans.some(([a, b]) => at < b && end > a)) errors.push(`${label}: 다른 형광펜과 겹칩니다`);
      spans.push([at, end]);
    }
  }

  // 요약 4칸
  const summary = data.summary || {};
  const refCheck = (item, label) => {
    if (!item || blank(item.text)) { errors.push(`${label}: text 가 없습니다`); return; }
    if (chars(item.text) > LIMITS.summaryChars) warnings.push(`${label}: ${chars(item.text)}자 — ${LIMITS.summaryChars}자 이내로`);
    const refs = list(item.refs);
    if (!refs.length) errors.push(`${label}: refs(근거 문단)가 없습니다`);
    const own = refs.map(id => (paras.get(id) || {}).text || '').join(' ');
    for (const id of refs) if (!paras.has(id)) errors.push(`${label}: 근거 문단 ${id} 가 없습니다`);
    numberCheck(item.text, own, label);
  };
  for (const [key, name] of Object.entries(SUMMARY_KEYS)) refCheck(summary[key], `요약 ${name}`);
  const contributions = list(summary.contributions);
  const [minC, maxC] = LIMITS.contributions;
  if (contributions.length < minC || contributions.length > maxC) errors.push(`요약 기여: ${contributions.length}개 — ${minC}~${maxC}개`);
  contributions.forEach((item, i) => refCheck(item, `요약 기여 ${i + 1}`));

  for (const [ti, term] of list(data.terms).entries()) {
    if (blank(term.term) || blank(term.note)) errors.push(`용어 ${ti + 1}: term 과 note 가 모두 있어야 합니다`);
  }
  if (!stats.byType.problem) warnings.push('문제(problem) 형광펜이 하나도 없습니다');
  if (!stats.byType.method) warnings.push('방법(method) 형광펜이 하나도 없습니다');
  return { errors, warnings, stats };
}

function hasPdftotext() {
  const result = spawnSync('pdftotext', ['-v'], { encoding: 'utf8' });
  return !result.error;
}

function pdfText(pdf) {
  if (!fs.existsSync(pdf)) throw new Error(`PDF 가 없습니다: ${pdf}`);
  if (!hasPdftotext()) throw new Error('pdftotext 가 없습니다 (poppler-utils). PDF 는 Read 로 쪽마다 읽어 옮기세요');
  const result = spawnSync('pdftotext', ['-enc', 'UTF-8', pdf, '-'], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  if (result.status !== 0) throw new Error(`pdftotext 실패: ${String(result.stderr).trim()}`);
  return result.stdout;
}

// 원문 문단이 PDF 글자와 같은지 본다. 수식·그림·표는 PDF 에서 글자가 흩어지므로 대조하지 않는다.
// 문단을 30자 조각으로 나눠 조각마다 찾는다: 쪽 넘김(머리글·쪽 번호 끼어듦)·각주 번호를 뺀 자리는 조각 한두 개만 어긋나므로
// 다 맞으면 일치, 어긋난 조각이 하나뿐이거나 80% 이상 맞으면 부분 일치(⚠, 어긋난 곳을 사람이 본다), 그 아래면 다른 문단(❌).
const CHUNK = 30;
const PARTIAL = 0.8;
function chunks(normalized) {
  const out = [];
  for (let i = 0; i < normalized.length; i += CHUNK) {
    const piece = normalized.slice(i, i + CHUNK);
    if (piece.length >= 10 || !out.length) out.push(piece);
  }
  return out;
}

// source 는 normalize 를 거친 PDF 글자
function matchText(text, source) {
  const normalized = normalize(text);
  if (source.includes(normalized)) return 'ok';
  const pieces = chunks(normalized);
  const found = pieces.filter(piece => source.includes(piece)).length;
  // 쪽 넘김 한 번은 조각 하나를 깨뜨린다: 짧은 문단도 그것만으로 불일치가 되지 않게
  return found >= pieces.length - 1 || found / pieces.length >= PARTIAL ? 'partial' : 'mismatch';
}

function compareWithPdf(data, pdf) {
  if (!hasPdftotext()) return { ran: false, reason: '원문 대조 미확인 — pdftotext 가 없습니다', mismatches: [], partial: [] };
  const source = normalize(pdfText(pdf));
  const mismatches = [];
  const partial = [];
  let compared = 0;
  for (const section of list(data.sections)) {
    for (const para of list(section.paras)) {
      if ((para.kind || 'text') !== 'text' || blank(para.text)) continue;
      compared += 1;
      const verdict = matchText(para.text, source);
      if (verdict === 'partial') partial.push(para.id);
      if (verdict === 'mismatch') mismatches.push(para.id);
    }
  }
  return { ran: true, compared, mismatches, partial };
}

function check(file, options = {}) {
  const data = extractData(readHtml(file));
  const report = validate(data);
  const pdf = options.pdf ? compareWithPdf(data, options.pdf) : { ran: false, reason: '원문 대조 미확인 — --pdf 를 주지 않았습니다', mismatches: [], partial: [] };
  return { ...report, pdf, ok: report.errors.length === 0 && pdf.mismatches.length === 0 };
}

module.exports = { sentencesEn, sentencesKo, extractData, validate, check, pdfText, compareWithPdf, matchText, hasPdftotext, normalize, numbersIn, DATA_RE, MARK_TYPES, LIMITS };
