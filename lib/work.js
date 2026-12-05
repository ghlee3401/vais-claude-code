'use strict';

// 진행 중인 만들기 작업 메모. 세션이 중간에 멈춰도 새 세션이 이어받게 한다.
// 저장소 문서가 아니라 작업 상태라서 git 폴더 안(<git dir>/vais/work.md)에 둔다: 커밋에 섞이지 않고 프로젝트를 어지럽히지 않는다.

const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

function workFile(cwd = process.cwd()) {
  let gitDir;
  try {
    gitDir = execFileSync('git', ['rev-parse', '--git-common-dir'], { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  } catch (_) {
    return null;
  }
  return path.join(path.resolve(cwd, gitDir), 'vais', 'work.md');
}

function read(cwd) {
  const file = workFile(cwd);
  if (!file || !fs.existsSync(file)) return null;
  const text = fs.readFileSync(file, 'utf8');
  return { file, text, updated: fs.statSync(file).mtime };
}

function save(cwd, text) {
  const file = workFile(cwd);
  if (!file) {
    const error = new Error('git 저장소가 아니라 작업 메모를 남길 수 없다 (체크포인트와 같은 조건)');
    error.code = 'NOT_GIT';
    throw error;
  }
  const body = String(text || '').trim();
  if (!body) throw new Error('메모 내용이 비었다');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, `${body}\n`);
  return file;
}

function clear(cwd) {
  const file = workFile(cwd);
  if (!file || !fs.existsSync(file)) return false;
  fs.rmSync(file);
  return true;
}

// 세션 시작 안내용 한 줄: 메모 첫 줄(제목) + 갱신 시각.
function summary(cwd) {
  const memo = read(cwd);
  if (!memo) return null;
  const title = memo.text.split('\n').map(line => line.replace(/^#+\s*/, '').trim()).find(Boolean) || '(제목 없음)';
  const d = memo.updated;
  const two = n => String(n).padStart(2, '0');
  const stamp = `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())} ${two(d.getHours())}:${two(d.getMinutes())}`;
  return `${title} (갱신 ${stamp})`;
}

module.exports = { workFile, read, save, clear, summary };
