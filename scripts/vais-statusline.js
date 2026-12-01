#!/usr/bin/env node
'use strict';

// Claude Code 상태 줄: VAIS · 안전망 · 체크포인트 수 · 저장 안 된 변경 수.
// 설치: settings.json > statusLine = { "type": "command", "command": "node <plugin>/scripts/vais-statusline.js" }

const fs = require('fs');
const { execFileSync } = require('child_process');
const { guardEnabled } = require('../lib/config');

function readInput() {
  try {
    const raw = fs.readFileSync(0, 'utf8').trim();
    return raw ? JSON.parse(raw) : {};
  } catch (_) {
    return {};
  }
}

function statusLineText(cwd) {
  const parts = ['VAIS'];
  parts.push(guardEnabled(cwd).on ? '안전망 켜짐' : '⚠ 안전망 꺼짐');
  try {
    const changes = execFileSync('git', ['status', '--porcelain'], { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] })
      .split('\n').filter(Boolean).length;
    const checkpoints = require('../lib/checkpoint').list(cwd).length;
    parts.push(`저장점 ${checkpoints}`, changes ? `변경 ${changes}` : '변경 없음');
  } catch (_) {
    parts.push('git 아님');
  }
  return parts.join(' · ');
}

if (require.main === module) {
  try {
    const input = readInput();
    process.stdout.write(`${statusLineText(input.workspace?.current_dir || input.cwd || process.cwd())}\n`);
  } catch (error) {
    process.stdout.write(`VAIS · 상태 줄 오류: ${String(error.message).slice(0, 60)}\n`);
  }
}

module.exports = { statusLineText };
