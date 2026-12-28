const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { runInNewContext } = require('node:vm');

const html = readFileSync(require.resolve('../index.html'), 'utf8');
const data = readFileSync(require.resolve('../stories.js'), 'utf8');
const stories = runInNewContext(data + '\nstudyStories');
const ids = pattern => new Set(Array.from(html.matchAll(pattern), match => match[1]));
const banks = ids(/<h3 class="sec" id="(qb\d+)"/g);
const topics = ids(/<h4 class="sub" id="(qb[^"]+)"/g);
const questions = ids(/<article class="qa" id="(qb[^"]+)"/g);

test('each bank has a complete story and each topic has a scene', () => {
  assert.equal(stories.length, banks.size);
  const covered = new Set();
  stories.forEach((chapter, i) => {
    const bank = 'qb' + (i + 1);
    assert.ok(banks.has(bank));
    for (const field of ['subject', 'title', 'intro', 'question', 'answer']) {
      assert.ok(chapter[field].trim(), bank + ' missing ' + field);
    }
    assert.ok(chapter.scenes.length, bank);
    for (const {target, heading, text} of chapter.scenes) {
      assert.ok(heading.trim() && text.length && text.every(p => p.trim()), target);
      assert.ok(target.startsWith(bank + '-'), 'Wrong bank for ' + target);
      assert.ok(topics.has(target) || questions.has(target), 'Missing link ' + target);
      covered.add(target);
    }
  });
  assert.deepEqual([...topics].filter(id => !covered.has(id)), []);
});
