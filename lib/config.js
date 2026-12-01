'use strict';

// 프로젝트 설정 (선택). 프로젝트 루트의 vais.config.json 이 없으면 기본값으로 돈다.
//   guard.enabled   안전망 켜기/끄기 (기본 true). 비상 해제: 환경변수 VAIS_GUARD_OFF=1
//   decisionsFile   결정 기록 위치 (기본 docs/vais/decisions.md)
//   diagrams.dir    다이어그램 저장 위치 (기본 docs/diagrams)

const fs = require('fs');
const path = require('path');

const DEFAULTS = Object.freeze({
  guard: { enabled: true },
  decisionsFile: 'docs/vais/decisions.md',
  diagrams: { dir: 'docs/diagrams' },
});

function findProjectRoot(start = process.cwd()) {
  let dir = path.resolve(start);
  for (;;) {
    if (fs.existsSync(path.join(dir, 'vais.config.json')) || fs.existsSync(path.join(dir, '.git'))) return dir;
    const parent = path.dirname(dir);
    if (parent === dir) return path.resolve(start);
    dir = parent;
  }
}

function loadConfig(start = process.cwd()) {
  const root = findProjectRoot(start);
  const file = path.join(root, 'vais.config.json');
  let raw = {};
  let error = null;
  if (fs.existsSync(file)) {
    try { raw = JSON.parse(fs.readFileSync(file, 'utf8')); } catch (e) { error = `vais.config.json 을 읽지 못함: ${e.message}`; }
  }
  return {
    root,
    error,
    guard: { ...DEFAULTS.guard, ...(raw.guard || {}) },
    decisionsFile: typeof raw.decisionsFile === 'string' ? raw.decisionsFile : DEFAULTS.decisionsFile,
    diagrams: { ...DEFAULTS.diagrams, ...(raw.diagrams || {}) },
  };
}

// 설정을 못 읽으면 안전망은 켜진 채로 둔다(닫힘으로 실패).
function guardEnabled(start = process.cwd(), env = process.env) {
  if (String(env.VAIS_GUARD_OFF || '') === '1') return { on: false, why: '환경변수 VAIS_GUARD_OFF=1' };
  const config = loadConfig(start);
  if (config.error) return { on: true, why: config.error };
  if (config.guard.enabled === false) return { on: false, why: 'vais.config.json > guard.enabled = false' };
  return { on: true, why: '' };
}

module.exports = { DEFAULTS, findProjectRoot, loadConfig, guardEnabled };
