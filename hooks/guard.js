#!/usr/bin/env node
'use strict';

// PreToolUse: 안전망 ①② 만 본다. 막거나(deny) 사용자에게 묻는다(ask). 그 밖은 아무 말 없이 통과.
// 훅 자체가 고장 나면 통과시킨다 — 안전망 고장이 작업을 멈추게 하지 않는다(doctor 가 알린다).

const fs = require('fs');
const { evaluate } = require('../lib/guard');
const { guardEnabled } = require('../lib/config');

function readInput() {
  try {
    const raw = fs.readFileSync(0, 'utf8').trim();
    return raw ? JSON.parse(raw) : {};
  } catch (_) {
    return {};
  }
}

function main() {
  const input = readInput();
  const cwd = input.cwd || process.cwd();
  if (!guardEnabled(cwd).on) return;
  const result = evaluate(input.tool_name, input.tool_input || {});
  if (result.decision === 'allow') return;
  process.stdout.write(JSON.stringify({
    hookSpecificOutput: {
      hookEventName: 'PreToolUse',
      permissionDecision: result.decision,
      permissionDecisionReason: `VAIS 안전망: ${result.reason}`,
    },
  }));
}

try {
  main();
} catch (error) {
  process.stderr.write(`VAIS 안전망 오류(통과시킴): ${error.message}\n`);
}
