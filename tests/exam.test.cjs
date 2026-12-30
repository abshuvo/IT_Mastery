const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { runInNewContext } = require('node:vm');

const html = readFileSync(require.resolve('../index.html'), 'utf8');
const reader = readFileSync(require.resolve('../reader.js'), 'utf8');
const bank = readFileSync(require.resolve('../mcq-data.js'), 'utf8');
const exam = readFileSync(require.resolve('../exam.js'), 'utf8');
const data = name => JSON.parse(bank.split('window.IT_MCQ_' + name + ' = ')[1].split(';\n')[0]);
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
  const code = exam.slice(exam.indexOf('const subjects = ['), exam.indexOf('const POST_BANKS ='));
  const shuffle = exam.slice(exam.indexOf('function shuffleArr(arr)'), exam.indexOf('function fmtTime(sec)'));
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

const {studyPlan, drawStudyQuiz} = runInNewContext(
  readFileSync(require.resolve('../study-plan.js'), 'utf8') + '\n;({studyPlan, drawStudyQuiz})'
);

test('the 60-day technical plan links 168 distinct P1 notes to working topic quizzes', () => {
  const topic = new Map();
  let current;
  for (const [,sub,bank,article] of html.matchAll(/<h4 class="sub" id="(qb[^"]+)"|<h3 class="sec" id="(qb10|qb13)"|<article class="qa" id="(qb[^"]+)"/g)) {
    if (article) topic.set(article, current);
    else current = sub || bank;
  }
  const pool = Object.entries(modules).flatMap(([modId, items]) =>
    items.map((item, origIdx) => ({modId, origIdx, item})));
  assert.equal(studyPlan.length, 60);
  const visited = new Set();
  let attempts = 0;
  for (const [i, day] of studyPlan.entries()) {
    const label = 'day ' + (i+1);
    assert.ok(day.title.trim() && day.task.trim() && day.check.trim(), label);
    assert.equal(Boolean(day.notes), i < 49 && (i+1) % 7 !== 0, label);
    const revision = 120 - day.quizMinutes - day.writingMinutes;
    assert.ok(revision >= 15 && day.quizMinutes >= day.count * 0.75, label);
    if (day.notes) assert.equal(revision, 15 + 50);
    let notes;
    if (day.notes) {
      notes = day.notes;
      assert.equal(notes.length, 4);
      for (const id of notes) {
        assert.ok(!visited.has(id), id);
        visited.add(id);
      }
    } else if (day.from === 'all') {
      assert.equal(visited.size, 168);
      notes = [...visited];
    } else {
      assert.ok(day.from.every(n => n > 0 && n <= i && studyPlan[n-1].notes), label);
      notes = day.from.flatMap(n => studyPlan[n-1].notes);
    }
    const ids = new Set(notes.map(id => {
      const mod = topic.get(id);
      assert.ok(modules[mod]?.length, label + ' ' + id);
      assert.notEqual(meta[mod].qbId, 'qb12');
      return mod;
    }));
    const sample = drawStudyQuiz(pool, ids, day.count, {}, list => list.slice());
    assert.equal(sample.length, day.count, label);
    assert.equal(new Set(sample).size, day.count, label);
    assert.ok(sample.every(q => ids.has(q.modId)), label);
    attempts += sample.length;
  }
  assert.equal(visited.size, 168);
  assert.equal(attempts, 860);
});

test('plan quizzes alternate topics, preferring unseen items then mistakes in each topic', () => {
  const entry = (modId, origIdx) => ({modId,origIdx,item:{a:0}});
  const pool = [entry('A',0), entry('A',1), entry('A',2), entry('B',0), entry('C',0)];
  const drawn = drawStudyQuiz(pool, ['A','B'], 4, {A:{0:0,1:2}}, list => list.slice());
  assert.deepEqual(Array.from(drawn), [pool[2],pool[3],pool[1],pool[0]]);
});

const index = runInNewContext(readFileSync(require.resolve('../exam-index.js'),'utf8')+';examIndex');

test('roadmap references link all 15 rows to existing study questions',()=>{
  const table=html.split('id="p4-gap-index"')[1].split('id="p4-bodies"')[0];
  const targets=Array.from(table.matchAll(/jumpToBank\('(qb[^']+)'\)/g),m=>m[1]);
  assert.equal(targets.length,15);
  assert.deepEqual(Object.keys(index.refs).sort(),targets.sort());
  for(const id of targets) assert.ok(html.includes('<article class="qa" id="'+id+'">'),id);
});

test('year and role filters must match the same reference',()=>{
  const rows=index.lookup('qb2-gap-q1','');
  assert.ok(index.match(rows,['2016','AP','all']));
  assert.ok(!index.match(rows,['2024','AP','all']));
  assert.ok(index.match(index.lookup('qb1-gap-q1',''),['2026','AP','BSCS']));
  assert.ok(index.match(index.lookup('other','২০২১-এ অনুরূপ'),['2021','all','all']));
  assert.ok(!index.match(index.lookup('other',''),['all','all','all']));
});
