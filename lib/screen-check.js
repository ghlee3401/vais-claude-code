'use strict';

// 캡처와 함께 내는 수치 검사. 눈으로 보면 놓치기 쉬운 배치 문제를 숫자로 잡는다.
//  - 화면에 고정(position: fixed)한 요소가 실제로 화면 기준으로 놓였는가
//    (조상에 transform·filter·애니메이션이 걸리면 그 조상에 붙어 엉뚱한 곳에 뜬다)
//  - 원치 않는 가로 넘침
// Chrome 을 --remote-debugging-pipe 로 띄워 페이지 안에서 측정한다. Node 기본 모듈만 쓴다.

const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawn } = require('child_process');

const CHECK_TIMEOUT_MS = 25_000;
const SETTLE_MS = 1500;

// 페이지 안에서 도는 측정 코드. 결과는 JSON 으로 돌려준다.
const PROBE = String.raw`(() => {
  const W = document.documentElement.clientWidth, H = document.documentElement.clientHeight;
  const name = el => {
    if (!el || el === document.documentElement) return 'html';
    if (el.id) return el.tagName.toLowerCase() + '#' + el.id;
    const cls = typeof el.className === 'string' ? el.className.trim().split(/\s+/).filter(Boolean).slice(0, 2) : [];
    return el.tagName.toLowerCase() + (cls.length ? '.' + cls.join('.') : '');
  };
  const px = v => (/^-?[\d.]+px$/.test(v) ? parseFloat(v) : null);
  const cbCause = el => {
    const s = getComputedStyle(el);
    if (s.transform !== 'none') return 'transform';
    if (s.filter !== 'none') return 'filter';
    if ((s.backdropFilter || s.webkitBackdropFilter || 'none') !== 'none') return 'backdrop-filter';
    if (s.perspective !== 'none') return 'perspective';
    if (/transform|filter|perspective/.test(s.willChange)) return 'will-change: ' + s.willChange;
    if (/paint|layout|strict|content/.test(s.contain)) return 'contain: ' + s.contain;
    for (const a of (el.getAnimations ? el.getAnimations() : [])) {
      const timing = a.effect && a.effect.getTiming ? a.effect.getTiming() : {};
      const frames = a.effect && a.effect.getKeyframes ? a.effect.getKeyframes() : [];
      if (frames.some(f => 'transform' in f || 'translate' in f || 'scale' in f || 'rotate' in f || 'filter' in f)) {
        return 'transform 애니메이션' + (/forwards|both/.test(timing.fill) ? ' (fill-mode ' + timing.fill + ' 로 계속 유지)' : '');
      }
    }
    return null;
  };
  const fixed = [];
  for (const el of document.querySelectorAll('body *')) {
    const s = getComputedStyle(el);
    if (s.position !== 'fixed' || s.display === 'none' || s.visibility === 'hidden') continue;
    const r = el.getBoundingClientRect();
    if (r.width === 0 || r.height === 0) continue;
    const off = [];
    const top = px(s.top), bottom = px(s.bottom), left = px(s.left), right = px(s.right);
    if (top !== null && Math.abs(r.top - top) > 1) off.push('위 ' + Math.round(r.top - top) + 'px');
    if (bottom !== null && Math.abs((H - bottom) - r.bottom) > 1) off.push('아래 ' + Math.round((H - bottom) - r.bottom) + 'px');
    if (left !== null && Math.abs(r.left - left) > 1) off.push('왼쪽 ' + Math.round(r.left - left) + 'px');
    if (right !== null && Math.abs((W - right) - r.right) > 1) off.push('오른쪽 ' + Math.round((W - right) - r.right) + 'px');
    let holder = null, cause = null;
    for (let p = el.parentElement; p && p !== document.documentElement; p = p.parentElement) {
      cause = cbCause(p);
      if (cause) { holder = p; break; }
    }
    // 조상 탓일 때만 올린다. 요소 자신의 transform·margin(가운데 토스트, inset:0 모달, 화면 밖 서랍)은 정상이다.
    if (holder) {
      fixed.push({ element: name(el), box: [Math.round(r.top), Math.round(r.bottom)], off, holder: holder ? name(holder) : null, cause });
    }
  }
  const sw = document.documentElement.scrollWidth;
  const wide = [];
  if (sw > W + 1) {
    for (const el of document.querySelectorAll('body *')) {
      const r = el.getBoundingClientRect();
      if (r.right > W + 1 && r.width > 0 && !wide.some(w => el.closest(w.sel))) {
        wide.push({ sel: el.id ? '#' + CSS.escape(el.id) : null, element: name(el), right: Math.round(r.right) });
      }
      if (wide.length >= 3) break;
    }
  }
  const nav = performance.getEntriesByType('navigation')[0];
  return JSON.stringify({ viewport: [W, H], status: nav && nav.responseStatus ? nav.responseStatus : null, viewportMeta: !!document.querySelector('meta[name="viewport"]'), fixed, overflow: sw > W + 1 ? { scrollWidth: sw, width: W, elements: wide.map(w => w.element + ' (오른쪽 끝 ' + w.right + 'px)') } : null });
})()`;

// Chrome 디버깅 파이프: fd 3 으로 명령을 쓰고 fd 4 로 응답을 읽는다. 메시지는 \0 으로 끝난다.
function openPipe(chrome, size) {
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'vais-check-'));
  const child = spawn(chrome, [
    '--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-first-run', '--no-default-browser-check',
    `--user-data-dir=${profile}`, '--remote-debugging-pipe', `--window-size=${size[0]},${size[1]}`, 'about:blank',
  ], { stdio: ['ignore', 'ignore', 'ignore', 'pipe', 'pipe'] });
  let nextId = 0;
  let buffer = '';
  const waiting = new Map();
  const listeners = [];
  child.stdio[4].on('data', chunk => {
    buffer += chunk.toString('utf8');
    let end;
    while ((end = buffer.indexOf('\0')) >= 0) {
      const message = JSON.parse(buffer.slice(0, end));
      buffer = buffer.slice(end + 1);
      if (message.id && waiting.has(message.id)) {
        const { resolve, reject } = waiting.get(message.id);
        waiting.delete(message.id);
        if (message.error) reject(new Error(`${message.error.message}`));
        else resolve(message.result);
      } else if (message.method) {
        listeners.slice().forEach(fn => fn(message));
      }
    }
  });
  const send = (method, params = {}, sessionId) => new Promise((resolve, reject) => {
    nextId += 1;
    waiting.set(nextId, { resolve, reject });
    child.stdio[3].write(`${JSON.stringify({ id: nextId, method, params, ...(sessionId ? { sessionId } : {}) })}\0`);
  });
  const once = (method, sessionId) => new Promise(resolve => {
    const fn = message => {
      if (message.method === method && (!sessionId || message.sessionId === sessionId)) {
        listeners.splice(listeners.indexOf(fn), 1);
        resolve(message.params);
      }
    };
    listeners.push(fn);
  });
  // Chrome 이 끝난 뒤에 임시 프로필을 지운다 (먼저 지우면 Chrome 이 쓰는 중이라 남는다).
  const close = () => new Promise(resolve => {
    const cleanup = () => {
      try { fs.rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }); } catch (_) { /* 임시 폴더라 남아도 무해 */ }
      resolve();
    };
    if (child.exitCode !== null || child.signalCode !== null) return cleanup();
    child.once('exit', cleanup);
    // 정상 종료를 먼저 부탁한다: 강제 종료하면 도우미 프로세스가 프로필에 계속 쓴다.
    try { child.stdio[3].write(`${JSON.stringify({ id: 999999, method: 'Browser.close' })}\0`); } catch (_) { /* 파이프가 닫힘 */ }
    setTimeout(() => { try { child.kill('SIGKILL'); } catch (_) { /* 이미 끝남 */ } }, 3000).unref();
    return undefined;
  });
  return { child, send, once, close };
}

const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

async function measure(chrome, url, size) {
  const pipe = openPipe(chrome, size);
  const timer = new Promise((_, reject) => setTimeout(() => reject(new Error(`수치 검사 시간 초과 (${CHECK_TIMEOUT_MS / 1000}초)`)), CHECK_TIMEOUT_MS).unref());
  const exited = new Promise((_, reject) => pipe.child.on('exit', code => reject(new Error(`Chrome 이 먼저 끝났다 (exit ${code})`))));
  const run = async () => {
    const { targetId } = await pipe.send('Target.createTarget', { url: 'about:blank' });
    const { sessionId } = await pipe.send('Target.attachToTarget', { targetId, flatten: true });
    await pipe.send('Emulation.setDeviceMetricsOverride', { width: size[0], height: size[1], deviceScaleFactor: 1, mobile: size[0] < 600 }, sessionId);
    await pipe.send('Page.enable', {}, sessionId);
    const loaded = pipe.once('Page.loadEventFired', sessionId);
    const navigation = await pipe.send('Page.navigate', { url }, sessionId);
    if (navigation.errorText) throw new Error(`페이지가 열리지 않음 (${navigation.errorText})`);
    await Promise.race([loaded, wait(10_000)]);
    await wait(SETTLE_MS);
    const { result, exceptionDetails } = await pipe.send('Runtime.evaluate', { expression: PROBE, returnByValue: true }, sessionId);
    if (exceptionDetails) throw new Error(`측정 코드 오류: ${exceptionDetails.text}`);
    const report = JSON.parse(result.value);
    if (report.status >= 400) throw new Error(`페이지가 열리지 않음 (HTTP ${report.status})`);
    report.mobile = size[0] < 600;
    return report;
  };
  try {
    return await Promise.race([run(), timer, exited]);
  } finally {
    await pipe.close();
  }
}

// 사람이 읽는 줄로. 문제가 없으면 ✓ 한 줄.
function describe(sizeName, report) {
  const lines = [];
  for (const item of report.fixed) {
    const where = item.off.length ? `화면 가장자리에서 어긋남(${item.off.join(', ')})` : '지금은 제자리지만 상자 크기가 바뀌면 어긋남';
    lines.push(`❌ ${sizeName}: 고정 요소 ${item.element} ${where} — 조상 ${item.holder} 의 ${item.cause} 때문에 화면이 아니라 그 상자에 붙음`);
  }
  if (report.overflow) {
    lines.push(`❌ ${sizeName}: 가로 넘침 ${report.overflow.scrollWidth}px > 화면 ${report.overflow.width}px — ${report.overflow.elements.join(', ') || '원인 요소 못 찾음'}`);
  }
  if (report.mobile && !report.viewportMeta) {
    lines.push(`⚠ ${sizeName}: viewport meta 가 없어 휴대폰에서 ${report.viewport[0]}px 폭으로 축소되어 보임 — 모바일 가로 넘침 검사도 의미 없음`);
  }
  if (!lines.some(line => line.startsWith('❌'))) lines.push(`✓ ${sizeName}: 고정 요소 위치·가로 넘침 이상 없음`);
  return lines;
}

module.exports = { PROBE, measure, describe };
