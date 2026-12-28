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
    const percent = Math.round(100 * counts.mastered / questions.length) + '%';
    byId('percent').textContent = percent;
    byId('totalDone').textContent = counts.mastered + '/' + questions.length;
    byId('dashboard').style.setProperty('--done', percent);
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
    byId('resumeStudy').textContent = current ? 'আবার পড়ুন →' : 'পড়া শুরু করুন →';
  }
  resumeLabel();
  function remember(entry) {
    if (!entry || current === entry) return;
    current = entry;
    localStorage.setItem('ame_resume', entry.node.id);
    resumeLabel();
  }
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
    const matches = entries.filter(({node, title, isQuestion}) => {
      if (filter.value === 'saved' && (!isQuestion || !saved.has(node.id))) return false;
      if (!['saved','all'].includes(filter.value) && node.dataset.conf !== filter.value) return false;
      return title.toLowerCase().includes(term);
    });
    results.replaceChildren();
    if (!matches.length) results.textContent = 'এই তালিকায় কিছু পাওয়া যায়নি।';
    let offset = 0;
    function more() {
      for (const entry of matches.slice(offset, offset + 40)) {
        const button = document.createElement('button');
        button.textContent = (entry.isQuestion ? '' : 'টপিক · ') + entry.title;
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
})();
