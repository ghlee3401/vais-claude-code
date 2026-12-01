'use strict';

// VAIS 안전망 (강제 장치 ①②). 승인·범위·기록은 강제하지 않는다. 막는 것은 둘뿐이다.
//   ① 되돌릴 수 없는 명령: deny(항상 막음) 또는 ask(사용자에게 묻기)
//   ② 파일에 들어가는 비밀값: deny
// 이것은 실수를 막는 안전망이지 샌드박스가 아니다. 정규식으로 보므로 일부러 숨긴 명령은 못 잡는다.

const path = require('path');
const { scanText } = require('./secrets');

const ALLOW = Object.freeze({ decision: 'allow', reason: '' });

// 따옴표 안 내용을 지워 `echo "rm -rf /"` 같은 문자열이 명령으로 오인되지 않게 한다.
function stripQuoted(command) {
  return String(command || '').replace(/'[^']*'|"(?:\\.|[^"\\])*"/g, "''");
}

function segments(command) {
  return stripQuoted(command).split(/\|\||&&|[;|\n]/).map(part => part.trim()).filter(Boolean);
}

const DANGEROUS_RM_TARGET = /^(?:\/|\/\*|~|~\/|~\/\*|\$HOME\/?|\$\{HOME\}\/?|\.|\.\/|\.\/\*|\.\.|\.\.\/|\*|\/(?:bin|boot|dev|etc|home|lib|opt|root|sbin|srv|usr|var|Users|System)\/?)$/;

function checkRm(words) {
  if (words[0] !== 'rm') return null;
  const flags = words.filter(word => /^-/.test(word)).join('');
  const recursive = /r|R|--recursive/.test(flags);
  const force = /f|--force/.test(flags);
  if (!recursive && !force) return null;
  const targets = words.slice(1).filter(word => !/^-/.test(word));
  if (targets.some(target => DANGEROUS_RM_TARGET.test(target))) {
    return { decision: 'deny', reason: `시스템·홈·프로젝트 전체를 지우는 명령이라 막았습니다 (rm ${targets.join(' ')}).` };
  }
  return { decision: 'ask', reason: `파일을 되돌릴 수 없게 지웁니다: rm ${flags} ${targets.join(' ')}. 지워도 되는지 확인해 주세요.` };
}

function checkGit(words) {
  if (words[0] !== 'git') return null;
  const sub = words.find((word, index) => index > 0 && !/^-/.test(word) && words[index - 1] !== '-C' && words[index - 1] !== '-c');
  const rest = words.join(' ');
  if (/\s--no-verify\b/.test(` ${rest}`)) {
    return { decision: 'deny', reason: '검사(git hook)를 건너뛰는 --no-verify 는 막았습니다. 검사가 실패하면 원인을 고칩니다.' };
  }
  if (sub === 'push') {
    if (/(?:^|\s)(?:--force(?!-with-lease)\b|-f\b|\+\S+)/.test(words.slice(1).join(' '))) {
      return { decision: 'deny', reason: '원격 기록을 덮어쓰는 강제 push 는 막았습니다.' };
    }
    return { decision: 'ask', reason: '원격 저장소로 올립니다(push). 올려도 되는지 확인해 주세요.' };
  }
  if (sub === 'reset' && /--hard\b/.test(rest)) {
    return { decision: 'ask', reason: '저장 안 된 변경을 모두 버립니다(git reset --hard). 먼저 체크포인트를 남겼는지 확인해 주세요.' };
  }
  if (sub === 'clean' && /(?:^|\s)-\w*f/.test(rest)) {
    return { decision: 'ask', reason: 'git 이 관리하지 않는 파일을 지웁니다(git clean). 확인해 주세요.' };
  }
  if ((sub === 'checkout' || sub === 'restore') && /(?:^|\s)(?:--\s+)?\.(?:\s|$)/.test(rest.split(sub).slice(1).join(sub))) {
    return { decision: 'ask', reason: '작업 중인 변경을 모두 되돌립니다. 확인해 주세요.' };
  }
  if (sub === 'branch' && /(?:^|\s)-D\b/.test(rest)) {
    return { decision: 'ask', reason: '병합되지 않은 브랜치를 지웁니다(git branch -D). 확인해 주세요.' };
  }
  return null;
}

function checkSystem(words, segment) {
  const word = words[0];
  if (word === 'sudo') return { decision: 'ask', reason: '관리자 권한(sudo)으로 실행합니다. 확인해 주세요.' };
  if (word === 'mkfs' || /^mkfs\./.test(word || '')) return { decision: 'deny', reason: '디스크를 포맷하는 명령은 막았습니다.' };
  if (word === 'dd' && /\bof=\/dev\//.test(segment)) return { decision: 'deny', reason: '장치에 직접 쓰는 dd 명령은 막았습니다.' };
  if (word === 'chmod' && /-R/.test(segment) && /\b777\b/.test(segment)) return { decision: 'ask', reason: '모든 파일을 누구나 쓸 수 있게 바꿉니다(chmod -R 777). 확인해 주세요.' };
  return null;
}

function checkWhole(command) {
  const raw = String(command || '');
  const bare = stripQuoted(raw);
  if (/:\s*\(\s*\)\s*\{[^}]*:\s*\|\s*:/.test(raw)) return { decision: 'deny', reason: '시스템을 멈추게 하는 명령(fork bomb)은 막았습니다.' };
  if (/\b(?:curl|wget)\b[^|]*\|\s*(?:sudo\s+)?(?:ba|z)?sh\b/.test(bare)) {
    return { decision: 'ask', reason: '인터넷에서 받은 스크립트를 바로 실행합니다. 출처를 확인해 주세요.' };
  }
  if (/\b(?:DROP\s+(?:TABLE|DATABASE|SCHEMA)|TRUNCATE\s+(?:TABLE\s+)?\w)/i.test(raw)) {
    return { decision: 'ask', reason: 'DB 데이터를 지우는 SQL(DROP/TRUNCATE)입니다. 확인해 주세요.' };
  }
  if (/\b(?:prisma\s+migrate\s+reset|db\s+reset|--force-reset|migrate:fresh|db:drop)\b/.test(bare)) {
    return { decision: 'ask', reason: 'DB 를 초기화하는 명령입니다. 데이터가 사라집니다. 확인해 주세요.' };
  }
  return null;
}

const RANK = { allow: 0, ask: 1, deny: 2 };

function evaluateCommand(command) {
  let result = checkWhole(command) || ALLOW;
  for (const segment of segments(command)) {
    const words = segment.split(/\s+/).filter(Boolean);
    const found = checkRm(words) || checkGit(words) || checkSystem(words, segment);
    if (found && RANK[found.decision] > RANK[result.decision]) result = found;
  }
  return result;
}

// 비밀값이 원래 있어야 하는 파일은 검사하지 않는다 (.gitignore 로 빠지는 .env 류).
function isSecretHome(filePath) {
  const base = path.basename(String(filePath || ''));
  return /^\.env(?:\..+)?$/.test(base) && !/\.(?:example|sample|template)$/.test(base);
}

function writtenText(toolName, input = {}) {
  if (toolName === 'Write') return input.content || '';
  if (toolName === 'Edit') return input.new_string || '';
  if (toolName === 'MultiEdit') return (input.edits || []).map(edit => edit.new_string || '').join('\n');
  if (toolName === 'NotebookEdit') return input.new_source || '';
  return '';
}

function evaluateWrite(toolName, input = {}) {
  const filePath = input.file_path || input.notebook_path || '';
  if (isSecretHome(filePath)) return ALLOW;
  const text = writtenText(toolName, input);
  const lines = text.split(/\r?\n/);
  const findings = scanText(text).filter(finding => !/vais-secret-scan: allow-fixture/.test(lines[finding.line - 1] || ''));
  if (!findings.length) return ALLOW;
  const where = findings.slice(0, 3).map(finding => `${finding.line}번째 줄(${finding.kind})`).join(', ');
  return {
    decision: 'deny',
    reason: `비밀값으로 보이는 내용이 있어 막았습니다: ${path.basename(filePath)} ${where}. 비밀값은 .env 같은 환경 변수 파일(.gitignore 포함)에 두고 코드에서는 process.env 로 읽습니다. 가짜 예시값이면 그 줄 끝에 "vais-secret-scan: allow-fixture" 주석을 붙입니다.`,
  };
}

function evaluate(toolName, input = {}) {
  if (toolName === 'Bash') return evaluateCommand(input.command);
  if (['Write', 'Edit', 'MultiEdit', 'NotebookEdit'].includes(toolName)) return evaluateWrite(toolName, input);
  return ALLOW;
}

module.exports = { evaluate, evaluateCommand, evaluateWrite, stripQuoted, segments, isSecretHome };
