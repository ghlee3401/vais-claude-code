#!/usr/bin/env node
'use strict';

// 플러그인 구조 검증 (npm run validate): 명단·전문가·지식·스킬·훅·버전 7곳.

const { checkPlugin } = require('../lib/doctor');

const results = checkPlugin();
for (const result of results) process.stdout.write(`${result.level === 'ok' ? '✓' : result.level === 'warn' ? '⚠' : '❌'} ${result.text}\n`);
process.exitCode = results.some(result => result.level === 'fail') ? 1 : 0;
