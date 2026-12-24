#!/usr/bin/env node
'use strict';

// VAIS 도구 모음. 상태를 바꾸는 단계 기계는 없다. 모델이 필요할 때 부르는 도구들이다.
//   team                         전문가 명단
//   outputs                      결과물마다 이끄는 전문가·스킬·검토 전문가
//   style list [대상] · style apply <파일> --style <id>   쓸 수 있는 스타일 · 파일의 모습 바꾸기
//   route "<질문>"               질문에 맞는 전문가 후보 (힌트)
//   checkpoint save "<이름>"     작업 폴더 저장점 / list / restore <id|latest> / diff <id|latest>
//   screenshot <url|파일> --out <폴더>   데스크톱·모바일 PNG (로컬 Chrome) + 수치 검사 (--no-check 로 끔)
//   deck-shots <덱.html> --out <폴더>   덱(deck-stage)을 쪽마다 PNG 로
//   work show | save | done      진행 중인 만들기 작업 메모 (<git dir>/vais/work.md, save 는 표준 입력)
//   diagram export --file <html> [--svg] [--png]
//   flow check <html>  · flow embed <html>   논의용 사용자 플로우 검사 · 화면 넣은 공유용 파일
//   paper text <pdf> [--out <txt>] · paper check <html> [--pdf <pdf>]   논문 글자 뽑기 · 읽기 노트 검사
//   secret-scan                  저장소 전체 비밀값 검사
//   doctor                       환경·플러그인 건강검진

const fs = require('fs');
const path = require('path');
const { loadTeam, route, PLUGIN_ROOT } = require('../lib/team');
const checkpoint = require('../lib/checkpoint');

// 값을 받지 않는 플래그. 바로 뒤 인자를 값으로 가져가지 않는다.
const BOOLEAN_FLAGS = new Set(['--no-check', '--svg', '--png']);

function flag(args, name) {
  const index = args.indexOf(name);
  if (index < 0) return null;
  if (BOOLEAN_FLAGS.has(name)) return true;
  return args[index + 1] && !args[index + 1].startsWith('--') ? args[index + 1] : true;
}

function positional(args) {
  const out = [];
  for (let i = 0; i < args.length; i += 1) {
    if (args[i].startsWith('--')) { if (!BOOLEAN_FLAGS.has(args[i]) && args[i + 1] && !args[i + 1].startsWith('--')) i += 1; continue; }
    out.push(args[i]);
  }
  return out;
}

function print(value) {
  process.stdout.write(typeof value === 'string' ? `${value}\n` : `${JSON.stringify(value, null, 2)}\n`);
}

function cmdTeam() {
  const team = loadTeam();
  const lines = team.members.map(m => `${m.emoji} ${m.title.padEnd(10)} (${m.id}) — ${m.oneLine}`);
  print(lines.join('\n'));
}

function cmdOutputs() {
  const team = loadTeam();
  const name = id => { const m = team.members.find(member => member.id === id); return `${m.emoji} ${m.title} (${id})`; };
  print(team.outputs.map(o => `${o.make} — 주 전문가 ${name(o.lead)} · 스킬 ${o.skill} · 검토 ${name(o.reviewer)}${o.note ? ` · ${o.note}` : ''}`).join('\n'));
}

function cmdStyle(args) {
  const { TARGETS, loadStyles, applyStyle } = require('../lib/styles');
  const [action, name] = positional(args);
  if (action === 'list') {
    if (name && !TARGETS[name]) throw new Error(`대상은 ${Object.keys(TARGETS).join(' | ')}`);
    const lines = [];
    for (const [target, { title }] of Object.entries(TARGETS)) {
      if (name && name !== target) continue;
      lines.push(`${title} (${target})`);
      for (const style of loadStyles().filter(s => s.css[target])) lines.push(`  ${style.id} · ${style.label}${style.defaults.includes(target) ? ' (기본)' : ''} — ${style.when}`);
    }
    print(lines.join('\n'));
    return;
  }
  const id = flag(args, '--style');
  if (action !== 'apply' || !name || typeof id !== 'string') throw new Error('style list [대상] | style apply <파일> --style <id>');
  fs.writeFileSync(name, applyStyle(fs.readFileSync(name, 'utf8'), id));
  print(`✓ ${name} — ${id} 스타일로 바꿨습니다 (내용은 그대로)`);
}

function cmdRoute(args) {
  const question = positional(args).join(' ');
  if (!question) throw new Error('질문을 주세요: route "<질문>"');
  print(route(question, { max: Number(flag(args, '--max')) || 3 }));
}

function cmdCheckpoint(args) {
  const [action, ...rest] = positional(args);
  const cwd = process.cwd();
  if (action === 'save') {
    const result = checkpoint.save(cwd, rest.join(' '));
    print(`✓ 체크포인트 ${result.id} 저장 (${result.label})${result.changedFromHead == null ? '' : ` · 마지막 커밋 대비 ${result.changedFromHead}개 파일 다름`}`);
    return;
  }
  if (action === 'list') {
    const entries = checkpoint.list(cwd);
    print(entries.length ? entries.map(e => `${e.id}  ${e.label}`).join('\n') : '저장된 체크포인트가 없습니다.');
    return;
  }
  if (action === 'restore') {
    const result = checkpoint.restore(cwd, rest[0] || 'latest');
    print([
      `✓ ${result.restored.id} (${result.restored.label}) 상태로 되돌렸습니다.`,
      `  되돌리기 전 상태는 ${result.backup} 로 저장했습니다. 다시 돌아가려면: checkpoint restore ${result.backup}`,
      result.removed.length ? `  체크포인트 뒤에 생긴 파일 ${result.removed.length}개를 지웠습니다: ${result.removed.slice(0, 10).join(', ')}${result.removed.length > 10 ? ' …' : ''}` : '',
    ].filter(Boolean).join('\n'));
    return;
  }
  if (action === 'diff') {
    const result = checkpoint.diffStat(cwd, rest[0] || 'latest');
    print(`${result.target.id} (${result.target.label}) 이후 바뀐 것:\n${result.stat || '(변경 없음)'}`);
    return;
  }
  throw new Error('checkpoint save "<이름>" | list | restore <id|latest> | diff <id|latest>');
}

async function cmdScreenshot(args) {
  const { capture, rendererFor, SIZES } = require('../lib/screen-capture');
  const target = positional(args)[0];
  const out = flag(args, '--out');
  if (!target || typeof out !== 'string') throw new Error('screenshot <url|파일> --out <폴더> [--no-check]');
  const result = capture(target, path.resolve(out));
  print({ renderer: result.renderer, url: result.url, files: result.files });
  if (flag(args, '--no-check')) return;
  // 수치 검사: 고정 요소가 화면에 제대로 붙었는가, 가로 넘침. 실패해도 캡처 결과는 그대로 둔다.
  const { measure, describe } = require('../lib/screen-check');
  const { chrome } = rendererFor();
  const lines = ['수치 검사:'];
  for (const [name, size] of Object.entries(SIZES)) {
    const label = name === 'desktop' ? '데스크톱' : '모바일';
    try {
      lines.push(...describe(label, await measure(chrome, result.url, size)));
    } catch (error) {
      lines.push(`⚠ ${label}: 수치 검사 미실행 — ${error.message}`);
    }
  }
  print(lines.join('\n'));
  if (lines.some(line => line.startsWith('❌'))) process.exitCode = 1;
}

function cmdDeckShots(args) {
  const { deckShots } = require('../lib/deck-shots');
  const file = positional(args)[0];
  const out = flag(args, '--out');
  if (!file || typeof out !== 'string') throw new Error('deck-shots <덱.html> --out <폴더>');
  const result = deckShots(file, out);
  print(`✓ ${result.files.length}쪽 캡처 (${result.size.join('×')}) → ${path.relative(process.cwd(), path.resolve(out)) || '.'}\n${result.files.map(f => `  ${path.basename(f.file)}  ${f.label}`).join('\n')}`);
}

function cmdWork(args) {
  const work = require('../lib/work');
  const action = positional(args)[0] || 'show';
  const cwd = process.cwd();
  if (action === 'save') {
    print(`✓ 작업 메모 저장 (${work.save(cwd, fs.readFileSync(0, 'utf8'))})`);
    return;
  }
  if (action === 'done') {
    print(work.clear(cwd) ? '✓ 작업 메모를 지웠습니다 (작업 끝)' : '작업 메모가 없습니다');
    return;
  }
  if (action === 'show') {
    const memo = work.read(cwd);
    print(memo ? memo.text.trimEnd() : '진행 중인 작업 메모가 없습니다');
    return;
  }
  throw new Error('work show | work save (내용은 표준 입력) | work done');
}

function cmdDiagram(args) {
  const { exportDiagram } = require('../lib/diagram-export');
  if (positional(args)[0] !== 'export') throw new Error('diagram export --file <html> [--svg] [--png]');
  const file = flag(args, '--file');
  if (typeof file !== 'string') throw new Error('--file <html> 이 필요합니다');
  print(exportDiagram(process.cwd(), file, { svg: Boolean(flag(args, '--svg')), png: Boolean(flag(args, '--png')) }));
}

function cmdFlow(args) {
  const flow = require('../lib/flow');
  const [action, file] = positional(args);
  if (!file || !['check', 'embed'].includes(action)) throw new Error('flow check <html> | flow embed <html>');
  if (action === 'embed') {
    const result = flow.embed(file);
    print(`✓ 공유용 파일 ${path.relative(process.cwd(), result.file)} (화면 ${result.embedded}장, ${Math.round(result.bytes / 1024)}KB)${result.missing.length ? `\n⚠ 못 넣은 화면: ${result.missing.join(', ')}` : ''}`);
    return;
  }
  const result = flow.check(file);
  const lines = [];
  result.errors.forEach(e => lines.push(`❌ ${e}`));
  result.warnings.forEach(w => lines.push(`⚠ ${w}`));
  if (result.layout.ran) result.layout.issues.forEach(x => lines.push(`❌ 배치: ${({ 'node-overlap': '상자 겹침', 'edge-through-note': '선이 메모를 지나감' })[x.type] || '선이 상자를 지나감'} — ${x.edge || x.node} / ${x.other || x.node}`));
  else lines.push(`⚠ ${result.layout.reason}`);
  lines.push(result.ok ? '✓ 플로우 검사 통과' : '❌ 고칠 것이 있습니다 (배치 문제는 col·row 를 옮기거나 note 를 noteAbove 로)');
  print(lines.join('\n'));
  if (!result.ok) process.exitCode = 1;
}

function cmdPaper(args) {
  const paper = require('../lib/paper');
  const [action, file] = positional(args);
  if (!file || !['check', 'text'].includes(action)) throw new Error('paper text <pdf> [--out <txt>] | paper check <html> [--pdf <pdf>]');
  if (action === 'text') {
    const text = paper.pdfText(file);
    const out = flag(args, '--out');
    if (typeof out === 'string') {
      fs.writeFileSync(out, text);
      print(`✓ ${out} (${text.length.toLocaleString()}자) — 이 글자에서 문단을 그대로 옮긴다`);
    } else print(text);
    return;
  }
  const pdf = flag(args, '--pdf');
  const result = paper.check(file, { pdf: typeof pdf === 'string' ? pdf : undefined });
  const s = result.stats;
  const lines = [];
  result.errors.forEach(e => lines.push(`❌ ${e}`));
  result.warnings.forEach(w => lines.push(`⚠ ${w}`));
  if (result.pdf.ran) {
    if (result.pdf.mismatches.length) lines.push(`❌ 원문 대조: PDF 와 다른 문단 ${result.pdf.mismatches.join(', ')} — PDF 글자 그대로 옮긴다`);
    if (result.pdf.partial.length) lines.push(`⚠ 원문 대조: 부분 일치 ${result.pdf.partial.join(', ')} — 쪽 넘김·각주 자리면 그대로, 옮기다 바꾼 곳이면 고친다`);
    if (!result.pdf.mismatches.length) lines.push(`✓ 원문 대조: 문단 ${result.pdf.compared}개 중 다른 문단 없음`);
  } else lines.push(`⚠ ${result.pdf.reason}`);
  if (s && s.paras) lines.push(`· 절 ${s.sections} · 문단 ${s.paras} · 형광펜 ${s.marks} (문제 ${s.byType.problem} · 방법 ${s.byType.method} · 결과 ${s.byType.result} · 한계 ${s.byType.limit} · 용어 ${s.byType.term})`);
  lines.push(result.ok ? '✓ 논문 노트 검사 통과' : '❌ 고칠 것이 있습니다');
  print(lines.join('\n'));
  if (!result.ok) process.exitCode = 1;
}

function cmdSecretScan() {
  process.exitCode = require('../lib/secrets').main(process.cwd());
}

function cmdDoctor() {
  const { runDoctor } = require('../lib/doctor');
  const report = runDoctor({ cwd: process.cwd() });
  print(report.lines.join('\n'));
  if (report.failed) process.exitCode = 1;
}

const COMMANDS = {
  team: cmdTeam,
  route: cmdRoute,
  checkpoint: cmdCheckpoint,
  screenshot: cmdScreenshot,
  'deck-shots': cmdDeckShots,
  work: cmdWork,
  outputs: cmdOutputs,
  style: cmdStyle,
  diagram: cmdDiagram,
  flow: cmdFlow,
  paper: cmdPaper,
  'secret-scan': cmdSecretScan,
  doctor: cmdDoctor,
};

function main(argv = process.argv.slice(2)) {
  const [name, ...args] = argv;
  const command = COMMANDS[name];
  if (!command) {
    print(`사용법: node ${path.relative(process.cwd(), __filename) || 'scripts/vais.js'} <${Object.keys(COMMANDS).join('|')}>`);
    process.exitCode = name ? 1 : 0;
    return;
  }
  const fail = error => {
    process.stderr.write(`❌ ${error.message}\n`);
    process.exitCode = 1;
  };
  try {
    const pending = command(args);
    if (pending && typeof pending.then === 'function') return pending.catch(fail);
  } catch (error) {
    fail(error);
  }
  return undefined;
}

module.exports = { main, COMMANDS };

if (require.main === module) main();
