const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { runInNewContext } = require('node:vm');

const html = readFileSync(require.resolve('../index.html'), 'utf8');
const reader = readFileSync(require.resolve('../reader.js'), 'utf8');
const data = name => JSON.parse(html.split('window.IT_MCQ_' + name + ' = ')[1].split(';\n')[0]);
const modules = data('DATA');
const meta = data('META');
const normalize = s => s.normalize().trim().toLowerCase().replace(/\s+/g, ' ');

test('all questions have four distinct options, a valid key and an explanation', () => {
  const stems = new Set();
  assert.deepEqual(Object.keys(modules).sort(), Object.keys(meta).sort());
  for (const [id, list] of Object.entries(modules)) {
    const start = html.indexOf('id="mcq-' + id + '"');
    assert.ok(start !== -1, id);
    const header = html.slice(start, html.indexOf('<div class="mcq-body"', start));
    assert.ok(header.includes('(' + list.length + ')</button>'), id);
    assert.ok(header.includes(list.length + 'টি MCQ'), id);
    for (const [index, {q,o,a,e}] of list.entries()) {
      const label = id + ' #' + (index + 1);
      assert.ok(normalize(q) && !stems.has(normalize(q)), label);
      stems.add(normalize(q));
      assert.equal(o.length, 4, label);
      assert.ok(o.every(normalize), label);
      assert.equal(new Set(o.map(normalize)).size, 4, label);
      assert.ok(Number.isInteger(a) && a >= 0 && a < 4, label);
      assert.ok(e.trim(), label);
    }
  }
});

test('priority entries point to written questions and the AI section has both languages', () => {
  const essentials = runInNewContext('(' + reader.split('const essentials = ')[1].split(';')[0] + ')');
  const questions = new Map(Array.from(html.matchAll(/<article class="qa" id="(qb[^"]+)">([\s\S]+?)<\/article>/g),
    m => [m[1], m[2]]));
  for (const [section, numbers] of Object.entries(essentials)) {
    for (const n of numbers) {
      const id = 'qb' + section + '-q' + n;
      assert.ok(questions.has(id), id);
      if (section === '8-ai') {
        assert.match(questions.get(id), /class="ans-bn"/);
        assert.match(questions.get(id), /class="ans-en"/);
      }
    }
  }
  assert.equal(meta['qb8-ai'].qbId, 'qb8');
  assert.ok(modules['qb8-ai'].length >= 36);
});

test('every bank role mock draws the requested size, without repeats, with general questions', () => {
  const code = html.slice(html.indexOf('const subjects = ['), html.indexOf('const POST_BANKS ='));
  const shuffle = html.slice(html.indexOf('function shuffleArr(arr)'), html.indexOf('function fmtTime(sec)'));
  const {drawMock, practiceMix} = runInNewContext(code + shuffle + '\n({drawMock,practiceMix})');
  const pool = Object.entries(modules).flatMap(([id, list]) =>
    list.map(item => ({qbId:meta[id].qbId, item})));
  for (const post of ['so','ap','ame','ane']) {
    assert.equal(practiceMix[post].reduce((total, weight) => total + weight, 0), 100);
    for (const size of [20,40,60,100]) {
      const sample = drawMock(pool, 'post:' + post, size);
      assert.equal(sample.length, size);
      assert.equal(new Set(sample.map(entry => entry.item.q)).size, size);
      assert.equal(sample.filter(x => x.qbId === 'qb12').length, size / 4);
    }
  }
  assert.equal(drawMock(pool.slice(0, 7), 'wrong', 20).length, 7);
});
