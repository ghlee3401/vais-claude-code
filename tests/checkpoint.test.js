'use strict';

const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');
const checkpoint = require('../lib/checkpoint');

function repo() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'vais-ckpt-test-'));
  const git = (...args) => execFileSync('git', args, { cwd: dir, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
  git('init', '-q');
  git('config', 'user.email', 't@t');
  git('config', 'user.name', 't');
  fs.writeFileSync(path.join(dir, '.gitignore'), 'ignored.txt\n');
  fs.writeFileSync(path.join(dir, 'a.txt'), 'one\n');
  git('add', '.');
  git('commit', '-qm', 'init');
  return { dir, git };
}

test('저장 → 변경 → 되돌리기: 내용·새 파일·지운 파일이 모두 돌아온다', () => {
  const { dir, git } = repo();
  fs.writeFileSync(path.join(dir, 'a.txt'), 'two\n');
  fs.writeFileSync(path.join(dir, 'new.txt'), 'untracked\n');
  fs.writeFileSync(path.join(dir, 'ignored.txt'), 'keep me\n');
  const saved = checkpoint.save(dir, '첫 저장');
  assert.equal(saved.changedFromHead, 2);

  fs.writeFileSync(path.join(dir, 'a.txt'), 'broken\n');
  fs.rmSync(path.join(dir, 'new.txt'));
  fs.mkdirSync(path.join(dir, 'later'));
  fs.writeFileSync(path.join(dir, 'later', 'b.txt'), 'later\n');

  const result = checkpoint.restore(dir, saved.id);
  assert.equal(fs.readFileSync(path.join(dir, 'a.txt'), 'utf8'), 'two\n');
  assert.equal(fs.readFileSync(path.join(dir, 'new.txt'), 'utf8'), 'untracked\n');
  assert.ok(!fs.existsSync(path.join(dir, 'later')));
  assert.equal(fs.readFileSync(path.join(dir, 'ignored.txt'), 'utf8'), 'keep me\n');
  assert.deepEqual(result.removed, ['later/b.txt']);

  // 사용자의 브랜치·index 는 그대로
  assert.equal(git('log', '--oneline').trim().split('\n').length, 1);
  assert.equal(git('diff', '--cached', '--name-only').trim(), '');

  // 되돌리기도 되돌릴 수 있다
  checkpoint.restore(dir, result.backup);
  assert.equal(fs.readFileSync(path.join(dir, 'a.txt'), 'utf8'), 'broken\n');
  assert.ok(fs.existsSync(path.join(dir, 'later', 'b.txt')));
});

test('목록은 최신순, latest·접두어로 찾는다', () => {
  const { dir } = repo();
  const first = checkpoint.save(dir, 'A');
  const second = checkpoint.save(dir, 'B');
  const entries = checkpoint.list(dir);
  assert.deepEqual(entries.map(e => e.id), [second.id, first.id]);
  assert.equal(entries[0].label, 'B');
  assert.equal(checkpoint.diffStat(dir, 'latest').target.id, second.id);
});

test('git 저장소가 아니면 알기 쉬운 오류', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'vais-nogit-'));
  assert.throws(() => checkpoint.save(dir, 'x'), /git 저장소가 아니라/);
});
