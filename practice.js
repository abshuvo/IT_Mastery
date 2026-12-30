function initPractice(questions, jump) {
  const {read, save} = Progress;
  const daily = document.getElementById('daily');
  const dialog = document.getElementById('practice');
  const bn = n => n.toLocaleString('bn-BD');
  const date = t => new Date(t).toLocaleDateString('bn-BD');
  const name = id => IT_MCQ_META[id].title;
  const examName = scope => {
    if (scope.startsWith('day:')) return 'দিন '+bn(Number(scope.slice(4)));
    const labels={quick:'দ্রুত কুইজ',topic:'টপিক কুইজ',wrong:'ভুলের খাতা',all:'পূর্ণ মক'};
    return labels[scope] || scope.replace('post:', '').toUpperCase();
  };
  const ids = new Set(questions.map(q=>q.node.id));
  let timer;
  function add(parent, tag, text, cls) {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text != null) el.textContent = text;
    parent.append(el);
    return el;
  }
  function button(parent, label, action, cls) {
    const el = add(parent,'button',label,cls);
    el.type = 'button';
    el.onclick = action;
    return el;
  }
  function select(parent, label, options) {
    const el = add(parent,'select');
    el.setAttribute('aria-label',label);
    for (const [k,v] of Object.entries(options)) el.add(new Option(v,k));
    return el;
  }
  const row = parent => add(parent,'div',null,'actions');
  function panel(title) {
    clearInterval(timer);
    dialog.replaceChildren();
    const bar = row(dialog);
    add(bar,'h2',title).id = 'practiceTitle';
    button(bar,'বন্ধ ×',()=>dialog.close());
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
    return add(dialog,'div',null,'pane');
  }
  dialog.onclose = () => clearInterval(timer);
  const stats = () => Progress.stats(IT_MCQ_DATA,read('mcq_progress_v1'));
  const weak = s => s.tried >= 3 && s.rate < .7;
  function quiz(modules, wrong) {
    dialog.close();
    window.practiceQuiz(modules,wrong);
  }
  function due(cards) {
    return questions.filter(q=>cards[q.node.id]?.due<=Date.now())
      .sort((a,b)=>cards[a.node.id].due-cards[b.node.id].due);
  }
  function target() {
    const t = read('target',{days:60,minutes:120,date:''});
    const now = new Date();
    const today = Progress.dayNumber(now);
    const left = t.date ? Date.parse(t.date)/86400000-today : t.days-(today-(t.start??today));
    const remaining = 60-read('technical_days_v1',[]).length;
    const minutes = Math.ceil(remaining*120/Math.max(1,left));
    const label = t.date || t.start ? left<0?'সময় শেষ':left===0?(t.date?'আজ পরীক্ষা':'শেষ দিন'):bn(left)+' দিন বাকি' : bn(t.days)+' দিনের লক্ষ্য';
    return {...t,left,remaining,minutesNeeded:minutes,label};
  }
  function render() {
    const all = stats();
    const misses = all.reduce((a,s)=>a+s.tried-s.correct,0);
    const total = all.reduce((a,s)=>a+s.tried,0);
    const queue = due(read('cards'));
    const t = target();
    daily.replaceChildren();
    const head = row(daily);
    const active = read('activity');
    const streak = active.day>=Progress.dayNumber(new Date())-1 ? active.count : 0;
    add(head,'strong','আজকের অনুশীলন'+(streak?' · টানা '+bn(streak)+' দিন':''));
    button(head,t.label+' · পরিকল্পনা',settings);
    const tools = row(daily);
    button(tools,'রিভিশন · '+bn(queue.length),()=>{
      const list = due(read('cards'));
      if (list.length) drill(list);
      else library('cards');
    },'primary');
    button(tools,'১০ MCQ',()=>quiz());
    button(tools,'মক পরীক্ষা',window.openMcqMock);
    button(tools,'লিখিত ও ভাইভা',()=>library('write'));
    const links = row(daily);
    button(links,'ভুল · '+bn(misses),mistakes);
    button(links,'ফলাফল'+(total?' · '+bn(Math.round(100*(total-misses)/total))+'%':''),analytics);
    button(links,'রিভিশন লাইব্রেরি',()=>library('all'));
    button(links,'ব্যাকআপ',backup);
    const worst = all.find(weak);
    if (worst) button(daily,'দুর্বল টপিক · '+name(worst.id)+' →',()=>quiz([worst.id]),'suggest');
  }
  function settings() {
    const t = target();
    const body = panel('পড়ার পরিকল্পনা');
    const form = add(body,'form');
    const field = (title,type,value) => {
      const input = add(add(form,'label',title),'input');
      input.type = type;
      input.value = value;
      return input;
    };
    const exam = field('পরীক্ষার তারিখ (ঐচ্ছিক)','date',t.date);
    const days = select(add(form,'label','তারিখ না দিলে সময়সীমা'),'দিন',
      {15:'১৫ দিন',30:'৩০ দিন',60:'৬০ দিন',90:'৯০ দিন'});
    days.value = t.days;
    const minutes = field('প্রতিদিন সময় (মিনিট)','number',t.minutes);
    minutes.min=1; minutes.max=1440; minutes.required=true;
    add(form,'button','পরিকল্পনা আপডেট','primary');
    form.onsubmit = e => {
      e.preventDefault();
      if (save('target',{start:Progress.dayNumber(new Date()),date:exam.value,days:+days.value,minutes:+minutes.value})) settings();
    };
    add(body,'h3',t.label+' · '+bn(t.remaining)+'টি পাঠ বাকি');
    if (t.left<=0 || !t.remaining) return;
    add(body,'p','সব পাঠ শেষ করতে দিনে প্রায় '+bn(t.minutesNeeded)+' মিনিট লাগবে। মূল ৬০টি পাঠের ক্রম একই থাকবে।');
    const available = Math.min(t.minutes,t.minutesNeeded);
    const blocks = Math.floor(available/120);
    add(body,'p','আজকের লক্ষ্য · '+bn(blocks)+'টি পূর্ণ পাঠ'+(available%120?' ও পরের পাঠের '+bn(available%120)+' মিনিট':''));
    if (available<t.minutesNeeded) add(body,'p','সময় কম। আগে P1 নোট, বাকি রিভিশন ও ভুল প্রশ্ন দেখুন।');
    const extra = t.minutes-available;
    if (extra>0) add(body,'p','বাড়তি '+bn(extra)+' মিনিট দুর্বল টপিক ও রিভিশনে দিন।');
    const done = read('technical_days_v1',[]);
    studyPlan.map((day,i)=>({day,i})).filter(x=>!done.includes(x.i)).slice(0,Math.ceil(available/120)).forEach(({day,i})=>{
      button(body,bn(i+1)+' · '+day.title,()=>{
        dialog.close();
        document.getElementById('openToday').click();
        const picker = document.getElementById('lessonSelect');
        picker.value = i;
        picker.dispatchEvent(new Event('change'));
      });
    });
  }

  function roadmap(parent) {
    const post=document.getElementById('studyPost');
    const controls=row(parent);
    const picker=post.cloneNode(true);
    picker.removeAttribute('id');
    picker.setAttribute('aria-label','প্রস্তুতির পদ');
    picker.value=post.value;
    controls.append(picker);
    picker.onchange=()=>{
      post.value=picker.value;
      post.dispatchEvent(new Event('change'));
      library('priority');
    };
    add(parent,'p','অ্যাপের নিজস্ব প্রস্তুতি তালিকা। অফিসিয়াল সিলেবাস দিয়ে যাচাই হয়নি।');
    const boxes=[...document.querySelectorAll('#part4 .pm-checklist input')]
      .filter(box=>post.value==='all'||box.closest('ul').dataset.group===post.value);
    if (!boxes.length) return;
    const checklist=add(parent,'details');
    const summary=add(checklist,'summary');
    function update(){
      summary.textContent='রোডম্যাপ · '+bn(boxes.filter(b=>b.checked).length)+' / '+bn(boxes.length)+' সম্পন্ন';
    }
    update();
    for(const box of boxes) {
      const label=add(checklist,'label');
      const input=add(label,'input');
      input.type='checkbox';
      input.checked=box.checked;
      const role=box.closest('ul').dataset.group.toUpperCase();
      label.append(' '+role+' · '+box.labels[0].textContent);
      input.onchange=()=>{
        box.checked=input.checked;
        box.dispatchEvent(new Event('change'));
        update();
      };
    }
  }

  function library(mode) {
    const body = panel('রিভিশন লাইব্রেরি');
    const filters = row(body);
    const type = select(filters,'ধরন',{all:'সব প্রশ্ন',cards:'ফ্ল্যাশকার্ড',write:'লিখিত',viva:'ভাইভা',quick:'শেষ রাত · মূল কথা',formula:'সূত্র',diff:'পার্থক্য',past:'সালযুক্ত প্রশ্ন',notes:'নোট ও বুকমার্ক',priority:'পদ অনুযায়ী P1 ও P2'});
    type.value = mode;
    const bank = select(filters,'বিষয়',{all:'সব বিষয়',...Object.fromEntries(studyStories.map((s,i)=>['qb'+(i+1),s.subject]))});
    const year = select(filters,'পরীক্ষার সাল',{all:'সব সাল'});
    const role = select(filters,'পরীক্ষার পদ',{all:'সব পদ'});
    const agency = select(filters,'প্রতিষ্ঠান বা পরীক্ষক',{all:'সব প্রতিষ্ঠান ও পরীক্ষক'});
    const search = add(filters,'input');
    search.type='search';
    search.placeholder='প্রশ্ন, টপিক বা সাল';
    const list = add(body,'div');
    const normalize = s => s.toLowerCase().replace(/[০-৯]/g,c=>'০১২৩৪৫৬৭৮৯'.indexOf(c));
    const references = new Map(questions.map(({node})=>{
      const tag=node.querySelector('.exam-tag')?.textContent || '';
      const rows=examIndex.lookup(node.id,tag);
      return [node.id,{rows,label:tag || rows.map(r=>r.join(' ')).join(' · ')}];
    }));
    const tuples=[...references.values()].flatMap(ref=>ref.rows);
    const facets=[year,role,agency];
    facets.forEach((input,i)=>{
      for(const value of [...new Set(tuples.map(r=>r[i]).filter(Boolean))].sort()) {
        input.add(new Option(value,value));
      }
    });
    const saved = new Set(read('bookmarks',[]));
    const cards = read('cards');
    function filter() {
      list.replaceChildren();
      const kind=type.value;
      facets.forEach(input=>input.hidden=kind!=='past');
      const matches=questions.filter(q=>{
        const {node,title,topic}=q;
        if (bank.value!=='all' && node.id.split('-')[0]!==bank.value) return false;
        const tag = references.get(node.id).label;
        if (!normalize(title+' '+topic.title+' '+tag).includes(normalize(search.value.trim()))) return false;
        switch(kind) {
          case 'formula': return node.querySelector('.formula');
          case 'quick': return node.querySelector('.one-line');
          case 'diff': return /compare|distinguish|difference|differen|\bvs\b|contrast|পার্থক্য/i.test(title);
          case 'past': return examIndex.match(references.get(node.id).rows,facets.map(input=>input.value));
          case 'notes': return saved.has(node.id)||localStorage.getItem('ame_note_'+node.id);
          case 'priority': return node.dataset.priority!=='P3';
          default: return true;
        }
      });
      if (kind==='past') add(list,'p','প্রশ্নের ট্যাগ ও রোডম্যাপের G1–G15 থেকে নেওয়া। অনুরূপ প্রশ্নও আছে। মূল প্রশ্নপত্র দিয়ে যাচাই করা হয়নি।');
      if(kind==='past') {
        const counts=new Map();
        for(const q of matches) counts.set(q.topic.title,1+(counts.get(q.topic.title)||0));
        for(const [title,n] of counts) add(list,'small',title+' · '+bn(n)+'টি ট্যাগযুক্ত প্রশ্ন');
      }
      if(kind==='priority') roadmap(list);
      const bar = row(list);
      add(bar,'strong',bn(matches.length)+'টি প্রশ্ন');
      if (!matches.length) return;
      const minutes=select(bar,'লিখিত সময়',{3:'৩ মিনিট',5:'৫ মিনিট',10:'১০ মিনিট',15:'১৫ মিনিট'});
      minutes.hidden=kind!=='write';
      button(bar,kind==='write'?'লিখুন':kind==='viva'?'বলুন':'কার্ড শুরু',()=>{
        const shuffled=matches.slice();
        for(let i=shuffled.length-1;i>0;i--){
          const j=Math.floor(Math.random()*(i+1));
          [shuffled[i],shuffled[j]]=[shuffled[j],shuffled[i]];
        }
        shuffled.sort((a,b)=>Number(!!cards[a.node.id])-Number(!!cards[b.node.id]));
        drill(shuffled.slice(0,10),kind==='write'?+minutes.value*60:kind==='viva'?60:0);
      },'primary');
      let offset=0;
      function more() {
        const chunk=matches.slice(offset,offset+20);
        for (const q of chunk) {
          const item=add(list,'section');
          const id=q.node.id;
          const tag=references.get(id).label;
          add(item,'small',[q.node.dataset.priority,q.topic.title,tag,cards[id]?'রিভিশন '+date(cards[id].due):''].filter(Boolean).join(' · '));
          button(item,q.title,()=>{dialog.close();jump(q);},'question');
          if (kind==='notes') add(item,'p',localStorage.getItem('ame_note_'+id));
          if (kind==='quick'||kind==='formula') {
            for(const line of q.node.querySelectorAll(kind==='quick'?'.one-line':'.formula')) {
              const copy=line.cloneNode(true);
              copy.querySelectorAll('sup').forEach(n=>n.prepend('^'));
              copy.querySelectorAll('sub').forEach(n=>n.prepend('_'));
              add(item,'p',copy.textContent.trim());
            }
          }
          button(item,'নিজে চেষ্টা',()=>drill([q],kind==='write'?+minutes.value*60:kind==='viva'?60:0));
        }
        offset+=chunk.length;
        if(offset<matches.length) button(list,'আরও দেখুন',e=>{e.currentTarget.remove();more();});
      }
      more();
    }
    type.onchange=role.onchange=agency.onchange=year.onchange=bank.onchange=search.oninput=filter;
    filter();
  }

  function drill(list,seconds=0) {
    let index=0;
    function show() {
      const body=panel(seconds===60?'ভাইভা':seconds?'লিখিত অনুশীলন':'ফ্ল্যাশকার্ড');
      const q=list[index];
      if (!q) {
        add(body,'h3','সেট শেষ · '+bn(index)+'টি প্রশ্ন');
        button(body,'লাইব্রেরি',()=>library('cards'));
        return;
      }
      add(body,'small',bn(index+1)+' / '+bn(list.length)+' · '+q.topic.title);
      add(body,'h3',q.title);
      if(seconds) {
        const clock=add(body,'strong');
        const end=Date.now()+seconds*1000;
        const tick=()=>{
          const left=Math.max(0,Math.ceil((end-Date.now())/1000));
          clock.textContent=left?'বাকি '+bn(left)+' সেকেন্ড':'সময় শেষ · উত্তর মেলান';
          if (!left) clearInterval(timer);
        };
        timer=setInterval(tick,500); tick();
        if(seconds>60) add(body,'textarea').placeholder='এখানে বা খাতায় লিখুন। এই খসড়া সেভ হবে না।';
      }
      button(body,'উত্তর মেলান',e=>{
        clearInterval(timer);
        e.currentTarget.remove();
        const actions=row(body);
        const cards=read('cards');
        ['আবার','কঠিন','ভালো','সহজ'].forEach((label,grade)=>{
          const next=Progress.schedule(cards[q.node.id],grade);
          button(actions,label+' · '+(grade?bn(next.days)+' দিন':'১০ মিনিট'),()=>{
            const current=read('cards');
            current[q.node.id]=next;
            if(save('cards',current)){Progress.activity();index++;show();}
          });
        });
        for (const answer of q.node.querySelectorAll('.ans-bn,.ans-en')) {
          const copy=answer.cloneNode(true);
          copy.querySelectorAll('[id]').forEach(el=>el.removeAttribute('id'));
          copy.querySelectorAll('button').forEach(el=>el.remove());
          body.append(copy);
        }
      },'primary');
    }
    show();
  }

  function mistakes() {
    const body=panel('ভুলের খাতা');
    const state=read('mcq_progress_v1');
    const log=read('mistakes');
    const rows=[];
    for(const [m,items] of Object.entries(IT_MCQ_DATA)) items.forEach((item,i)=>{
      const pick=state[m]?.[i];
      const wrong=pick!=null && item.a!==pick;
      const record=log[m+':'+i];
      if (wrong || record) rows.push({m,item,wrong,record,pick:record?.pick??pick});
    });
    rows.sort((a,b)=>Number(b.wrong)-Number(a.wrong)||(b.record?.at||0)-(a.record?.at||0));
    const active=rows.filter(x=>x.wrong).length;
    add(body,'p','এখন ভুল '+bn(active)+' · ইতিহাসে মোট '+bn(rows.length)+'টি প্রশ্ন। নতুন ভুল থেকে তারিখ ও সংখ্যা রাখা হয়।');
    if(active) button(body,'ভুল থেকে সর্বোচ্চ ১০টি MCQ',()=>quiz(null,true),'primary');
    for(const {m,item,wrong,record,pick} of rows) {
      const section=add(body,'details');
      add(section,'summary',(wrong?'ভুল · ':'আগের ভুল · ')+item.q);
      add(section,'small',name(m)+(record?' · '+date(record.at)+' · '+bn(record.count)+' বার':''));
      add(section,'p','শেষ ভুল · '+item.o[pick]);
      add(section,'strong','সঠিক · '+item.o[item.a]);
      add(section,'p',item.e);
    }
  }

  function analytics() {
    const body=panel('ফলাফল ও অগ্রগতি');
    const all=stats();
    const tried=all.filter(s=>s.tried);
    const low=tried.filter(weak);
    add(body,'p','প্রতি প্রশ্নের সর্বশেষ উত্তর ধরা হয়েছে। অন্তত ৩টি চেষ্টা ও ৭০% এর কম সঠিক হলে দুর্বল টপিক।');
    if(low.length) button(body,'দুর্বল টপিক থেকে অনুশীলন',()=>quiz(low.map(s=>s.id)),'primary');
    const history=read('history',[]);
    add(body,'h3','পরীক্ষার ইতিহাস · '+bn(history.length));
    if(!history.length) add(body,'p','মক বা কুইজ জমা দিলে এখানে সর্বশেষ ৫০টি ফলাফল থাকবে।');
    function score(h) {
      return h.answers.reduce((n,[m,i,p])=>n+(p===null?0:IT_MCQ_DATA[m][i].a===p?1:-h.penalty),0);
    }
    for (const [i,h] of history.entries()) {
      const card=add(body,'details');
      const prev=h.scope!=='topic' && history.slice(i+1).find(x=>x.scope===h.scope&&x.answers.length===h.answers.length&&x.penalty===h.penalty);
      const diff=prev?score(h)-score(prev):0;
      add(card,'summary',date(h.at)+' · '+examName(h.scope)+' · '+bn(score(h))+'/'+bn(h.answers.length)+(prev?' · আগের চেয়ে '+(diff>0?'+':'')+bn(diff):''));
      add(card,'p','সময় '+bn(h.seconds)+' সেকেন্ড · ভুলে কাটা '+bn(h.penalty)+' · প্রতি প্রশ্নের সময় আনুমানিক, স্ক্রিনের মাঝখানে থাকা প্রশ্ন ধরে।');
      card.ontoggle=()=>{
        if(!card.open) return;
        card.ontoggle=null;
        for(const [mod,idx,p,flag,t] of h.answers) {
          const q=IT_MCQ_DATA[mod][idx];
          const info=add(card,'section');
          add(info,'small',(flag?'⚑ ':'')+(p===null?'বাদ':p===q.a?'সঠিক':'ভুল')+' · '+bn(t||0)+' সেকেন্ড');
          add(info,'p',q.q);
          if(p!==null) add(info,'p','আপনার উত্তর · '+q.o[p]);
          add(info,'strong',q.o[q.a]);
          add(info,'p',q.e);
        }
      };
    }
    add(body,'h3','বিষয়ভিত্তিক প্রস্তুতি');
    const priority=questions.filter(q=>q.node.dataset.priority!=='P3');
    add(body,'p','নির্বাচিত পদের P1 ও P2 নোটের হিসাব। এটি অ্যাপের অনুশীলন তালিকা।');
    studyStories.forEach((story,i)=>{
      const bank='qb'+(i+1);
      const notes=priority.filter(q=>q.node.id.split('-')[0]===bank);
      const list=all.filter(s=>IT_MCQ_META[s.id].qbId===bank);
      const sum=key=>list.reduce((n,s)=>n+s[key],0);
      const d=add(body,'details');
      add(d,'summary',story.subject+' · '+(sum('tried')?bn(Math.round(100*sum('correct')/sum('tried')))+'%':'শুরু হয়নি'));
      add(d,'p','MCQ চেষ্টা '+bn(sum('tried'))+'/'+bn(sum('total'))+' · Mastered '+bn(notes.filter(q=>q.node.dataset.conf==='mastered').length)+'/'+bn(notes.length));
      for (const s of list) button(d,(weak(s)?'দুর্বল · ':'')+name(s.id)+' · সঠিক '+bn(s.correct)+'/'+bn(s.tried)+' →',()=>quiz([s.id]),'question');
    });
  }

  function backup() {
    const body=panel('ব্যাকআপ ও পুনরুদ্ধার');
    add(body,'p','এই ব্রাউজারের নোট, অগ্রগতি, সেটিংস ও পরীক্ষার ইতিহাস JSON ফাইলে রাখুন। ফাইলটি ব্যক্তিগত রাখুন।');
    button(body,'ব্যাকআপ ডাউনলোড',()=>{
      const data=Progress.snapshot(localStorage);
      const link=document.createElement('a');
      link.download='IT-Mastery-'+new Date().toISOString().slice(0,10)+'.json';
      link.href=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:'application/json'}));
      link.click();
      setTimeout(()=>URL.revokeObjectURL(link.href),30000);
    },'primary');
    add(body,'h3','ব্যাকআপ থেকে ফেরান');
    const file=add(body,'input');
    file.type='file'; file.accept='.json';
    const status=add(body,'p');
    status.setAttribute('role','status');
    file.onchange=async()=>{
      const source=file.files[0];
      if(!source) return;
      try {
        if(source.size>20000000) throw Error();
        const entries=Progress.validate(JSON.parse(await source.text()),IT_MCQ_DATA,ids);
        if(!confirm('এই ব্রাউজারের বর্তমান IT Mastery ডেটা বদলে ফাইলের ডেটা রাখা হবে। চালিয়ে যাবেন?')) return;
        Progress.restore(localStorage,entries);
        location.reload();
      } catch {
        status.textContent='ফাইলটি ফেরানো যায়নি। সঠিক ব্যাকআপ ও খালি স্টোরেজ আছে কি না দেখুন।';
      }
    };
  }

  for (const q of questions) {
    const meta=q.node.querySelector('.meta-row') || q.node.querySelector('.qa-head');
    button(meta,'কার্ড',()=>drill([q]),'save-question');
  }
  window.addEventListener('studychange',render);
  window.addEventListener('focus',render);
  setInterval(()=>{ if (!daily.contains(document.activeElement)) render(); },60000);
  render();
  if ('serviceWorker' in navigator && location.protocol!=='file:') {
    navigator.serviceWorker.register('./sw.js').catch(console.warn);
  }
}
