'use strict';

// 건강검진: 환경(이 컴퓨터) + 플러그인 구조(명단·전문가·지식·훅·버전). ❌ 가 하나라도 있으면 실패.

const fs = require('fs');
const path = require('path');
const { execFileSync, spawnSync } = require('child_process');
const { PLUGIN_ROOT, loadTeam } = require('./team');
const { findChrome, INSTALL_HINT } = require('./screen-capture');
const { evaluateCommand, evaluateWrite } = require('./guard');
const { guardEnabled } = require('./config');

const ok = text => ({ level: 'ok', text });
const warn = text => ({ level: 'warn', text });
const fail = text => ({ level: 'fail', text });

function readJson(file) {
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}

function frontmatter(text) {
  const match = /^---\n([\s\S]*?)\n---/.exec(text);
  if (!match) return null;
  const fields = {};
  for (const line of match[1].split('\n')) {
    const pair = /^([a-zA-Z-]+):\s*(.*)$/.exec(line);
    if (pair) fields[pair[1]] = pair[2].trim();
  }
  return fields;
}

function checkTeam(root = PLUGIN_ROOT) {
  const results = [];
  let team;
  try { team = loadTeam(root); } catch (error) { return [fail(`team.json 을 읽지 못함: ${error.message}`)]; }
  const ids = team.members.map(member => member.id);
  if (new Set(ids).size !== ids.length) results.push(fail('team.json 에 겹치는 id 가 있음'));
  if (!ids.includes(team.moderator)) results.push(fail(`사회자 ${team.moderator} 가 명단에 없음`));
  const problems = [];
  for (const member of team.members) {
    const agentFile = path.join(root, 'agents', `${member.id}.md`);
    if (!fs.existsSync(agentFile)) { problems.push(`${member.id}: agents/${member.id}.md 없음`); continue; }
    const text = fs.readFileSync(agentFile, 'utf8');
    const meta = frontmatter(text);
    if (!meta || meta.name !== member.id) problems.push(`${member.id}: frontmatter name 불일치`);
    if (!meta?.description) problems.push(`${member.id}: description 없음`);
    if (!/## 응답 모양/.test(text)) problems.push(`${member.id}: '## 응답 모양' 절 없음`);
    if (member.kind === 'advisor' && /\b(?:Write|Edit)\b/.test(meta?.tools || '')) problems.push(`${member.id}: advisor 인데 Write/Edit 도구가 있음`);
    const knowledgeDir = path.join(root, 'knowledge', member.id);
    const notes = fs.existsSync(knowledgeDir) ? fs.readdirSync(knowledgeDir).filter(name => name.endsWith('.md')) : [];
    if (!notes.length) problems.push(`${member.id}: knowledge/${member.id}/ 에 지식 파일 없음`);
  }
  const strays = fs.existsSync(path.join(root, 'agents'))
    ? fs.readdirSync(path.join(root, 'agents')).filter(name => name.endsWith('.md') && !ids.includes(name.slice(0, -3)))
    : [];
  for (const stray of strays) problems.push(`agents/${stray} 가 team.json 에 없음`);
  if (problems.length) results.push(...problems.map(fail));
  else results.push(ok(`전문가 ${ids.length}명: 명단·역할 파일·지식 폴더 일치`));
  return results;
}

// 결과물 연결표: 이끄는 전문가·스킬·검토 전문가가 실제로 있고, 이끈 사람이 스스로 검토하지 않는다.
function checkOutputs(root = PLUGIN_ROOT) {
  let team;
  try { team = loadTeam(root); } catch (_) { return []; }
  const ids = team.members.map(member => member.id);
  const outputs = team.outputs || [];
  if (!outputs.length) return [fail('team.json 에 outputs(결과물 연결표)가 없음')];
  const problems = [];
  for (const output of outputs) {
    const label = `outputs '${output.make}'`;
    for (const role of ['lead', 'reviewer']) if (!ids.includes(output[role])) problems.push(`${label}: ${role} ${output[role]} 가 명단에 없음`);
    if (output.lead === output.reviewer) problems.push(`${label}: 이끄는 전문가와 검토 전문가가 같음`);
    if (!output.skill || !fs.existsSync(path.join(root, 'skills', output.skill, 'SKILL.md'))) problems.push(`${label}: 스킬 ${output.skill} 없음`);
  }
  return problems.length ? problems.map(fail) : [ok(`결과물 ${outputs.length}종: 전문가·스킬·검토 연결됨`)];
}

// 스타일: 설명·대상·기본값이 맞고, 양식이 품은 값이 기본 스타일과 같다.
function checkStyles(root = PLUGIN_ROOT) {
  const { loadStyles, styleProblems } = require('./styles');
  const problems = styleProblems(root);
  return problems.length ? problems.map(fail) : [ok(`스타일 ${loadStyles(root).map(style => style.id).join('·')}`)];
}

function checkVersions(root = PLUGIN_ROOT) {
  const found = {};
  const read = (label, fn) => { try { found[label] = fn(); } catch (_) { found[label] = null; } };
  read('package.json', () => readJson(path.join(root, 'package.json')).version);
  read('vais.config.json', () => readJson(path.join(root, 'vais.config.json')).version);
  read('plugin.json', () => readJson(path.join(root, '.claude-plugin/plugin.json')).version);
  read('marketplace.metadata', () => readJson(path.join(root, '.claude-plugin/marketplace.json')).metadata.version);
  read('marketplace.plugins[0]', () => readJson(path.join(root, '.claude-plugin/marketplace.json')).plugins[0].version);
  read('CHANGELOG.md', () => /^## \[?v?(\d+\.\d+\.\d+)/m.exec(fs.readFileSync(path.join(root, 'CHANGELOG.md'), 'utf8'))[1]);
  read('README.md 배지', () => /version-v?(\d+\.\d+\.\d+)/.exec(fs.readFileSync(path.join(root, 'README.md'), 'utf8'))[1]);
  const values = new Set(Object.values(found));
  if (values.size === 1 && !values.has(null)) return [ok(`버전 ${found['package.json']} (7곳 일치)`)];
  return [fail(`버전 불일치: ${Object.entries(found).map(([k, v]) => `${k}=${v}`).join(', ')}`)];
}

function checkHooks(root = PLUGIN_ROOT) {
  const file = path.join(root, 'hooks/hooks.json');
  const missing = [];
  const hooks = readJson(file).hooks || {};
  for (const groups of Object.values(hooks)) {
    for (const group of groups) {
      for (const hook of group.hooks || []) {
        for (const match of String(hook.command || '').matchAll(/\$\{CLAUDE_PLUGIN_ROOT\}\/(\S+)/g)) {
          if (!fs.existsSync(path.join(root, match[1]))) missing.push(match[1]);
        }
      }
    }
  }
  return missing.length ? [fail(`훅이 가리키는 파일 없음: ${missing.join(', ')}`)] : [ok(`훅 ${Object.keys(hooks).join('·')} 연결됨`)];
}

function checkSkills(root = PLUGIN_ROOT) {
  const dir = path.join(root, 'skills');
  const missing = fs.readdirSync(dir).filter(name => !fs.existsSync(path.join(dir, name, 'SKILL.md')));
  return missing.length ? [fail(`SKILL.md 없는 스킬 폴더: ${missing.join(', ')}`)] : [ok(`스킬 ${fs.readdirSync(dir).join('·')}`)];
}

function checkGuard(cwd) {
  const results = [];
  const deny = evaluateCommand('rm -rf /').decision === 'deny';
  const secret = evaluateWrite('Write', { file_path: 'a.js', content: 'const k = "AKIA' + 'ABCDEFGHIJKLMNOP";' }).decision === 'deny';
  results.push(deny && secret ? ok('안전망 자체 시험 통과 (위험 명령·비밀값)') : fail('안전망 자체 시험 실패'));
  const enabled = guardEnabled(cwd);
  results.push(enabled.on ? ok('안전망 켜짐') : warn(`안전망 꺼짐 (${enabled.why}) — 위험 명령·비밀값이 막히지 않습니다`));
  return results;
}

function checkEnvironment(cwd) {
  const results = [];
  const major = Number(process.versions.node.split('.')[0]);
  results.push(major >= 18 ? ok(`Node ${process.versions.node}`) : fail(`Node ${process.versions.node} — 18 이상 필요`));
  try {
    execFileSync('git', ['--version'], { stdio: 'ignore' });
    try {
      execFileSync('git', ['rev-parse', '--show-toplevel'], { cwd, stdio: 'ignore' });
      results.push(ok('git 저장소 — 체크포인트·되돌리기 사용 가능'));
    } catch (_) {
      results.push(warn('git 저장소가 아님 — 체크포인트를 쓰려면 `git init`'));
    }
  } catch (_) {
    results.push(fail('git 이 없음 — 체크포인트·저장을 쓸 수 없음'));
  }
  const launcher = spawnSync('/bin/sh', [path.join(PLUGIN_ROOT, 'hooks', 'run-node.sh'), '--version'], { encoding: 'utf8', timeout: 10000 });
  const found = /^v\d+/.test(String(launcher.stdout || '').trim());
  results.push(found
    ? ok(`훅 실행기가 Node ${String(launcher.stdout).trim()} 를 찾음`)
    : fail('훅 실행기가 Node 18 이상을 찾지 못함 — 훅·안전망이 꺼져 있습니다. node 를 PATH 에 넣거나 VAIS_NODE=<node 경로> 를 설정하세요'));
  results.push(findChrome() ? ok('Chrome 있음 — 화면 캡처·PNG 내보내기 가능') : warn(`Chrome 없음 — 화면 캡처 불가. ${INSTALL_HINT}`));
  results.push(require('./paper').hasPdftotext() ? ok('pdftotext 있음 — 논문 노트의 원문 글자 뽑기·대조 가능') : warn('pdftotext 없음 — 논문 노트는 PDF 를 쪽마다 읽어 옮기고 원문 대조는 미확인 (poppler-utils 설치 시 가능)'));
  return results;
}

function checkPlugin(root = PLUGIN_ROOT) {
  return [...checkTeam(root), ...checkOutputs(root), ...checkStyles(root), ...checkSkills(root), ...checkHooks(root), ...checkVersions(root)];
}

const ICON = { ok: '✓', warn: '⚠', fail: '❌' };

function runDoctor({ cwd = process.cwd(), root = PLUGIN_ROOT } = {}) {
  const sections = [
    ['이 컴퓨터', checkEnvironment(cwd)],
    ['안전망', checkGuard(cwd)],
    ['플러그인', checkPlugin(root)],
  ];
  const lines = ['VAIS 건강검진'];
  let failed = false;
  for (const [title, results] of sections) {
    lines.push(`\n[${title}]`);
    for (const result of results) {
      lines.push(`  ${ICON[result.level]} ${result.text}`);
      if (result.level === 'fail') failed = true;
    }
  }
  return { failed, lines };
}

module.exports = { runDoctor, checkPlugin, checkTeam, checkOutputs, checkStyles, checkVersions, checkHooks, checkGuard, checkEnvironment, frontmatter };
