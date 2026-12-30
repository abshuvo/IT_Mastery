    /* ===== 5. INTERACTIVE MODULE-END MCQ ENGINE + PRELIMS MOCK SIMULATOR ===== */
    (function initMcqSystem() {
      const MCQ_DATA = window.IT_MCQ_DATA || {};
      const MCQ_META = window.IT_MCQ_META || {};
      const STORAGE_KEY = 'ame_mcq_progress_v1';
      const LETTERS = ['A', 'B', 'C', 'D'];

      const BANK_NAMES = {
        qb1: 'Bank 1 · Operating System',
        qb2: 'Bank 2 · Computer Network',
        qb3: 'Bank 3 · Digital Logic Design',
        qb4: 'Bank 4 · Computer Security',
        qb5: 'Bank 5 · Architecture & 8086',
        qb6: 'Bank 6 · Data Center, HW & Elec',
        qb7: 'Bank 7 · DBMS & SQL',
        qb8: 'Bank 8 · Big Data, Cloud & AI',
        qb9: 'Bank 9 · Web Technology',
        qb10: 'Bank 10 · Banking IT & Audit',
        qb11: 'Bank 11 · Programming, OOP & Algo',
        qb12: 'Bank 12 · Quant, English & GK',
        qb13: 'Bank 13 · Hybrid Concept + Math',
        qb14: 'Bank 14 · Software Eng & UML',
        qb15: 'Bank 15 · Code Output Tracing',
        qb16: 'Bank 16 · Advanced DSA & Coding',
        qb17: 'Bank 17 · Electronics & Comm Math',
        qb18: 'Bank 18 · Eng Math & Puzzles',
        qb19: 'Bank 19 · Compiler, TOC & 2026 Tech'
      };

      // Practice mix only. Each row sums to 100 and includes general questions.
      const subjects = [
        ['qb12'], ['qb2','qb4'], ['qb1','qb5','qb6'], ['qb11','qb15','qb16'],
        ['qb7','qb14'], ['qb8','qb9','qb19'], ['qb3','qb10','qb13','qb17','qb18']
      ];
      const practiceMix = {
        so:  [25, 20, 20, 10, 10,  5, 10],
        ap:  [25, 10, 10, 25, 20,  5,  5],
        ane: [25, 45, 10,  5,  5,  5,  5],
        ame: [25, 25, 30,  0,  5,  5, 10]
      };
      function drawMock(pool, scope, count) {
        const mix = scope.startsWith('post:') && practiceMix[scope.slice(5)];
        const random = shuffleArr(pool);
        if (!mix) return random.slice(0, count);
        const selected = subjects.flatMap((banks, i) =>
          random.filter(entry => banks.includes(entry.qbId)).slice(0, Math.round(count * mix[i] / 100))
        );
        return shuffleArr(selected);
      }
      const POST_BANKS = {
        petro: ['qb1','qb2','qb3','qb5','qb7','qb11','qb14','qb15','qb16','qb18','qb19'],
        ad:    ['qb1','qb2','qb3','qb4','qb7','qb8','qb10','qb15','qb16','qb17','qb18'],
        ada:   ['qb1','qb2','qb4','qb5','qb6','qb7','qb11','qb14']
      };

      function loadState() {
        try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}'); } catch (_) { return {}; }
      }
      function saveState(st) {
        Progress.save('mcq_progress_v1', st);
      }
      let mcqState = loadState(); // { [modId]: { [qIdx]: chosenOrigOptIdx } }

      function escHtml(s) {
        return String(s == null ? '' : s)
          .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
      }
      function fmtText(s) {
        // Escape HTML first, then convert inline backtick spans to <code>
        return escHtml(s).replace(/`([^`]+)`/g, '<code>$1</code>');
      }
      function shuffleArr(arr) {
        const a = arr.slice();
        for (let i = a.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          const t = a[i]; a[i] = a[j]; a[j] = t;
        }
        return a;
      }
      function fmtTime(sec) {
        const s = Math.max(0, Math.floor(sec));
        const m = Math.floor(s / 60);
        const r = s % 60;
        return String(m).padStart(2, '0') + ':' + String(r).padStart(2, '0');
      }

      // Compute global stats and update study-bar badge
      function updateGlobalMcqStats() {
        let total = 0, answered = 0, correct = 0, wrong = 0;
        Object.keys(MCQ_DATA).forEach(modId => {
          const list = MCQ_DATA[modId] || [];
          const st = mcqState[modId] || {};
          total += list.length;
          list.forEach((item, idx) => {
            if (st[idx] !== undefined && st[idx] !== null) {
              answered++;
              if (st[idx] === item.a) correct++;
              else wrong++;
            }
          });
        });
        const badge = document.getElementById('mcqGlobalStats');
        if (badge) {
          badge.textContent = `📝 MCQ: ${answered}/${total} (✓${correct})`;
          badge.title = `মোট MCQ: ${total} | উত্তর দেওয়া: ${answered} | সঠিক: ${correct} | ভুল: ${wrong} — ক্লিক করে Full Prelims Mock Test দিন!`;
        }
      }

      // Active per-module runtime state (mode, filter, order, exam timer, exam picks)
      const modRuntime = {};

      function getModStats(modId) {
        const list = MCQ_DATA[modId] || [];
        const st = mcqState[modId] || {};
        let c = 0, w = 0;
        list.forEach((item, idx) => {
          if (st[idx] !== undefined && st[idx] !== null) {
            if (st[idx] === item.a) c++;
            else w++;
          }
        });
        const net = +(c - w * 0.25).toFixed(2);
        return { total: list.length, answered: c + w, correct: c, wrong: w, left: list.length - c - w, net };
      }

      function updateModHeader(modId) {
        const box = document.getElementById('mcq-' + modId);
        if (!box) return;
        const s = getModStats(modId);
        const pill = box.querySelector('.mcq-stat-pill');
        if (pill) {
          const pct = s.total ? Math.round((s.correct / s.total) * 100) : 0;
          pill.textContent = `${s.total}টি MCQ · ✓ ${s.correct} · ✗ ${s.wrong} (${pct}%)`;
          pill.classList.toggle('done', s.answered === s.total && pct >= 70);
        }
      }

      function stopModTimer(modId) {
        const rt = modRuntime[modId];
        if (rt && rt.timerId) { clearInterval(rt.timerId); rt.timerId = null; }
      }

      function ensureRuntime(modId) {
        if (!modRuntime[modId]) {
          const list = MCQ_DATA[modId] || [];
          modRuntime[modId] = {
            mode: 'practice',      // 'practice' | 'exam'
            filter: 'all',         // 'all' | 'unanswered' | 'wrong'
            revealAll: false,
            order: list.map((_, i) => i),
            optOrders: list.map(() => shuffleArr([0, 1, 2, 3])),
            examPicks: {},         // temporary picks in exam mode before submit
            examSubmitted: false,
            examSeconds: list.length * 45,
            timerId: null
          };
        }
        return modRuntime[modId];
      }

      function renderModBody(modId) {
        const box = document.getElementById('mcq-' + modId);
        if (!box) return;
        const body = box.querySelector('.mcq-body');
        const list = MCQ_DATA[modId] || [];
        const rt = ensureRuntime(modId);
        const st = mcqState[modId] || {};
        const stats = getModStats(modId);

        let html = '';

        // 1. Toolbar
        html += `<div class="mcq-toolbar">
          <button type="button" class="mcq-tbtn ${rt.mode==='practice'?'active':''}" onclick="window.__mcqSetMode('${modId}','practice')">📖 Practice (Instant)</button>
          <button type="button" class="mcq-tbtn ${rt.mode==='exam'?'active':''}" onclick="window.__mcqSetMode('${modId}','exam')">⏱️ Prelims Exam (-0.25)</button>
          <span style="opacity:.3">|</span>
          <button type="button" class="mcq-tbtn ${rt.filter==='all'?'active':''}" onclick="window.__mcqSetFilter('${modId}','all')">সব (${list.length})</button>
          <button type="button" class="mcq-tbtn ${rt.filter==='unanswered'?'active':''}" onclick="window.__mcqSetFilter('${modId}','unanswered')">বাকি (${stats.left})</button>
          <button type="button" class="mcq-tbtn ${rt.filter==='wrong'?'active':''}" onclick="window.__mcqSetFilter('${modId}','wrong')">ভুল (${stats.wrong})</button>
          <button type="button" class="mcq-tbtn" onclick="window.__mcqShuffle('${modId}')">🔀 Shuffle</button>
          ${rt.mode==='practice' ? `<button type="button" class="mcq-tbtn ${rt.revealAll?'active':''}" onclick="window.__mcqToggleReveal('${modId}')">${rt.revealAll?'🙈 উত্তর লুকান':'👁️ সব উত্তর'}</button>` : ''}
          <button type="button" class="mcq-tbtn danger" onclick="window.__mcqReset('${modId}')">↺ রিসেট</button>
          <button type="button" class="mcq-tbtn" onclick="window.__mcqCollapse('${modId}')">▲ ভাঁজ</button>
          ${rt.mode==='exam' && !rt.examSubmitted ? `<span class="mcq-timer-badge" id="mcq-timer-${modId}">⏱ ${fmtTime(rt.examSeconds)}</span>` : ''}
        </div>`;

        // 2. Live Scorebar or Exam Scorecard
        if (rt.mode === 'exam' && rt.examSubmitted) {
          let ec = 0, ew = 0, es = 0;
          list.forEach((item, idx) => {
            const p = rt.examPicks[idx];
            if (p === undefined || p === null) es++;
            else if (p === item.a) ec++;
            else ew++;
          });
          const neg = +(ew * 0.25).toFixed(2);
          const net = +(ec - neg).toFixed(2);
          const pct = list.length ? Math.round((Math.max(0, net) / list.length) * 100) : 0;
          const passed = pct >= 60;
          html += `<div class="mcq-scorecard ${passed ? '' : 'fail'}">
            <h5>${passed ? '🎉 দারুণ! প্রিলি কাট-অফ পাস!' : '⚠️ আরও রিভিশন দরকার (লক্ষ্য ৬০%+)'} — নেট স্কোর: ${net} / ${list.length} (${pct}%)</h5>
            <div class="mcq-sc-grid">
              <div class="mcq-sc-box"><b>${ec}</b><span>সঠিক (+1)</span></div>
              <div class="mcq-sc-box"><b>${ew}</b><span>ভুল (-0.25)</span></div>
              <div class="mcq-sc-box"><b>${es}</b><span>স্কিপ (0)</span></div>
              <div class="mcq-sc-box"><b>-${neg}</b><span>নেগেটিভ কাটা</span></div>
              <div class="mcq-sc-box"><b>${net}</b><span>ফাইনাল স্কোর</span></div>
            </div>
          </div>`;
        } else {
          const progPct = list.length ? Math.round(((rt.mode === 'exam' ? Object.keys(rt.examPicks).length : stats.answered) / list.length) * 100) : 0;
          html += `<div class="mcq-scorebar">
            ${rt.mode === 'exam'
              ? `<span>📝 এক্সাম মোড চালু · উত্তর সিলেক্ট: <strong>${Object.keys(rt.examPicks).length} / ${list.length}</strong> (একই অপশনে পুনরায় ক্লিক করে স্কিপ করতে পারবেন)</span><span>নেগেটিভ: -0.25/ভুল</span>`
              : `<span>✓ সঠিক: <strong style="color:#16a34a">${stats.correct}</strong> · ✗ ভুল: <strong style="color:#dc2626">${stats.wrong}</strong> · বাকি: ${stats.left}</span><span>নেট (-0.25): <strong>${stats.net} / ${stats.total}</strong></span>`}
            <div class="mcq-prog-track"><div class="mcq-prog-fill" style="width:${progPct}%"></div></div>
          </div>`;
        }

        // 3. Filtered MCQ Items
        let shownCount = 0;
        rt.order.forEach((origIdx, displayPos) => {
          const item = list[origIdx];
          const chosen = rt.mode === 'exam' ? rt.examPicks[origIdx] : st[origIdx];
          const hasChosen = chosen !== undefined && chosen !== null;
          const isGraded = (rt.mode === 'practice' && (hasChosen || rt.revealAll)) || (rt.mode === 'exam' && rt.examSubmitted);

          if (rt.filter === 'unanswered' && hasChosen) return;
          if (rt.filter === 'wrong' && (!hasChosen || chosen === item.a)) return;
          shownCount++;

          let stateCls = '';
          if (isGraded && hasChosen) stateCls = chosen === item.a ? 'state-correct' : 'state-wrong';
          else if (!isGraded && hasChosen) stateCls = 'state-picked';

          const optOrder = rt.optOrders[origIdx] || [0, 1, 2, 3];
          const optsHtml = optOrder.map((origOptIdx, letterPos) => {
            let cls = 'mcq-opt';
            if (isGraded) {
              if (origOptIdx === item.a) cls += ' correct';
              else if (hasChosen && origOptIdx === chosen) cls += ' wrong';
            } else if (hasChosen && origOptIdx === chosen) {
              cls += ' selected';
            }
            const dis = (rt.mode === 'exam' && rt.examSubmitted) ? 'disabled' : '';
            return `<button type="button" class="${cls}" ${dis} onclick="window.__mcqPick('${modId}',${origIdx},${origOptIdx})">
              <span class="mcq-opt-key">${LETTERS[letterPos]}</span>
              <span>${fmtText(item.o[origOptIdx])}</span>
            </button>`;
          }).join('');

          const ansPos = optOrder.indexOf(item.a);
          const ansLetter = LETTERS[ansPos >= 0 ? ansPos : item.a];
          html += `<div class="mcq-item ${stateCls}">
            <div class="mcq-q-row">
              <span class="mcq-qnum">Q${displayPos + 1}</span>
              <div class="mcq-qtext">${fmtText(item.q)}</div>
            </div>
            <div class="mcq-opts">${optsHtml}</div>
            <div class="mcq-exp ${isGraded ? 'shown' : ''}">
              <strong class="exp-tag">✅ সঠিক উত্তর (${ansLetter}):</strong> ${fmtText(item.e)}
            </div>
          </div>`;
        });

        if (shownCount === 0) {
          html += `<p style="text-align:center;color:var(--muted);padding:16px 0;font-weight:600">এই ফিল্টারে কোনো প্রশ্ন নেই — "সব (${list.length})" বাটনে ক্লিক করুন।</p>`;
        }

        // 4. Exam Submit Bar
        if (rt.mode === 'exam' && !rt.examSubmitted) {
          html += `<div class="mcq-exam-footer">
            <span style="font-size:13px;color:var(--muted)">সিলেক্ট করা হয়েছে: <strong>${Object.keys(rt.examPicks).length} / ${list.length}</strong> টি</span>
            <button type="button" class="mcq-submit-btn" onclick="window.__mcqSubmitExam('${modId}')">✅ সাবমিট ও ফলাফল দেখুন</button>
          </div>`;
        } else if (rt.mode === 'exam' && rt.examSubmitted) {
          html += `<div class="mcq-exam-footer">
            <span style="font-size:13px;color:var(--muted)">ভুলগুলো দেখতে উপরের <strong>ভুল</strong> ফিল্টারে ক্লিক করুন।</span>
            <button type="button" class="mcq-hbtn primary" onclick="window.__mcqSetMode('${modId}','exam',true)">🔄 আবার এক্সাম দিন</button>
          </div>`;
        }

        body.innerHTML = html;
      }

      // Global handlers for inline module MCQs
      window.__mcqOpen = function (modId, mode) {
        const box = document.getElementById('mcq-' + modId);
        if (!box) return;
        const rt = ensureRuntime(modId);
        const wasOpen = box.classList.contains('open');
        if (mode === 'exam') {
          box.classList.add('open');
          window.__mcqSetMode(modId, 'exam', !wasOpen || rt.examSubmitted);
        } else {
          if (wasOpen && rt.mode === 'practice') {
            box.classList.remove('open');
            stopModTimer(modId);
            return;
          }
          box.classList.add('open');
          rt.mode = 'practice';
          stopModTimer(modId);
          renderModBody(modId);
        }
      };
      window.__mcqCollapse = function (modId) {
        const box = document.getElementById('mcq-' + modId);
        if (box) box.classList.remove('open');
        stopModTimer(modId);
      };
      window.__mcqSetMode = function (modId, mode, freshExam) {
        const rt = ensureRuntime(modId);
        const list = MCQ_DATA[modId] || [];
        stopModTimer(modId);
        rt.mode = mode;
        rt.filter = 'all';
        if (mode === 'exam') {
          if (freshExam || rt.examSubmitted || Object.keys(rt.examPicks).length === 0) {
            rt.examPicks = {};
            rt.optOrders = list.map(() => shuffleArr([0, 1, 2, 3]));
            rt.examSubmitted = false;
            rt.examSeconds = list.length * 45;
          }
          if (!rt.examSubmitted) {
            rt.timerId = setInterval(() => {
              rt.examSeconds--;
              const el = document.getElementById('mcq-timer-' + modId);
              if (el) el.textContent = '⏱ ' + fmtTime(rt.examSeconds);
              if (rt.examSeconds <= 0) {
                window.__mcqSubmitExam(modId);
              }
            }, 1000);
          }
        }
        renderModBody(modId);
      };
      window.__mcqSetFilter = function (modId, f) {
        const rt = ensureRuntime(modId);
        rt.filter = f;
        renderModBody(modId);
      };
      window.__mcqShuffle = function (modId) {
        const rt = ensureRuntime(modId);
        const list = MCQ_DATA[modId] || [];
        rt.order = shuffleArr(list.map((_, i) => i));
        rt.optOrders = list.map(() => shuffleArr([0, 1, 2, 3]));
        renderModBody(modId);
      };
      window.__mcqToggleReveal = function (modId) {
        const rt = ensureRuntime(modId);
        rt.revealAll = !rt.revealAll;
        renderModBody(modId);
      };
      window.__mcqPick = function (modId, origIdx, origOptIdx) {
        const rt = ensureRuntime(modId);
        if (rt.mode === 'exam') {
          if (rt.examSubmitted) return;
          if (rt.examPicks[origIdx] === origOptIdx) delete rt.examPicks[origIdx];
          else rt.examPicks[origIdx] = origOptIdx;
          renderModBody(modId);
        } else {
          if (!mcqState[modId]) mcqState[modId] = {};
          mcqState[modId][origIdx] = origOptIdx;
          Progress.track([[modId, origIdx, origOptIdx]]);
          saveState(mcqState);
          updateModHeader(modId);
          updateGlobalMcqStats();
          renderModBody(modId);
        }
      };
      window.__mcqSubmitExam = function (modId) {
        const rt = ensureRuntime(modId);
        if (rt.examSubmitted) return;
        stopModTimer(modId);
        Progress.track(Object.entries(rt.examPicks).map(([i,p]) => [modId,i,p]));
        rt.examSubmitted = true;
        // Persist exam answers into global progress so Wrong Bank tracks mistakes
        if (!mcqState[modId]) mcqState[modId] = {};
        Object.entries(rt.examPicks).forEach(([k, v]) => { mcqState[modId][k] = v; });
        saveState(mcqState);
        updateModHeader(modId);
        updateGlobalMcqStats();
        renderModBody(modId);
      };
      window.__mcqReset = function (modId) {
        stopModTimer(modId);
        delete mcqState[modId];
        saveState(mcqState);
        delete modRuntime[modId];
        updateModHeader(modId);
        updateGlobalMcqStats();
        renderModBody(modId);
      };

      // Initialize all 101 module header badges cleanly
      Object.keys(MCQ_DATA).forEach(modId => updateModHeader(modId));
      updateGlobalMcqStats();

      /* ===== GLOBAL PRELIMS MOCK TEST SIMULATOR ===== */
      let mockSession = null;
      let mockTimerId = null;

      function stopMockTimer() {
        clearInterval(sampleTimer);
        if (mockTimerId) { clearInterval(mockTimerId); mockTimerId = null; }
      }

      function gatherPool(scope) {
        const pool = [];
        Object.keys(MCQ_DATA).forEach(modId => {
          const meta = MCQ_META[modId] || {};
          const qbId = meta.qbId || modId.split('-')[0];
          const list = MCQ_DATA[modId] || [];
          const st = mcqState[modId] || {};
          const include =
            scope === 'all' ||
            scope === 'wrong' ||
            (scope.startsWith('post:') && (practiceMix[scope.slice(5)] || POST_BANKS[scope.slice(5)]?.includes(qbId))) ||
            qbId === scope;
          if (!include) return;
          list.forEach((item, idx) => {
            if (scope === 'wrong') {
              const p = st[idx];
              if (p === undefined || p === null || p === item.a) return;
            }
            pool.push({ modId, qbId, modTitle: meta.title || modId, origIdx: idx, item });
          });
        });
        return pool;
      }

      window.openMcqMock = function () {
        document.getElementById('mcqMockModal').classList.add('open');
        if (!mockSession || mockSession.stage === 'setup') renderMockSetup();
        else renderMockExam();
      };
      let returnToPlan;
      window.closeMcqMock = function () {
        document.getElementById('mcqMockModal').classList.remove('open');
        const resume = returnToPlan;
        returnToPlan = null;
        if (mockSession?.stage === 'result' && mockSession.scope.startsWith('day:')) {
          mockSession = null;
        }
        resume?.();
      };

      function renderMockSetup() {
        stopMockTimer();
        mockSession = { stage: 'setup' };
        const totalAll = Object.values(MCQ_DATA).reduce((s, a) => s + a.length, 0);
        const wrongCount = gatherPool('wrong').length;
        const bankOpts = Object.keys(BANK_NAMES).map(k => `<option value="${k}">${BANK_NAMES[k]}</option>`).join('');

        document.getElementById('mcqMockBody').innerHTML = `
          <div class="lab-card">
            <h4 style="margin-bottom:10px">⚙️ মক টেস্ট সেটআপ (মোট ${totalAll}টি MCQ রেডি)</h4>
            <div class="mock-setup-grid">
              <div class="mock-field">
                <label for="mockScope">সিলেবাস / পোস্ট বেছে নিন</label>
                <select id="mockScope" class="mock-select">
                  <option value="all">🏆 Full Syllabus (সব ১৯ ব্যাংক · ${totalAll} MCQs)</option>
                  <option value="post:petro">⛽ Petrobangla AP (BUET Core)</option>
                  <option value="post:ap">🏦 Bank AP (BIBM / DU)</option>
                  <option value="post:ad">🏛️ Bangladesh Bank AD (ICT)</option>
                  <option value="post:ane">🌐 ANE · Network</option>
                  <option value="post:ame">⚙️ AME / AE (IT) / AHE</option>
                  <option value="post:so">💼 SO (IT) / Officer (IT)</option>
                  <option value="post:ada">🗄️ ADA / ASA (DB &amp; SysAdmin)</option>
                  <option value="wrong">🔥 শুধু আগের ভুল করা প্রশ্ন (${wrongCount} টি)</option>
                  <optgroup label="নির্দিষ্ট ব্যাংক নির্বাচন করুন">${bankOpts}</optgroup>
                </select>
              </div>
              <div class="mock-field">
                <label for="mockCount">প্রশ্নের সংখ্যা</label>
                <select id="mockCount" class="mock-select">
                  <option value="20">২০টি MCQ (১৫ মিনিট — কুইক টেস্ট)</option>
                  <option value="40">৪০টি MCQ (৩০ মিনিট — ব্যাংক প্রিলি)</option>
                  <option value="60" selected>৬০টি MCQ (৪৫ মিনিট — ফুল মক)</option>
                  <option value="100">১০০টি MCQ (৭৫ মিনিট — ম্যারাথন মক)</option>
                </select>
              </div>
            </div>
            <p>Officer/SO, AP (Bank), ANE ও AME মকে ২৫% সাধারণ প্রশ্ন। অনুশীলনের জন্য এই বণ্টন বেছে নেওয়া হয়েছে। পরীক্ষায় বণ্টন বদলাতে পারে।</p>
            <div class="mock-checks">
              <label>ভুলে কাটবে <select id="mockNeg"><option>0</option><option selected>0.25</option><option>0.5</option><option>1</option></select></label>
              <label><input type="checkbox" id="mockTimed" checked> টাইমার চালু (৪৫ সেকেন্ড/প্রশ্ন)</label>
              <label><input type="checkbox" id="mockShufOpt" checked> অপশন শাফল</label>
            </div>
            <button type="button" class="mcq-submit-btn" onclick="window.__startMcqMock()">🚀 প্রিলি মক টেস্ট শুরু করুন</button>
          </div>`;
        const post = document.getElementById('studyPost').value;
        if (practiceMix[post] || POST_BANKS[post]) document.getElementById('mockScope').value = 'post:' + post;
      }

      window.__startMcqMock = function () {
        const scope = document.getElementById('mockScope').value;
        const reqCount = parseInt(document.getElementById('mockCount').value, 10) || 60;
        const neg = document.getElementById('mockNeg').value;
        const timed = document.getElementById('mockTimed').checked;
        const shufOpt = document.getElementById('mockShufOpt').checked;

        let pool = gatherPool(scope);
        if (pool.length === 0) {
          alert(scope === 'wrong' ? 'এখনো কোনো ভুল প্রশ্ন জমা হয়নি! আগে কিছু প্র্যাকটিস করুন।' : 'এই সিলেবাসে কোনো MCQ পাওয়া যায়নি।');
          return;
        }
        startMock(drawMock(pool, scope, reqCount), scope, neg, timed, shufOpt);
      };

      window.openStudyQuiz = function (day, modules, count, resume) {
        const scope = 'day:' + day;
        if (mockSession?.stage === 'exam') {
          if (mockSession.scope !== scope) {
            alert('আগের মকটি চলছে। আগে সেটি জমা দাও অথবা নতুন সেটআপ বেছে নাও।');
          }
          returnToPlan = resume;
          window.openMcqMock();
          return;
        }
        const pool = drawStudyQuiz(gatherPool('all'), modules, count, mcqState, shuffleArr);
        returnToPlan = resume;
        document.getElementById('mcqMockModal').classList.add('open');
        document.querySelector('#mcqMockModal .os-modal').scrollTop = 0;
        startMock(pool, scope, true, true, true);
      };

      window.practiceQuiz = function(modules, wrong = false) {
        if (mockSession?.stage === 'exam') return window.openMcqMock();
        const pool = gatherPool(wrong ? 'wrong' : 'all').filter(q => !modules || modules.includes(q.modId));
        if (!pool.length) return alert('এই সেটে এখনও প্রশ্ন নেই।');
        document.getElementById('mcqMockModal').classList.add('open');
        document.querySelector('#mcqMockModal .os-modal').scrollTop = 0;
        startMock(shuffleArr(pool).slice(0,10), wrong ? 'wrong' : modules ? 'topic' : 'quick', false, true, true);
      };

      // Estimate attention from the question nearest the centre of the visible modal.
      // Keep this separate from the wall-clock exam deadline.
      let sampleTimer, sampledAt;
      function measureVisibleQuestion() {
        const now = performance.now();
        const delta = Math.min(now - sampledAt, 1500);
        sampledAt = now;
        if (document.hidden || mockSession?.stage !== 'exam') return;
        const modal = document.querySelector('#mcqMockModal.open .os-modal');
        if (!modal) return;
        const rect = modal.getBoundingClientRect();
        const item = document.elementFromPoint(rect.x+rect.width/2,rect.y+rect.height/2)?.closest('[id^="mock-q-"]');
        if (!item) return;
        const i = Number(item.id.slice(7));
        mockSession.dwell[i] = (mockSession.dwell[i] || 0) + delta;
      }

      function startMock(pool, scope, neg, timed, shufOpt) {
        const questions = pool.map(entry => ({
          ...entry,
          optOrder: shufOpt ? shuffleArr([0, 1, 2, 3]) : [0, 1, 2, 3]
        }));

        mockSession = {
          stage: 'exam', started: Date.now(), flags: new Set(), dwell: {},
          scope, neg: neg === true ? 0.25 : Number(neg), timed,
          questions,
          picks: {},
          totalSeconds: questions.length * 45,
          secondsLeft: questions.length * 45,
          reviewFilter: 'all'
        };
        stopMockTimer();
        sampledAt = performance.now();
        sampleTimer = setInterval(measureVisibleQuestion, 1000);
        if (timed) {
          mockTimerId = setInterval(() => {
            if (!mockSession || mockSession.stage !== 'exam') { stopMockTimer(); return; }
            mockSession.secondsLeft = Math.max(0, mockSession.totalSeconds - Math.floor((Date.now() - mockSession.started)/1000));
            const tEl = document.getElementById('mockTimerDisplay');
            if (tEl) tEl.textContent = '⏱ ' + fmtTime(mockSession.secondsLeft);
            if (mockSession.secondsLeft <= 0) window.__submitMcqMock();
          }, 1000);
        }
        renderMockExam();
      }

      function renderMockExam() {
        const ms = mockSession;
        if (!ms || !ms.questions) return renderMockSetup();
        const qs = ms.questions;
        const isDone = ms.stage === 'result';

        let html = '';

        if (ms.scope.startsWith('day:')) {
          html += `<p class="quiz-day">দিন ${ms.scope.slice(4)} · টেকনিক্যাল · ${qs.length} MCQ</p>`;
        }
        // Top control bar
        if (!isDone) {
          const pickedCnt = Object.keys(ms.picks).length;
          html += `<div class="mcq-toolbar" style="position:sticky;top:0;z-index:10">
            <span>উত্তর দেওয়া হয়েছে: <strong>${pickedCnt} / ${qs.length}</strong></span>
            <button type="button" class="mcq-submit-btn" style="padding:6px 14px;font-size:13px" onclick="window.__submitMcqMock()">✅ সাবমিট করুন</button>
            <button type="button" class="mcq-tbtn" onclick="window.__abortMcqMock()">← নতুন সেটআপ</button>
            ${ms.timed ? `<span class="mcq-timer-badge" id="mockTimerDisplay">⏱ ${fmtTime(ms.secondsLeft)}</span>` : ''}
          </div>`;
        } else {
          // Compute full result + bank breakdown
          let c = 0, w = 0, sk = 0;
          const byBank = {};
          qs.forEach((qObj, idx) => {
            const p = ms.picks[idx];
            if (!byBank[qObj.qbId]) byBank[qObj.qbId] = { t: 0, c: 0, w: 0 };
            byBank[qObj.qbId].t++;
            if (p === undefined || p === null) sk++;
            else if (p === qObj.item.a) { c++; byBank[qObj.qbId].c++; }
            else { w++; byBank[qObj.qbId].w++; }
          });
          const negCut = ms.neg ? +(w * ms.neg).toFixed(2) : 0;
          const net = +(c - negCut).toFixed(2);
          const pct = qs.length ? Math.round((Math.max(0, net) / qs.length) * 100) : 0;
          const passed = pct >= 60;
          const usedSec = ms.used;

          const bankRows = Object.entries(byBank)
            .sort((a, b) => (a[1].c / a[1].t) - (b[1].c / b[1].t))
            .map(([qb, st]) => {
              const bp = Math.round((st.c / st.t) * 100);
              return `<tr><td>${BANK_NAMES[qb] || qb}</td><td>${st.c}/${st.t}</td><td>${st.w}</td><td><strong>${bp}%</strong></td></tr>`;
            }).join('');

          html += `<div class="mcq-scorecard ${passed ? '' : 'fail'}">
            <h5>${passed ? '🏆 অভিনন্দন! মক টেস্ট পাস!' : '⚠️ আরও প্র্যাকটিস দরকার (পাস মার্ক ৬০%)'} — নেট স্কোর: ${net} / ${qs.length} (${pct}%)</h5>
            <div class="mcq-sc-grid">
              <div class="mcq-sc-box"><b>${c}</b><span>সঠিক</span></div>
              <div class="mcq-sc-box"><b>${w}</b><span>ভুল</span></div>
              <div class="mcq-sc-box"><b>${sk}</b><span>স্কিপ</span></div>
              <div class="mcq-sc-box"><b>-${negCut}</b><span>নেগেটিভ</span></div>
              <div class="mcq-sc-box"><b>${fmtTime(usedSec)}</b><span>সময় লেগেছে</span></div>
            </div>
          </div>
          <details style="margin-bottom:14px">
            <summary style="cursor:pointer;font-weight:700;padding:6px 0">📊 ব্যাংক-ভিত্তিক দুর্বলতা বিশ্লেষণ (Weakest First)</summary>
            <table class="mock-bank-tbl"><thead><tr><th>ব্যাংক</th><th>সঠিক</th><th>ভুল</th><th>দক্ষতা</th></tr></thead><tbody>${bankRows}</tbody></table>
          </details>
          <div class="mcq-toolbar">
            <button type="button" class="mcq-tbtn ${ms.reviewFilter==='all'?'active':''}" onclick="window.__setMockFilter('all')">সব (${qs.length})</button>
            <button type="button" class="mcq-tbtn ${ms.reviewFilter==='wrong'?'active':''}" onclick="window.__setMockFilter('wrong')">ভুল (${w})</button>
            <button type="button" class="mcq-tbtn" onclick="window.__setMockFilter('flag')">⚑ (${ms.flags.size})</button>
            <button type="button" class="mcq-tbtn ${ms.reviewFilter==='skip'?'active':''}" onclick="window.__setMockFilter('skip')">স্কিপ (${sk})</button>
            <button type="button" class="mcq-hbtn primary" style="margin-left:auto" onclick="window.__abortMcqMock()">🔄 নতুন মক টেস্ট</button>
          </div>`;
        }

        // Quick question navigator dots
        html += '<div class="mock-nav-dots">' + qs.map((qObj, idx) => {
          const p = ms.picks[idx];
          let cls = 'mock-dot';
          if (isDone) {
            if (p !== undefined && p !== null) cls += (p === qObj.item.a ? ' correct' : ' wrong');
          } else if (p !== undefined && p !== null) {
            cls += ' picked';
          }
          return `<button type="button" class="${cls}" onclick="document.getElementById('mock-q-${idx}')?.scrollIntoView({behavior:'smooth',block:'center'})">${ms.flags.has(idx)?'⚑':''}${idx + 1}</button>`;
        }).join('') + '</div>';

        // Question list
        qs.forEach((qObj, idx) => {
          const p = ms.picks[idx];
          const hasP = p !== undefined && p !== null;
          if (isDone) {
            if (ms.reviewFilter === 'wrong' && (!hasP || p === qObj.item.a)) return;
            if (ms.reviewFilter === 'flag' && !ms.flags.has(idx)) return;
            if (ms.reviewFilter === 'skip' && hasP) return;
          }
          let stCls = '';
          if (isDone && hasP) stCls = p === qObj.item.a ? 'state-correct' : 'state-wrong';
          else if (!isDone && hasP) stCls = 'state-picked';

          const optsHtml = qObj.optOrder.map((origOptIdx, lPos) => {
            let cls = 'mcq-opt';
            if (isDone) {
              if (origOptIdx === qObj.item.a) cls += ' correct';
              else if (hasP && origOptIdx === p) cls += ' wrong';
            } else if (hasP && origOptIdx === p) {
              cls += ' selected';
            }
            return `<button type="button" class="${cls}" ${isDone?'disabled':''} onclick="window.__pickMockOpt(${idx},${origOptIdx})">
              <span class="mcq-opt-key">${LETTERS[lPos]}</span>
              <span>${fmtText(qObj.item.o[origOptIdx])}</span>
            </button>`;
          }).join('');

          const ansLetter = LETTERS[qObj.optOrder.indexOf(qObj.item.a)];
          html += `<div class="mcq-item ${stCls}" id="mock-q-${idx}">
            <div style="font-size:11.5px;color:var(--muted);margin-bottom:5px;font-weight:600">${escHtml(qObj.modTitle)}</div>
            <div class="mcq-q-row">
              <span class="mcq-qnum">Q${idx + 1}</span>
              ${isDone ? (ms.flags.has(idx)?'⚑':'') : `<button class="mcq-tbtn" aria-label="পরে দেখব" aria-pressed="${ms.flags.has(idx)}" onclick="toggleFlag(${idx})">${ms.flags.has(idx)?'⚑':'⚐'}</button>`}
              <div class="mcq-qtext">${fmtText(qObj.item.q)}</div>
            </div>
            <div class="mcq-opts">${optsHtml}</div>
            <div class="mcq-exp ${isDone ? 'shown' : ''}">
              <strong class="exp-tag">✅ সঠিক উত্তর (${ansLetter}):</strong> ${fmtText(qObj.item.e)}
            </div>
          </div>`;
        });

        if (!isDone) {
          html += `<div class="mcq-exam-footer">
            <span style="font-size:13px;color:var(--muted)">উত্তর দেওয়া হয়েছে: <strong>${Object.keys(ms.picks).length} / ${qs.length}</strong></span>
            <button type="button" class="mcq-submit-btn" onclick="window.__submitMcqMock()">✅ সাবমিট ও ফলাফল দেখুন</button>
          </div>`;
        }
        document.getElementById('mcqMockBody').innerHTML = html;
      }

      window.toggleFlag = function(i) {
        const flags = mockSession.flags;
        if (!flags.delete(i)) flags.add(i);
        renderMockExam();
      };
      window.__pickMockOpt = function (idx, origOptIdx) {
        if (!mockSession || mockSession.stage !== 'exam') return;
        measureVisibleQuestion();
        if (mockSession.picks[idx] === origOptIdx) delete mockSession.picks[idx];
        else mockSession.picks[idx] = origOptIdx;
        renderMockExam();
      };
      window.__submitMcqMock = function () {
        if (!mockSession || mockSession.stage !== 'exam') return;
        measureVisibleQuestion();
        stopMockTimer();
        mockSession.stage = 'result';
        mockSession.used = Math.round((Date.now()-mockSession.started)/1000);
        Progress.finish(mockSession);
        // Sync answered questions back into module progress
        mockSession.questions.forEach((qObj, idx) => {
          const p = mockSession.picks[idx];
          if (p !== undefined && p !== null) {
            if (!mcqState[qObj.modId]) mcqState[qObj.modId] = {};
            mcqState[qObj.modId][qObj.origIdx] = p;
            updateModHeader(qObj.modId);
          }
        });
        saveState(mcqState);
        updateGlobalMcqStats();
        renderMockExam();
        const modal = document.querySelector('#mcqMockModal .os-modal');
        if (modal) modal.scrollTo({ top: 0, behavior: 'smooth' });
      };
      window.__setMockFilter = function (f) {
        if (!mockSession) return;
        mockSession.reviewFilter = f;
        renderMockExam();
      };
      window.__abortMcqMock = function () {
        renderMockSetup();
      };
    })();
