#!/usr/bin/env node
'use strict';

// VAIS 도구 모음. 상태를 바꾸는 단계 기계는 없다. 모델이 필요할 때 부르는 도구들이다.
//   team                         전문가 명단
//   route "<질문>"               질문에 맞는 전문가 후보 (힌트)
//   checkpoint save "<이름>"     작업 폴더 저장점 / list / restore <id|latest> / diff <id|latest>
//   screenshot <url|파일> --out <폴더>   데스크톱·모바일 PNG (로컬 Chrome)
//   diagram export --file <html> [--svg] [--png]
//   flow check <html>  · flow embed <html>   논의용 사용자 플로우 검사 · 화면 넣은 공유용 파일
//   secret-scan                  저장소 전체 비밀값 검사
//   doctor                       환경·플러그인 건강검진

const path = require('path');
const { loadTeam, route, PLUGIN_ROOT } = require('../lib/team');
const checkpoint = require('../lib/checkpoint');

function flag(args, name) {
  const index = args.indexOf(name);
  if (index < 0) return null;
  return args[index + 1] && !args[index + 1].startsWith('--') ? args[index + 1] : true;
}

function positional(args) {
  const out = [];
  for (let i = 0; i < args.length; i += 1) {
    if (args[i].startsWith('--')) { if (args[i + 1] && !args[i + 1].startsWith('--')) i += 1; continue; }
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

function cmdScreenshot(args) {
  const { capture } = require('../lib/screen-capture');
  const target = positional(args)[0];
  const out = flag(args, '--out');
  if (!target || typeof out !== 'string') throw new Error('screenshot <url|파일> --out <폴더>');
  const result = capture(target, path.resolve(out));
  print({ renderer: result.renderer, url: result.url, files: result.files });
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
  diagram: cmdDiagram,
  flow: cmdFlow,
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
  try {
    command(args);
  } catch (error) {
    process.stderr.write(`❌ ${error.message}\n`);
    process.exitCode = 1;
  }
}

module.exports = { main, COMMANDS };

if (require.main === module) main();
