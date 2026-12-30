(() => {
  const byId = id => document.getElementById(id);
  const library = byId('studyLibrary');
  const settings = byId('readerSettings');
  const query = byId('studyQuery');
  const filter = byId('studyFilter');
  const results = byId('studyResults');
  const saved = new Set(JSON.parse(localStorage.getItem('ame_bookmarks') || '[]'));
  const topics = new Map();
  const entries = [];
  const questions = [];
  let topic;

  // Walk in document order so irregular question IDs still belong to their heading.
  for (const node of document.querySelectorAll('#part3 h4.sub[id], #qb10, #qb13, #part3 article.qa')) {
    const isQuestion = node.matches('article');
    const title = (isQuestion ? node.querySelector('h5') : node)?.textContent.trim();
    if (!title) continue;
    if (!isQuestion) {
      topic = { node, title, questions: [] };
      topics.set(node.id, topic);
    }
    const entry = { node, title, topic, isQuestion };
    entries.push(entry);
    if (!isQuestion) continue;
    questions.push(entry);
    topic?.questions.push(entry);
    const button = document.createElement('button');
    button.className = 'save-question';
    function paint() {
      const selected = saved.has(node.id);
      button.textContent = selected ? '★ Saved' : '☆ Save';
      button.setAttribute('aria-pressed', selected);
    }
    button.onclick = () => {
      if (!saved.delete(node.id)) saved.add(node.id);
      localStorage.setItem('ame_bookmarks', JSON.stringify([...saved]));
      paint();
      refresh();
    };
    paint();
    const meta = node.querySelector('.meta-row') || node.querySelector('.qa-head');
    const note = document.createElement('button');
    note.className = 'save-question';
    const key = 'ame_note_' + node.id;
    function labelNote() {
      note.textContent = localStorage.getItem(key) ? '✎ নোট' : '+ নোট';
    }
    labelNote();
    note.onclick = () => {
      const editor = byId('noteBody');
      const dialog = byId('noteEditor');
      editor.value = localStorage.getItem(key) || '';
      dialog.onclose = () => {
        if (dialog.returnValue !== 'save') return;
        if (editor.value.trim()) localStorage.setItem(key, editor.value);
        else localStorage.removeItem(key);
        labelNote();
      };
      dialog.returnValue = '';
      dialog.showModal();
    };
    meta.append(button, note);
  }

  for (const link of document.querySelectorAll('#sb3 a')) {
    const group = topics.get(link.hash.slice(1));
    if (group) group.link = link;
  }
  for (const button of document.querySelectorAll('.sb-group > button')) {
    button.setAttribute('aria-expanded', 'true');
    button.onclick = () => button.setAttribute('aria-expanded', button.getAttribute('aria-expanded') !== 'true');
  }
  document.querySelectorAll('.sb-search').forEach(input => {
    input.addEventListener('input', () => {
      input.closest('aside').querySelectorAll('.sb-group > button').forEach(b => b.setAttribute('aria-expanded', 'true'));
    });
  });

  function refresh() {
    const counts = { weak:0, review:0, mastered:0, saved:0 };
    for (const {node} of questions) {
      if (node.dataset.conf) counts[node.dataset.conf]++;
      if (saved.has(node.id)) counts.saved++;
    }
    for (const button of document.querySelectorAll('#studyCounts button')) {
      button.querySelector('b').textContent = counts[button.dataset.list];
    }
    for (const {questions: items, link} of topics.values()) {
      if (!link || !items.length) continue;
      const done = items.filter(item => item.node.dataset.conf === 'mastered').length;
      link.dataset.done = done === items.length ? '✓' : done + '/' + items.length;
    }
  }
  document.addEventListener('click', e => {
    if (e.target.closest('.conf-btn')) refresh();
  });
  refresh();

  // Keep the last topic when returning to the dashboard.
  const lastId = localStorage.getItem('ame_resume');
  let current = entries.find(item => item.node.id === lastId);
  function resumeLabel() {
    byId('resumeTopic').textContent = current?.topic?.title || 'আজকের প্রস্তুতি';
    byId('resumeStudy').hidden = !current;
  }
  resumeLabel();
  function remember(entry) {
    if (!entry || current === entry) return;
    current = entry;
    localStorage.setItem('ame_resume', entry.node.id);
    resumeLabel();
  }
  // Study order is independent of a learner's self-assessment and bookmarks.
  // Stable question IDs, including the shared qb11 and qb13 numbering.
  // The two-hour plan is common to all roles. Extra recommendations go into P2.
  const bn = n => n.toLocaleString('bn-BD');
  const readingOrder = new Map();
  studyPlan.forEach((day, i) => day.notes?.forEach(id => {
    readingOrder.set(id, {day: i+1, order:readingOrder.size});
  }));
  const essentials = {
    '1-1':[1,2,3,6,9], '1-2':[1,2,3,4], '1-3':[1,2,4], '1-4':[1,2,3,4,6],
    '1-5':[1,2,3,4,7], '1-6':[1,2,3,4,5,6,7,10], '1-7':[1,2,3,4,9,11,12,14], '1-gap':[2,4],
    '2-1':[1,2,3,4,5,7], '2-2':[1,2,3,4,5,7,9,10,11,12], '2-3':[1,2,4,5,6,7,8],
    '2-4':[1,3], '2-5':[1], '2-6':[1,2,3,4,5,6], '2-7':[1,2,3,4,5],
    '2-8':[1,3,4,5,6], '2-9':[1,2,6,8,9,11], '2-10':[1,2,3], '2-gap':[1],
    '3-1':[1,2,3,4,5], '3-2':[1,2,4], '3-3':[1,8], '3-4':[1,2], '3-5':[1,3,4], '3-6':[1,2,4],
    '4-1':[1,3,4,5,6], '4-2':[1,2,5,6,7,8], '4-3':[1,2],
    '4-4':[2,3,4,5,6,7,8,9,11,13,14], '4-5':[1,2,6,8], '4-6':[1,2,5],
    '4-7':[3,4,7], '4-8':[1,2,4,6,8,9,10,15],
    '5-1':[2,3,4], '5-2':[1,2,4,6,7], '5-3':[1,2,3,7], '5-4':[1,2,4,5], '5-6':[2],
    '6-1':[2,3,9], '6-2':[1,2], '6-4':[1,3,5,7,10], '6-5':[5], '6-6':[1,3],
    '6-7':[1,2,4,5,6,12,13,15,16,20], '6-8':[1,3,5,6,7,8,10], '6-9':[1,4,6],
    '7-1':[1,3,6,8,10,11], '7-2':[1,2,3,4,5,6,7,8,9,10,12,14,15],
    '7-3':[1,2,3,4,5], '7-4':[1,2,3,5,9], '7-5':[1,2,6,7],
    '8-1':[1,2,3], '8-2':[3,4,13], '8-3':[1,6], '8-4':[1,2,3,4,8], '8-5':[2,3,7],
    '8-gap':[1,2,4], '8-ai':[1,2,3,4,5,6,7,8,9,10],
    '9-1':[2,4,5,8,10,11], '9-2':[1,2,3,5], '9-3':[1,6,10,14,15], '9-4':[1,2,3,10,11],
    '10':[1,3,5,6,7,8,13,15,19], '11':[1,2,3,4,5,11,12,13,14,15,16,17,18,19,20,22,23],
    '12-1':[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17],
    '12-2-1':[1,3], '12-2-2':[1,3], '12-2-3':[1,2,3,4], '12-2-4':[4,7],
    '12-2-5':[2,3], '12-2-6':[2,3], '12-3':[1,2,3,4,5,6],
    '13':[1,3,5,10,12,16,17], '14-1':[1,2,3,4,5,6,7], '14-2':[1,4],
    '14-3':[1,3], '14-4':[1,3,5,8], '14-gap':[1],
    '15-1':[1,2,3,4,7,9], '15-2':[3,4], '15-3':[1],
    '16-1':[1], '16-2':[1,3,4,6], '16-3':[1,2,3,4,5,7], '16-4':[1,2],
    '18-2':[2,5], '18-3':[1,3], '18-4':[3,4,5,6,9,10],
    '19-1':[1,5], '19-2':[3,4], '19-3':[1,2,3]
  };
  const focus = {
    all: [],
    ad: ['1','2','4','7','8','10','14','16'],
    ada: ['1','2','4','5','6','7','14'],
    petro: ['1','2','3','5','7','11','14','15','16','18','19'],
    so: ['1-6','4-5','6-8','6-9','7-1','9-1','10','12-2-1','12-2-2'],
    ap: ['7','9-3','11','14','15','16','19-1'],
    ane: ['2','4','6-5','6-7','9-1','9-4'],
    ame: ['3-5','3-6','5-2','5-3','6','17']
  };
  const post = byId('studyPost');
  post.value = localStorage.getItem('ame_post') || 'all';
  if (!post.value) post.value = 'all';
  const names = {P1:'আগে পড়ি', P2:'বাড়তি', P3:'পরে'};
  function markPriorities() {
    let first = 0;
    const areas = focus[post.value];
    for (const {node} of questions) {
      const [subject, number] = node.id.slice(2).split('-q');
      const specialized = areas.some(key => subject === key || subject.startsWith(key + '-'));
      const basic = essentials[subject]?.includes(Number(number)) || node.querySelector('.exam-tag');
      const scheduled = readingOrder.get(node.id);
      const level = scheduled ? 'P1' : (specialized || basic) ? 'P2' : 'P3';
      if (level === 'P1') first++;
      node.dataset.priority = level;
      let badge = node.querySelector('.study-priority');
      if (!badge) {
        badge = document.createElement('span');
        badge.className = 'study-priority';
        (node.querySelector('.meta-row') || node.querySelector('.qa-head')).prepend(badge);
      }
      badge.textContent = scheduled ? 'P1 · দিন ' + bn(scheduled.day) : level + ' · ' + names[level];
    }
    byId('priorityStart').textContent = 'P1 · ' + bn(first) + ' নোট';
  }
  post.onchange = () => {
    localStorage.setItem('ame_post', post.value);
    markPriorities();
  };
  markPriorities();
  const entryByNode = new Map(entries.map(entry => [entry.node, entry]));
  const visible = new IntersectionObserver(changes => {
    for (const change of changes) {
      if (scrollY > 60 && change.isIntersecting) remember(entryByNode.get(change.target));
    }
  }, {rootMargin:'-30% 0px -55% 0px'});
  entries.forEach(entry => visible.observe(entry.node));

  function clearOldAnchor() {
    if (location.hash) history.replaceState(null, '', location.pathname + location.search);
  }
  function jump(entry) {
    clearOldAnchor();
    library.close();
    showPart(3, true);
    if (document.body.classList.contains('filter-weak') && entry.node.dataset.conf !== 'weak') {
      byId('btnWeakFilter').click();
    }
    byId('part3Filter').value = 'all';
    setPart3Mode('all');
    updateModeLabel();
    remember(entry);
    entry.node.scrollIntoView({behavior:'instant'});
  }
  byId('resumeStudy').onclick = () => jump(current || entries[0]);
  byId('studyHome').onclick = () => {
    clearOldAnchor();
    showPart(3, true);
    window.scrollTo({top:0, behavior:'instant'});
  };

  function renderResults() {
    const term = query.value.trim().toLowerCase();
    const priority = Object.hasOwn(names, filter.value);
    byId('priorityHint').hidden = !priority;
    const matches = entries.filter(({node, title, isQuestion}) => {
      if (filter.value === 'saved' && (!isQuestion || !saved.has(node.id))) return false;
      if (priority && node.dataset.priority !== filter.value) return false;
      if (!priority && !['saved','all'].includes(filter.value) && node.dataset.conf !== filter.value) return false;
      return title.toLowerCase().includes(term);
    });
    if (filter.value === 'P1') {
      matches.sort((a,b) => readingOrder.get(a.node.id).order - readingOrder.get(b.node.id).order);
    }
    results.replaceChildren();
    if (!matches.length) results.textContent = 'এই তালিকায় কিছু পাওয়া যায়নি।';
    let offset = 0;
    function more() {
      for (const entry of matches.slice(offset, offset + 40)) {
        const button = document.createElement('button');
        const label = entry.isQuestion ? entry.node.querySelector('.study-priority').textContent : 'টপিক';
        button.textContent = label + ' · ' + entry.title;
        button.onclick = () => jump(entry);
        results.append(button);
      }
      offset += 40;
      if (offset < matches.length) {
        const next = document.createElement('button');
        next.textContent = 'আরও দেখুন ↓';
        next.onclick = () => { next.remove(); more(); };
        results.append(next);
      }
    }
    more();
    library.scrollTop = 0;
  }
  function openList(list) {
    filter.value = list;
    query.value = '';
    renderResults();
    library.showModal();
    query.focus();
  }
  query.oninput = filter.onchange = renderResults;
  byId('priorityStart').onclick = () => openList('P1');
  byId('aiStart').onclick = () => jump(entryByNode.get(byId('qb8-ai')));
  byId('findStudy').onclick = () => openList('all');
  byId('savedStudy').onclick = byId('dockSaved').onclick = () => openList('saved');
  document.querySelectorAll('#studyCounts button').forEach(button => {
    button.onclick = () => openList(button.dataset.list);
  });
  document.addEventListener('keydown', e => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k' && !document.querySelector('dialog[open]')) {
      e.preventDefault();
      openList('all');
    }
    if (e.key === 'Escape') document.querySelector('.sidebar.open')?.classList.remove('open');
  });

  byId('studyOptions').onclick = byId('dockOptions').onclick = () => settings.showModal();
  function updateModeLabel() {
    const active = settings.querySelectorAll('.active').length + Number(byId('part3Filter').value !== 'all');
    byId('studyOptions').textContent = (active ? 'Mode · ' + active : 'Study mode') + ' ▾';
    byId('dockOptions').textContent = active ? 'Mode · ' + active : 'Mode';
  }
  settings.onclose = updateModeLabel;
  function preservePosition(change) {
    const anchor = document.elementFromPoint(innerWidth * .65, innerHeight * .5);
    const top = anchor?.getBoundingClientRect().top;
    change();
    syncStickyMetrics();
    if (anchor?.getClientRects().length) {
      window.scrollBy({top:anchor.getBoundingClientRect().top - top, behavior:'instant'});
    }
  }
  byId('focusStudy').onclick = byId('exitFocus').onclick = () => {
    settings.close();
    document.querySelector('.sidebar.open')?.classList.remove('open');
    preservePosition(() => document.body.classList.toggle('reading'));
  };
  let size = Number(localStorage.getItem('ame_reading_size')) || 17;
  function resize(delta) {
    size = Math.min(24, Math.max(14, size + delta));
    document.documentElement.style.setProperty('--reading-size', size + 'px');
    localStorage.setItem('ame_reading_size', size);
  }
  resize(0);
  byId('smaller').onclick = () => resize(-1);
  byId('larger').onclick = () => resize(1);
  document.querySelectorAll('pre.diagram').forEach(diagram => {
    diagram.tabIndex = 0;
    diagram.title = 'বড় করে দেখুন / বন্ধ করুন';
    diagram.onclick = () => document.fullscreenElement ? document.exitFullscreen() : diagram.requestFullscreen?.();
    diagram.onkeydown = e => { if (e.key === 'Enter') diagram.click(); };
  });

  function initPlan() {
    const dialog = byId('lesson');
    const select = byId('lessonSelect');
    const done = byId('lessonDone');
    const advance = byId('continuePlan');
    const quiz = byId('lessonQuiz');
    const root = byId('dayPlanRoot');
    const completed = new Set(JSON.parse(localStorage.getItem('ame_technical_days_v1') || '[]'));
    const links = [];
    const entriesById = new Map(questions.map(entry => [entry.node.id, entry]));
    let index = 0;

    // Day completion is deliberate. Opening a question or missing a date never moves the plan.
    const firstPending = () => studyPlan.findIndex((_, i) => !completed.has(i));
    function updateProgress() {
      const next = firstPending();
      const n = completed.size;
      const percent = Math.round(n / studyPlan.length * 100) + '%';
      byId('percent').textContent = percent;
      byId('totalDone').textContent = bn(n) + '/৬০ দিন';
      byId('dashboard').style.setProperty('--done', percent);
      byId('planHeading').textContent = next < 0 ? '৬০ দিনের পড়া শেষ' : dayTitle(next);
      byId('openToday').textContent = next < 0 ? 'রিভিশন →' : 'আজকের পড়া →';
      links.forEach((button, i) => {
        button.classList.toggle('is-done', completed.has(i));
        button.classList.toggle('is-next', i === next);
        button.lastChild.textContent = completed.has(i) ? '✓' : i === next ? 'এখন' : '→';
        select.options[i].textContent = dayTitle(i) + (completed.has(i) ? ' ✓' : '');
      });
      done.checked = completed.has(index);
      advance.hidden = !done.checked || next < 0;
    }

    function dayTitle(i) {
      return 'দিন ' + bn(i + 1) + ' · ' + studyPlan[i].title;
    }
    studyPlan.forEach((day, i) => {
      select.add(new Option('', i));
      const row = document.createElement('button');
      row.type = 'button';
      row.innerHTML = '<small></small><span></span><b></b>';
      row.firstChild.textContent = bn(i + 1);
      row.querySelector('span').textContent = day.title;
      row.onclick = () => openDay(i);
      root.append(row);
      links.push(row);
    });

    const back = document.createElement('button');
    const backEnd = document.createElement('button');
    back.className = 'save-question plan-back';
    backEnd.className = 's-btn plan-back';
    function read(entry, dayIndex) {
      dialog.close();
      for (const button of [back, backEnd]) {
        button.textContent = '← দিন ' + bn(dayIndex + 1) + ' · রুটিনে ফিরি';
        button.onclick = () => openDay(dayIndex);
      }
      entry.node.querySelector('.qa-head').prepend(back);
      entry.node.append(backEnd);
      jump(entry);
    }

    function openDay(i) {
      index = i;
      const day = studyPlan[i];
      select.value = String(i);
      byId('previousDay').disabled = i === 0;
      byId('nextDay').disabled = i === studyPlan.length - 1;
      byId('lessonTitle').textContent = day.title;
      byId('checkWriting').open = false;
      byId('writingTask').textContent = day.task;
      byId('writingCheck').textContent = day.check;
      const notes = byId('lessonNotes');
      notes.replaceChildren();
      // Review days reuse the lessons in the same week or a named set of earlier days.
      const sources = day.notes ? [day] : day.from === 'all'
        ? studyPlan.filter(d => d.notes) : day.from.map(n => studyPlan[n - 1]);
      const modules = new Set(sources.flatMap(d => d.notes.map(id => entriesById.get(id).topic.node.id)));
      let recall;
      if (day.notes) {
        const revisit = [i - 1, i - 7].filter(n => studyPlan[n]?.notes);
        recall = '১৫ মিনিট · ' + (revisit.length
          ? 'দিন ' + revisit.map(n => bn(n+1)).join(' ও ') + ' থেকে মনে করে মূল পয়েন্ট বলো।'
          : i === 0 ? 'কী কী জানো, না দেখে লেখো।' : 'গত সপ্তাহের ভুল মনে করো।');
        recall += ' এরপর ৫০ মিনিটে এই চারটি নোটের মূল ধারণা ও উদাহরণ পড়ো।';
        day.notes.forEach((id, j) => {
          const entry = entriesById.get(id);
          const button = document.createElement('button');
          button.type = 'button';
          button.innerHTML = '<b></b><span></span>';
          button.firstChild.textContent = bn(j+1);
          button.lastChild.textContent = entry.title;
          button.title = entry.title;
          button.onclick = () => read(entry, i);
          notes.append(button);
        });
      } else {
        const revision = 120 - day.quizMinutes - day.writingMinutes;
        recall = bn(revision) + ' মিনিট · ' + (i < 49
          ? 'গত ছয় দিনের বাকি পড়া ও ভুল আগে দেখো। একটি বিষয় আটকে গেলে Weak চিহ্ন দাও।'
          : 'শুধু ভুল, সূত্র আর দুর্বল অংশ মিলিয়ে দেখো। আজ নতুন নোট নেই।');
        if (day.from !== 'all') {
          for (const n of day.from) {
            const button = document.createElement('button');
            button.type = 'button';
            button.textContent = dayTitle(n-1);
            button.onclick = () => openDay(n-1);
            notes.append(button);
          }
        }
      }
      notes.classList.toggle('review-links', !day.notes);
      byId('lessonRecall').textContent = recall;
      byId('writingTime').textContent = bn(day.writingMinutes) + ' মিনিট · ইংরেজিতে লিখে উত্তর মেলাও';
      quiz.textContent = bn(day.quizMinutes) + ' মিনিট · ' + bn(day.count) + ' MCQ ও ভুল দেখা →';
      quiz.onclick = () => {
        dialog.close();
        window.openStudyQuiz(i + 1, modules, day.count, () => openDay(i));
      };
      updateProgress();
      if (!dialog.open) dialog.showModal();
      dialog.scrollTop = 0;
    }

    done.onchange = () => {
      if (done.checked) { completed.add(index); Progress.activity(); }
      else completed.delete(index);
      localStorage.setItem('ame_technical_days_v1', JSON.stringify([...completed]));
      window.dispatchEvent(new Event('studychange'));
      updateProgress();
    };
    byId('openToday').onclick = () => openDay(firstPending() < 0 ? 59 : firstPending());
    byId('allDays').onclick = () => {
      clearOldAnchor();
      showPart(4, true);
      byId('p4-dayplan').scrollIntoView({behavior:'instant'});
    };
    select.onchange = () => openDay(Number(select.value));
    advance.onclick = () => openDay(firstPending());
    byId('previousDay').onclick = () => openDay(index - 1);
    byId('nextDay').onclick = () => openDay(index + 1);
    updateProgress();
  }
  initPlan();

  // Stories share the same in-page navigation and filters as question search.
  function initStories(chapters) {
    const dialog = byId('storyBook');
    const page = dialog.querySelector('.story-page');
    const select = byId('storySelect');
    const scenes = byId('storyScenes');
    const number = n => n.toLocaleString('bn-BD');
    const back = document.createElement('button');
    back.className = 'story-back s-btn';
    back.textContent = '← গল্পে ফিরুন';
    const key = 'ame_story_chapter';
    const savedIndex = Number(localStorage.getItem(key));
    let index = chapters[savedIndex] ? savedIndex : 0;

    function label() {
      byId('storyResume').textContent = 'পর্ব ' + number(index + 1) + ' · ' + chapters[index].title;
    }
    function openChapter(i) {
      back.remove();
      index = i;
      const chapter = chapters[i];
      select.value = i;
      byId('storyNumber').textContent = 'নীলার বৃত্তি  ·  পর্ব ' + number(i + 1) + ' / ' + number(chapters.length);
      byId('storyTitle').textContent = chapter.title;
      byId('storyIntro').textContent = chapter.intro;
      scenes.replaceChildren();
      for (const scene of chapter.scenes) {
        const entry = entryByNode.get(byId(scene.target));
        const section = document.createElement('section');
        const heading = document.createElement('h3');
        heading.textContent = scene.heading;
        section.append(heading);
        for (const text of scene.text) {
          const paragraph = document.createElement('p');
          paragraph.textContent = text;
          section.append(paragraph);
        }
        const link = document.createElement('button');
        link.className = 'story-topic';
        const topicTitle = entry.isQuestion
          ? 'প্রশ্ন ' + number(Number(scene.target.split('-q')[1])) + ' দেখুন'
          : entry.title.replace('Exam-Gap Supplement: ', '');
        link.textContent = topicTitle + ' →';
        link.onclick = () => {
          const offset = page.scrollTop;
          dialog.close();
          if (entry.isQuestion) entry.node.querySelector('.qa-head').append(back);
          else entry.node.after(back);
          back.onclick = () => {
            dialog.showModal();
            page.scrollTop = offset;
            link.focus({preventScroll:true});
          };
          jump(entry);
        };
        section.append(link);
        scenes.append(section);
      }
      byId('storyQuestion').textContent = chapter.question;
      byId('storyAnswer').textContent = chapter.answer;
      byId('storyReveal').open = false;
      byId('storyPrev').disabled = !i;
      byId('storyNext').textContent = i + 1 === chapters.length ? 'গল্প শেষ ✓' : 'পরের পর্ব →';
      if (!dialog.open) dialog.showModal();
      page.scrollTop = 0;
      page.focus({preventScroll:true});
      localStorage.setItem(key, i);
      label();
    }

    chapters.forEach((chapter, i) => {
      select.add(new Option(number(i + 1) + ' · ' + chapter.subject, i));
      const button = document.createElement('button');
      button.className = 'story-entry';
      button.setAttribute('aria-haspopup', 'dialog');
      button.innerHTML = '<span>গল্পে শিখি</span><strong></strong><span aria-hidden="true">→</span>';
      button.querySelector('strong').textContent = chapter.title;
      button.onclick = () => openChapter(i);
      byId('qb' + (i + 1)).after(button);
    });
    select.onchange = () => openChapter(Number(select.value));
    byId('storyStart').onclick = () => openChapter(index);
    byId('storyClose').onclick = () => dialog.close();
    byId('storyPrev').onclick = () => openChapter(index - 1);
    byId('storyNext').onclick = () => {
      if (index + 1 < chapters.length) openChapter(index + 1);
      else dialog.close();
    };
    label();
  }
  initStories(studyStories);
  initPractice(questions, jump);
})();
