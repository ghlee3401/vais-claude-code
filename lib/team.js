'use strict';

// 전문가 명단(team.json)을 읽고, 질문에 맞는 전문가 후보를 고른다.
// 최종 선택은 모델(사회자)이 한다. 이 점수는 놓친 분야가 없게 돕는 힌트다.

const fs = require('fs');
const path = require('path');

const PLUGIN_ROOT = path.resolve(__dirname, '..');

function loadTeam(root = PLUGIN_ROOT) {
  return JSON.parse(fs.readFileSync(path.join(root, 'team.json'), 'utf8'));
}

function normalize(text) {
  return String(text || '').toLowerCase();
}

function escape(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// 영문 키워드는 단어 경계로 본다("ai" 가 "main" 에, "ci" 가 "decide" 에 걸리지 않게).
function matches(question, keyword) {
  const key = normalize(keyword);
  if (!/^[\x20-\x7e]+$/.test(key)) return question.includes(key);
  return new RegExp(`(?:^|[^a-z0-9])${escape(key)}(?:[^a-z0-9]|$)`).test(question);
}

function score(member, question) {
  const q = normalize(question);
  const hits = [];
  for (const keyword of member.keywords || []) {
    if (matches(q, keyword)) hits.push(keyword);
  }
  return { id: member.id, title: member.title, emoji: member.emoji, score: hits.length, hits };
}

// 점수 순 상위 max 명. 마지막 자리와 동점이면 함께 넣는다(이름순으로 잘려 분야가 빠지지 않게). 아무도 안 맞으면 사회자 한 명.
function route(question, options = {}) {
  const team = options.team || loadTeam(options.root);
  const max = options.max || 3;
  const ranked = team.members
    .map(member => score(member, question))
    .filter(entry => entry.score > 0)
    .sort((a, b) => b.score - a.score || a.id.localeCompare(b.id))
    .filter((entry, index, all) => index < max || entry.score === all[max - 1].score);
  if (ranked.length) return ranked;
  const lead = team.members.find(member => member.id === team.moderator);
  return [{ id: lead.id, title: lead.title, emoji: lead.emoji, score: 0, hits: [] }];
}

module.exports = { PLUGIN_ROOT, loadTeam, route, score };
