'use strict';

// 체크포인트: 만들기 전에 작업 폴더 전체(무시 파일 제외, 새 파일 포함)를 git 객체로 찍어 둔다.
// 브랜치·커밋 기록·사용자의 staging(index)은 건드리지 않는다. 임시 index 로 tree 를 만들고
// refs/vais/checkpoints/<id> 에만 이름을 단다. 되돌리기도 먼저 현재 상태를 찍어 두므로 되돌릴 수 있다.

const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');

const REF_PREFIX = 'refs/vais/checkpoints/';
const KEEP = 50;

function git(cwd, args, env = {}) {
  return execFileSync('git', args, {
    cwd,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
    env: {
      ...process.env,
      GIT_AUTHOR_NAME: process.env.GIT_AUTHOR_NAME || 'VAIS checkpoint',
      GIT_AUTHOR_EMAIL: process.env.GIT_AUTHOR_EMAIL || 'vais@localhost',
      GIT_COMMITTER_NAME: process.env.GIT_COMMITTER_NAME || 'VAIS checkpoint',
      GIT_COMMITTER_EMAIL: process.env.GIT_COMMITTER_EMAIL || 'vais@localhost',
      ...env,
    },
  }).trim();
}

function repoRoot(cwd) {
  try {
    return git(cwd, ['rev-parse', '--show-toplevel']);
  } catch (_) {
    const error = new Error('git 저장소가 아니라 체크포인트를 만들 수 없습니다. `git init` 으로 시작할 수 있습니다.');
    error.code = 'NOT_A_REPO';
    throw error;
  }
}

function headSha(root) {
  try { return git(root, ['rev-parse', '--verify', '-q', 'HEAD']); } catch (_) { return null; }
}

function withTempIndex(fn) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'vais-ckpt-'));
  try {
    return fn({ GIT_INDEX_FILE: path.join(dir, 'index') });
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

function stamp(date = new Date()) {
  const pad = value => String(value).padStart(2, '0');
  return `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}-${pad(date.getHours())}${pad(date.getMinutes())}${pad(date.getSeconds())}`;
}

function list(cwd) {
  const root = repoRoot(cwd);
  const out = git(root, ['for-each-ref', '--sort=-refname', '--format=%(refname)%09%(objectname)%09%(contents:subject)', REF_PREFIX]);
  if (!out) return [];
  return out.split('\n').map(line => {
    const [ref, sha, subject] = line.split('\t');
    return { id: ref.slice(REF_PREFIX.length), sha, label: (subject || '').replace(/^vais checkpoint: /, '') };
  });
}

function changedCount(root, tree, head) {
  if (!head) return null;
  const out = git(root, ['diff-tree', '-r', '--name-only', `${head}^{tree}`, tree]);
  return out ? out.split('\n').length : 0;
}

function save(cwd, label = '') {
  const root = repoRoot(cwd);
  const head = headSha(root);
  const tree = withTempIndex(env => {
    if (head) git(root, ['read-tree', head], env);
    git(root, ['add', '-A', '--', '.'], env);
    return git(root, ['write-tree'], env);
  });
  const message = `vais checkpoint: ${String(label || '').replace(/\s+/g, ' ').trim() || '(이름 없음)'}`;
  const args = ['commit-tree', tree, '-m', message];
  if (head) args.splice(2, 0, '-p', head);
  const sha = git(root, args);
  let id = stamp();
  const existing = new Set(list(root).map(entry => entry.id));
  for (let n = 2; existing.has(id); n += 1) id = `${stamp()}-${n}`;
  git(root, ['update-ref', `${REF_PREFIX}${id}`, sha]);
  for (const old of list(root).slice(KEEP)) git(root, ['update-ref', '-d', `${REF_PREFIX}${old.id}`]);
  return { id, sha, label: message.replace(/^vais checkpoint: /, ''), changedFromHead: changedCount(root, tree, head) };
}

function resolve(root, id) {
  const entries = list(root);
  if (!entries.length) throw new Error('저장된 체크포인트가 없습니다.');
  if (!id || id === 'latest') return entries[0];
  const found = entries.find(entry => entry.id === id) || entries.filter(entry => entry.id.startsWith(id));
  if (Array.isArray(found)) {
    if (found.length === 1) return found[0];
    throw new Error(found.length ? `"${id}" 로 시작하는 체크포인트가 여러 개입니다. 전체 이름을 주세요.` : `체크포인트 "${id}" 가 없습니다.`);
  }
  return found;
}

function trackedAndUntracked(root) {
  const out = git(root, ['ls-files', '-co', '--exclude-standard', '-z']);
  return out.split('\0').filter(Boolean);
}

function removeEmptyParents(root, relative) {
  let dir = path.dirname(path.join(root, relative));
  while (dir.startsWith(root) && dir !== root) {
    try {
      if (fs.readdirSync(dir).length) break;
      fs.rmdirSync(dir);
    } catch (_) { break; }
    dir = path.dirname(dir);
  }
}

// 작업 폴더를 체크포인트 상태로 되돌린다. HEAD·브랜치·index 는 그대로다.
function restore(cwd, id) {
  const root = repoRoot(cwd);
  const target = resolve(root, id);
  const backup = save(root, `되돌리기 전 자동 저장 (→ ${target.id})`);
  const wanted = new Set(git(root, ['ls-tree', '-r', '--name-only', '-z', target.sha]).split('\0').filter(Boolean));
  const removed = [];
  for (const relative of trackedAndUntracked(root)) {
    if (wanted.has(relative)) continue;
    const absolute = path.join(root, relative);
    try {
      fs.rmSync(absolute, { force: true });
      removed.push(relative);
      removeEmptyParents(root, relative);
    } catch (_) { /* 이미 없음 */ }
  }
  withTempIndex(env => {
    git(root, ['read-tree', target.sha], env);
    git(root, ['checkout-index', '-a', '-f'], { ...env, GIT_WORK_TREE: root });
  });
  return { restored: target, backup: backup.id, removed };
}

function diffStat(cwd, id) {
  const root = repoRoot(cwd);
  const target = resolve(root, id);
  const current = withTempIndex(env => {
    const head = headSha(root);
    if (head) git(root, ['read-tree', head], env);
    git(root, ['add', '-A', '--', '.'], env);
    return git(root, ['write-tree'], env);
  });
  return { target, stat: git(root, ['diff-tree', '-r', '--stat', `${target.sha}^{tree}`, current]) };
}

module.exports = { REF_PREFIX, KEEP, save, list, restore, diffStat, repoRoot };
