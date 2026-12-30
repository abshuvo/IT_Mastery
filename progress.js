// Persist small summaries separately from the existing last-answer map.
const Progress = (() => {
  const read = (name, fallback = {}) => JSON.parse(localStorage.getItem('ame_' + name) || 'null') ?? fallback;
  const dayNumber = date => Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000;
  function activity(date = new Date()) {
    const today = dayNumber(date);
    const last = read('activity', {day:-1,count:0});
    if (last.day !== today) save('activity',{day:today,count:last.day===today-1?last.count+1:1});
  }
  function save(name, value) {
    try {
      localStorage.setItem('ame_' + name, JSON.stringify(value));
      window.dispatchEvent(new Event('studychange'));
      return true;
    } catch {
      alert('স্টোরেজে জায়গা নেই। নতুন তথ্য সেভ হয়নি। আগে ব্যাকআপ নিন।');
      return false;
    }
  }

  function schedule(previous, grade, now = Date.now()) {
    const steps = [1, 3, 7, 15, 30, 60, 90];
    if (!grade) return {days:0, due:now + 600000};
    const days = steps.find(n => n >= steps[grade-1] && n > (grade === 1 ? 0 : previous?.days || 0)) || 90;
    const date = new Date(now);
    date.setDate(date.getDate() + days);
    date.setHours(0,0,0,0);
    return {days, due:date.getTime()};
  }

  function track(picks) {
    if (picks.some(([, ,p]) => p != null)) activity();
    const mistakes = read('mistakes');
    let changed = false;
    for (const [mod,i,p] of picks) {
      if (p == null || IT_MCQ_DATA[mod][i].a === p) continue;
      const key = mod + ':' + i;
      mistakes[key] = {count:(mistakes[key]?.count || 0)+1, at:Date.now(), pick:p};
      changed = true;
    }
    if (changed) save('mistakes', mistakes);
  }

  function finish(ms) {
    const answers = ms.questions.map(({modId,origIdx}, i) => [modId,origIdx,ms.picks[i] ?? null,ms.flags.has(i),Math.round((ms.dwell[i] || 0)/1000)]);
    track(answers);
    const history = read('history', []);
    history.unshift({scope:ms.scope, at:Date.now(), seconds:ms.used, penalty:ms.neg, answers});
    save('history', history.slice(0,50));
  }

  function stats(data, state) {
    return Object.entries(data).map(([id,list]) => {
      let tried = 0, correct = 0;
      list.forEach((q,i) => {
        const pick = state[id]?.[i];
        if (pick == null) return;
        tried++;
        if (pick === q.a) correct++;
      });
      return {id,total:list.length,tried,correct,rate:correct/(tried || 1)};
    }).sort((a,b) => a.rate-b.rate || b.tried-a.tried);
  }

  const keys = new Set('activity bookmarks technical_days_v1 qa_conf mcq_progress_v1 mistakes history cards target story_chapter reading_size resume post active_part selected_post lang_mode bg_theme post_checks'.split(' ').map(k=>'ame_'+k));
  const owned = k => keys.has(k) || /^ame_note_qb[\w-]+$/.test(k);
  function snapshot(storage) {
    return {app:'IT_Mastery', version:1, entries:Object.fromEntries(
      Object.keys(storage).filter(owned).map(k => [k, storage.getItem(k)]))};
  }

  function validate(file, data, ids) {
    const map = x => x && typeof x === 'object' && !Array.isArray(x);
    const number = n => Number.isSafeInteger(n) && n >= 0;
    const pick = n => number(n) && n < 4;
    const question = (m,i) => Object.hasOwn(data,m) && number(+i) && +i < data[m].length;
    const every = (x,fn) => map(x) && Object.entries(x).every(([k,v]) => fn(k,v));
    const check = ok => { if (!ok) throw Error('Invalid backup'); };
    check(file?.app === 'IT_Mastery' && file.version === 1 && map(file.entries) && Object.keys(file.entries).length);
    for (const [key,raw] of Object.entries(file.entries)) {
      check(owned(key) && typeof raw === 'string');
      if (key.startsWith('ame_note_')) { check(ids.has(key.slice(9))); continue; }
      const name = key.slice(4);
      if (['resume','post','active_part','selected_post','lang_mode'].includes(name)) {
        check(/^[\w-]{1,80}$/.test(raw)); continue;
      }
      const v = JSON.parse(raw);
      switch(name) {
        case 'technical_days_v1': check(Array.isArray(v) && v.every(n=>number(n)&&n<60)); break;
        case 'bookmarks': check(Array.isArray(v) && v.every(id=>ids.has(id))); break;
        case 'mcq_progress_v1': check(every(v,(m,list)=>Object.hasOwn(data,m) && every(list,(i,p)=>question(m,i)&&pick(p)))); break;
        case 'qa_conf': check(every(v,(id,c)=>ids.has(id)&&['weak','review','mastered'].includes(c))); break;
        case 'cards': check(every(v,(id,c)=>ids.has(id)&&number(c.due)&&number(c.days))); break;
        case 'history': check(Array.isArray(v) && v.length<=50 && v.every(h=>number(h.at)&&number(h.seconds)&&typeof h.scope==='string' &&
          [0,0.25,0.5,1].includes(h.penalty)&&Array.isArray(h.answers)&&h.answers.length&&h.answers.every(
            ([m,i,p,f,t])=>question(m,i)&&(p===null||pick(p))&&typeof f==='boolean'&&(t===null||number(t))))); break;
        case 'mistakes': check(every(v,(id,r)=>question(...id.split(':'))&&number(r.count)&&number(r.at)&&pick(r.pick))); break;
        case 'target': check(map(v)&&(v.start==null||number(v.start))&&(!v.date||/^\d{4}-\d\d-\d\d$/.test(v.date))&&[15,30,60,90].includes(v.days)&&number(v.minutes)&&v.minutes>0); break;
        case 'activity': check(number(v.day)&&number(v.count)); break;
        case 'story_chapter': check(number(v)&&v<19); break;
        case 'reading_size': check(number(v)&&v<=50); break;
        case 'post_checks': check(every(v,(k,x)=>/^[\w-]+$/.test(k)&&typeof x==='boolean')); break;
        case 'bg_theme': check(map(v)&&(v.type==='preset'?/^[\w-]+$/.test(v.name||''):v.type==='custom'&&/^#[a-f0-9]{6}$/i.test(v.hex))); break;
        default: check(false);
      }
    }
    return file.entries;
  }

  function restore(storage, entries) {
    const previous = snapshot(storage).entries;
    function replace(items) {
      Object.keys(storage).filter(owned).forEach(k=>storage.removeItem(k));
      for (const [k,v] of Object.entries(items)) storage.setItem(k,v);
    }
    try { replace(entries); } catch (err) { replace(previous); throw err; }
  }
  return {read,save,activity,dayNumber,schedule,track,finish,stats,snapshot,validate,restore};
})();
