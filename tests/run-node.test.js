'use strict';

const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const HOOKS = path.join(__dirname, '..', 'hooks');
const RUN = path.join(HOOKS, 'run-node.sh');

function run(script, env, input = '{}') {
  return spawnSync('/bin/sh', [RUN, path.join(HOOKS, script)], { input, encoding: 'utf8', env });
}

// node 없이 sort·tail 만 있는 PATH (이 컴퓨터의 /usr/bin 에는 진짜 node 가 있다)
function toolsOnly() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'vais-tools-'));
  for (const tool of ['sort', 'tail']) {
    const found = ['/usr/bin', '/bin'].map(d => path.join(d, tool)).find(p => fs.existsSync(p));
    if (found) fs.symlinkSync(found, path.join(dir, tool));
  }
  return dir;
}

function emptyHome() {
  return fs.mkdtempSync(path.join(os.tmpdir(), 'vais-home-'));
}

test('PATH 에만 있는 node 도 찾는다 (흔한 위치 목록에 없어도)', () => {
  const bin = fs.mkdtempSync(path.join(os.tmpdir(), 'vais-bin-'));
  fs.symlinkSync(process.execPath, path.join(bin, 'node'));
  const result = run('guard.js', { PATH: `${bin}:${toolsOnly()}`, HOME: emptyHome(), VAIS_NODE_CANDIDATES: '' },
    JSON.stringify({ tool_name: 'Bash', tool_input: { command: 'rm -rf /' } }));
  assert.equal(result.status, 0);
  assert.equal(JSON.parse(result.stdout).hookSpecificOutput.permissionDecision, 'deny');
});

test('nvm 에 여러 버전이 있으면 가장 최신을 고른다', () => {
  const home = emptyHome();
  for (const version of ['v9.0.0', 'v20.1.0', 'v18.2.0']) {
    const dir = path.join(home, '.nvm', 'versions', 'node', version, 'bin');
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, 'node'), `#!/bin/sh\n[ "$1" = "-e" ] && exit 0\necho ${version}\n`, { mode: 0o755 });
  }
  const result = spawnSync('/bin/sh', [RUN, '--print'], { encoding: 'utf8', env: { PATH: toolsOnly(), HOME: home, VAIS_NODE_CANDIDATES: '' } });
  // 가짜 node 는 실행되면 자기 버전을 출력한다 — 최신(v20.1.0)이 실행돼야 한다 (v9 는 이름순으로는 마지막)
  assert.equal(result.stdout.trim(), 'v20.1.0');
});

test('node 가 전혀 없으면: 실패하지 않고, 세션 시작에만 경고를 낸다', () => {
  const env = { PATH: '/nonexistent', HOME: emptyHome(), VAIS_NODE_CANDIDATES: '' };
  const start = spawnSync('/bin/sh', [RUN, path.join(HOOKS, 'session-start.js')], { input: '{}', encoding: 'utf8', env });
  assert.equal(start.status, 0);
  assert.match(JSON.parse(start.stdout).hookSpecificOutput.additionalContext, /Node 18 이상을 찾지 못해/);
  const guard = spawnSync('/bin/sh', [RUN, path.join(HOOKS, 'guard.js')], { input: '{}', encoding: 'utf8', env });
  assert.equal(guard.status, 0);
  assert.equal(guard.stdout, '');
});

test('VAIS_NODE 로 직접 지정할 수 있다', () => {
  const result = run('guard.js', { PATH: '/nonexistent', HOME: emptyHome(), VAIS_NODE_CANDIDATES: '', VAIS_NODE: process.execPath },
    JSON.stringify({ tool_name: 'Bash', tool_input: { command: 'git push --force' } }));
  assert.equal(JSON.parse(result.stdout).hookSpecificOutput.permissionDecision, 'deny');
});
