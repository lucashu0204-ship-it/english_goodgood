'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const C = require('../chemistry-core.js');
require('../subjects.js');

test('chemistry subject is registered once with a distinct teal identity', () => {
  const subjects = globalThis.SUJI_SUBJECTS;
  assert.equal(subjects.chemistry.id, 'chemistry');
  assert.equal(subjects.chemistry.name, '化學');
  assert.equal(subjects.chemistry.page, './chemistry.html');
  assert.equal(subjects.chemistry.scope, '台灣高中 108 課綱基礎化學／學測層級');
  assert.deepEqual(Object.keys(subjects), ['vocab', 'matha', 'chemistry']);
  assert.notEqual(subjects.chemistry.color, subjects.vocab.color);
  assert.notEqual(subjects.chemistry.color, subjects.matha.color);
  assert.equal(C.SUBJECT_ID, subjects.chemistry.id);
});

test('high school chemistry topics and four reference tabs are complete', () => {
  const topics = C.TOPICS.map(x => x.name).join('、');
  for (const phrase of ['物質分類', '週期表', '化學計量', '反應熱', '氣體', '平衡', '溶液', '酸鹼', '氧化還原', '有機化學', '實驗操作']) {
    assert.ok(topics.includes(phrase), `missing topic: ${phrase}`);
  }
  assert.deepEqual(Object.keys(C.QUICK_REFERENCE).sort(), ['activity', 'atoms', 'gases', 'solubility']);
  for (const symbol of ['H', 'C', 'N', 'O', 'Na', 'Mg', 'Al', 'Si', 'P', 'S', 'Cl', 'K', 'Ca', 'Fe', 'Cu', 'Zn', 'Ag', 'Ba']) {
    assert.ok(C.ATOMIC_WEIGHTS.some(row => row[0] === symbol), `missing atomic weight: ${symbol}`);
  }
});

test('home dashboard and union backup include chemistry without forcing its UI into other subjects', () => {
  const home = fs.readFileSync(require.resolve('../index.html'), 'utf8');
  assert.match(home, /data-subject="chemistry"/);
  assert.match(home, /chemistry-\*/);
  assert.match(home, /k\.indexOf\('chemistry-'\)===0/);
  for (const page of ['../suji-matha-v1.html', '../vocab-offline-v2.2.html']) {
    const html = fs.readFileSync(require.resolve(page), 'utf8');
    assert.doesNotMatch(html, /chem-symbol-toolbar|reference-drawer|chem-topic/);
  }
});

test('empty stats and percentage calculations remain finite and zero safe', () => {
  const empty = C.summarize([], 'all', new Date(2026, 4, 8, 12).getTime());
  assert.equal(empty.total, 0);
  assert.deepEqual(empty.errors, {});
  assert.deepEqual(empty.topics, {});
  assert.equal(C.safePercent(0, 0), 0);
  assert.equal(C.safePercent(2, 0), 0);
  assert.equal(C.safePercent(NaN, 3), 0);
  assert.equal(C.safePercent(1, 4), 25);
});

test('legacy chemistry questions get safe optional fields and preserve core content', () => {
  const legacy = C.normalizeWrong({id: 'old', prompt: 'H2O', answer: 'H2O', solution: 'check atoms'});
  assert.equal(legacy.subjectId, 'chemistry');
  assert.equal(legacy.prompt, 'H2O');
  assert.equal(legacy.answer, 'H2O');
  assert.equal(legacy.chemTopic, '');
  assert.deepEqual(legacy.chemConditions, []);
  assert.deepEqual(legacy.secondaryErrorTags, []);
  assert.equal(legacy.chemSubTag, '');
  assert.equal(legacy.chemCoreFormula, '');
  assert.equal(legacy.isArchived, false);
});

test('chemical formula formatter emits safe text/sub/sup tokens for formulas and charges', () => {
  const tokens = C.formatChemicalTokens('H2O + SO4^2- + Fe3+ + Ca(OH)2');
  assert.equal(tokens.map(t => (t.type === 'text' ? t.value : `<${t.type}>${t.value}</${t.type}>`)).join(''), 'H<sub>2</sub>O + SO<sub>4</sub><sup>2-</sup> + Fe<sup>3+</sup> + Ca(OH)<sub>2</sub>');
  const malicious = C.formatChemicalTokens('<img src=x onerror=alert(1)>');
  assert.ok(malicious.every(t => t.type === 'text'));
  assert.equal(malicious.map(t => t.value).join(''), '<img src=x onerror=alert(1)>');
  const coefficient = C.formatChemicalTokens('2H2O');
  assert.equal(coefficient[0].type, 'text');
  assert.equal(coefficient[0].value, '2H');
  assert.deepEqual(C.formatChemicalTokens(''), []);
  assert.deepEqual(C.formatChemicalTokens(null), []);
  assert.equal(C.formatChemicalTokens('H^x + H^2')[0].value, 'H^x + H^2');
});

test('chemical text renderer creates only text, sub, and sup nodes', () => {
  const document = {
    createTextNode(text) { return {nodeType: 3, textContent: String(text)}; },
    createElement(tag) { return {tagName: tag, childNodes: [], set textContent(text) { this.childNodes = [{nodeType: 3, textContent: String(text)}]; }}; }
  };
  const root = {ownerDocument: document, childNodes: [], get firstChild() { return this.childNodes[0] || null; }, removeChild(n) { this.childNodes.splice(this.childNodes.indexOf(n), 1); }, appendChild(n) { this.childNodes.push(n); }};
  C.renderChemicalText(root, '<img>H2O');
  assert.deepEqual(root.childNodes.filter(n => n.tagName).map(n => n.tagName), ['sub']);
  assert.equal(root.childNodes[0].textContent, '<img>H');
  assert.equal(root.childNodes[1].tagName, 'sub');
  assert.equal(root.childNodes[1].childNodes[0].textContent, '2');
});

test('review state, local date schedule, graduation, and used-reference flag transition safely', () => {
  const now = new Date(2026, 4, 8, 22, 30).getTime();
  const base = C.normalizeWrong({id: 'q', prompt: 'Calculate', chemTopic: 'stoichiometry'});
  const missed = C.transitionReview(base, 'fail', now, true);
  assert.equal(missed.masteryLevel, 'red');
  assert.equal(missed.wrongCount, 1);
  assert.equal(missed.redoToday, true);
  assert.equal(missed.nextReviewAt, C.localDayAdd(now, 1));
  assert.equal(missed.reviewHistory.at(-1).usedReference, true);
  const fuzzy = C.transitionReview({...missed, reviewStage: 2}, 'fuzzy', now, false);
  assert.equal(fuzzy.masteryLevel, 'red');
  assert.equal(fuzzy.reviewStage, 1);
  assert.equal(fuzzy.nextReviewAt, C.localDayAdd(now, 1));
  assert.equal(fuzzy.usedReference, false);
  const right = C.transitionReview(base, 'good', now, false);
  assert.equal(right.masteryLevel, 'yellow');
  assert.equal(right.reviewStage, 1);
  assert.equal(right.nextReviewAt, C.localDayAdd(now, 1));
  const graduate = C.transitionReview({...base, masteryLevel: 'yellow', reviewStage: 2, consecutiveCorrect: 1}, 'good', now, false);
  assert.equal(graduate.masteryLevel, 'green');
  assert.equal(graduate.isArchived, true);
  assert.equal(C.isDue(graduate, now), false);
});

test('symbol insertion and selection wrapping support simple chemical entry', () => {
  const field = {value: 'H2O', selectionStart: 1, selectionEnd: 2, focus() {}, setSelectionRange(a, b) { this.selectionStart = a; this.selectionEnd = b; }, dispatchEvent() {}};
  C.wrapSelection(field, 'sub');
  assert.equal(field.value, 'H₂O');
  field.selectionStart = field.value.length;
  field.selectionEnd = field.value.length;
  C.insertSymbol(field, '⇌');
  assert.equal(field.value, 'H₂O⇌');
});
