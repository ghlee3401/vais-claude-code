#!/usr/bin/env node
'use strict';

// SessionStart: 팀 소개 한 줄 + 도구 경로 + 되돌릴 저장점 수. 상태 기계·장부는 없다.

const fs = require('fs');
const path = require('path');
const { loadTeam, PLUGIN_ROOT } = require('../lib/team');
const { guardEnabled } = require('../lib/config');

function readInput() {
  try {
    const raw = fs.readFileSync(0, 'utf8').trim();
    return raw ? JSON.parse(raw) : {};
  } catch (_) {
    return {};
  }
}

function checkpointCount(cwd) {
  try {
    return require('../lib/checkpoint').list(cwd).length;
  } catch (_) {
    return null;
  }
}

function briefing(cwd) {
  const team = loadTeam();
  const names = team.members.map(member => `${member.emoji}${member.title}`).join(' ');
  const cli = path.join(PLUGIN_ROOT, 'scripts', 'vais.js');
  const guard = guardEnabled(cwd);
  const count = checkpointCount(cwd);
  return [
    `[VAIS 팀 준비됨] ${names}`,
    `VAIS 도구: node "${cli}" <team|route|checkpoint|screenshot|diagram|secret-scan|doctor>`,
    `VAIS 플러그인 경로: ${PLUGIN_ROOT}`,
    `안전망: ${guard.on ? '켜짐' : `꺼짐 (${guard.why})`}${count == null ? ' · git 저장소 아님(체크포인트 불가)' : ` · 체크포인트 ${count}개`}`,
    '개발 질문·요청은 vais 스킬(skills/vais/SKILL.md)의 팀 방식으로 답한다.',
  ].join('\n');
}

try {
  const input = readInput();
  process.stdout.write(JSON.stringify({
    hookSpecificOutput: { hookEventName: 'SessionStart', additionalContext: briefing(input.cwd || process.cwd()) },
  }));
} catch (error) {
  process.stderr.write(`VAIS 세션 시작 오류: ${error.message}\n`);
}

module.exports = { briefing };
