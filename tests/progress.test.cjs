const {test} = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {runInNewContext} = require('node:vm');
const source = readFileSync(require.resolve('../progress.js'),'utf8');
const data = {qb1:[{a:1},{a:0},{a:3},{a:0}],qb2:[{a:0}]};
const ids = new Set(['qb1-q1']);
function setup() {
  const storage = Object.create({
    getItem(k){return this[k]??null;},
    setItem(k,v){if(v==='FULL') throw Error('quota'); this[k]=v;},
    removeItem(k){delete this[k];}
  });
  const api=runInNewContext(source+';Progress',{localStorage:storage,IT_MCQ_DATA:data,
    window:{dispatchEvent(){}},Event,Date});
  return {api,storage};
}

test('review intervals grow, Again repeats in ten minutes, Hard resets to tomorrow',()=>{
  const {api}=setup();
  const now=new Date(2026,2,7,18).getTime();
  let previous;
  for(const days of [3,7,15,30,60,90,90]){
    previous=api.schedule(previous,2,now);
    assert.equal(previous.days,days);
    assert.equal(previous.due,new Date(2026,2,7+days).getTime());
  }
  assert.equal(api.schedule(previous,1,now).days,1);
  assert.equal(api.schedule(previous,0,now).due-now,600000);
  assert.equal(api.schedule(null,3,now).days,7);
});

test('history preserves flags, skips, wrong counts, elapsed time and latest answers separately',()=>{
  const {api}=setup();
  const questions=data.qb1.map((item,origIdx)=>({modId:'qb1',origIdx,item}));
  const picks={0:0,1:0,3:1};
  const mock={questions,scope:'quick',neg:.25,used:40,flags:new Set([1]),picks,dwell:{1:5400}};
  api.finish(mock);
  const saved=api.read('history')[0];
  assert.equal(saved.answers[1][3],true);
  assert.equal(saved.answers[1][4],5);
  assert.equal(saved.answers[2][2],null);
  assert.equal(api.read('mistakes')['qb1:0'].count,1);
  picks[0]=1;
  api.finish(mock);
  assert.equal(api.read('mistakes')['qb1:3'].count,2);
  assert.equal(api.read('mistakes')['qb1:0'].count,1);
  const result=api.stats(data,{qb1:picks}).find(s=>s.id==='qb1');
  assert.equal(result.rate,2/3);
  assert.equal(result.tried,3);
  for(let i=0;i<51;i++) api.finish(mock);
  assert.equal(api.read('history').length,50);
});

test('study streak counts local days only once and resets after missing a day',()=>{
  const {api}=setup();
  for(const d of [3,3,4]) api.activity(new Date(2026,0,d));
  assert.equal(api.read('activity').count,2);
  api.activity(new Date(2026,0,6));
  assert.equal(api.read('activity').count,1);
});

test('backup round trip preserves unrelated keys, rejects malformed imports and rolls back quota failure',()=>{
  const {api,storage}=setup();
  storage.other='private';
  storage['ame_note_qb1-q1']='আমার নোট';
  api.save('bookmarks',['qb1-q1']);
  api.save('technical_days_v1',[1,2,59]);
  api.save('mcq_progress_v1',{qb1:{0:3}});
  api.save('cards',{'qb1-q1':{due:420,days:3}});
  api.track([['qb1',0,0]]);
  const file=api.snapshot(storage);
  assert.equal(file.entries.other,undefined);
  const entries=api.validate(file,data,ids);
  delete storage.ame_bookmarks;
  api.restore(storage,entries);
  assert.equal(storage.ame_bookmarks,'["qb1-q1"]');
  assert.equal(storage.other,'private');
  for(const invalid of [{other:'1'},{ame_technical_days_v1:'[60]'},{ame_mcq_progress_v1:'{"qb1":{"0":6}}'},
    {ame_history:'[null]'},{ame_bookmarks:'["missing"]'},{ame_cards:'bad'}]) {
    assert.throws(()=>api.validate({...file,entries:invalid},data,ids));
  }
  assert.throws(()=>api.restore(storage,{'ame_note_qb1-q1':'FULL'}),/quota/);
  assert.deepEqual(api.snapshot(storage),file);
});
