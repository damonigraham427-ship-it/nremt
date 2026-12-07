// ch-mainline.js — Mainline-style chapter pages for the Baseline book
// (Chapters 1-41): ch-mainline.html (the chapter test), ch-missed.html
// (redo the missed questions) and ch-correct.html (locked record).
// One shared script: the chapter comes from ?ch=N and the mode from the
// page file name. Question state lives in localStorage under
// 'nremt1-ch' + N as {v:1, presorted, resetTs, entries:{qid:{p, c, ts, qt}}, scroll}
// with qid = file name + '|' + index in file.
// Regular questions keep {question, choices, answer, explanation, source,
// topic, topic_n}. Converted questions carry format 'options-table',
// 'build-list', 'dd-sort' or 'dd-label' and no choices/answer; for them
// the entry's p holds the user's configuration (row picks, built order or
// per-item assignments) and c holds correctness. Format items are judged
// all-or-nothing, only when the Check answer button is pressed.
(function () {
  'use strict';
  var params = new URLSearchParams(location.search);
  var ch = parseInt(params.get('ch') || '1', 10);
  if (!(ch >= 1 && ch <= 41)) ch = 1;
  var path = location.pathname || '';
  var mode = 'main';
  if (path.indexOf('ch-missed') !== -1) mode = 'missed';
  else if (path.indexOf('ch-correct') !== -1) mode = 'correct';
  var KEY = 'nremt1-ch' + ch;
  var CUTOFF = Date.parse('2026-12-01T14:15:00Z');
  var SET_RE = /-set\d+\.json$/;


  var listEl = document.getElementById('ml-list'); var tabsEl = document.getElementById('ml-tabs'); var activeSection = null; var suppressScroll = false;
  var progressEl = document.getElementById('ml-progress');
  var titleEl = document.getElementById('ml-title');
  var allQuestions = [];
  var sessionJudged = {};

  // Styles for the new-format controls. They travel with this script, so
  // all three pages share them and the ?v= on the script tag busts the
  // cache for them too.
  var fmtStyle = document.createElement('style');
  fmtStyle.textContent = [
    '.ml-fmt{margin:4px 0 8px;}',
    '.ml-fmt-note{color:#475569;font-size:.9rem;margin:0 0 8px;}',
    '.ml-fmt-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:8px 0;}',
    '.ml-fmt-text{flex:1;min-width:140px;}',
    '.ml-fmt-btns{display:flex;gap:6px;flex:0 0 auto;}',
    '.ml-fmt-btns button.choice{width:auto;margin:0;padding:.45rem .8rem;font-size:.95rem;}',
    'button.choice.ml-picked{border-color:#2563eb;background:#dbeafe;}',
    '.ml-fmt-opts{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0;}',
    '.ml-fmt-opts button.choice{width:auto;margin:0;}',
    '.ml-fmt-order{margin:8px 0;padding-left:22px;}',
    '.ml-fmt-order li{margin:4px 0;}',
    '.ml-fmt-cap{font-weight:700;margin:12px 0 4px;}',
    '.ml-check{margin:10px 0 0;padding:.55rem 1rem;border-radius:8px;border:2px solid #111827;background:#fff;color:#0f172a;font-weight:600;font-size:1rem;cursor:pointer;}',
    '.ml-check:disabled{opacity:.45;cursor:default;}',
    '.ml-mini{margin:0 6px 8px 0;padding:.35rem .7rem;border-radius:8px;border:2px solid #cbd5e1;background:#fff;color:#0f172a;font-weight:600;font-size:.9rem;cursor:pointer;}',
    '.ml-mini:disabled{opacity:.45;cursor:default;}', '.ml-tabs{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0;}', '.ml-tab{padding:.55rem 1rem;border-radius:999px;border:2px solid #cbd5e1;background:#fff;color:#0f172a;font-weight:600;font-size:1rem;cursor:pointer;}', '.ml-tab[aria-selected="true"]{border-color:#111827;background:#111827;color:#fff;}', '.ml-tab:focus-visible{outline:3px solid #2563eb;outline-offset:2px;}'
  ].join('\n');
  document.head.appendChild(fmtStyle);


  function mulberry32(a) {
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      var t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function shuffled(arr, seed) {
    var a = arr.slice();
    var rnd = mulberry32(seed);
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(rnd() * (i + 1));
      var tmp = a[i]; a[i] = a[j]; a[j] = tmp;
    }
    return a;
  }
  function parseJSON(raw) {
    try { return JSON.parse(raw); } catch (e) { return null; }
  }
  function readState() {
    var st = parseJSON(localStorage.getItem(KEY));
    if (!st || typeof st !== 'object') st = {};
    if (!st.entries || typeof st.entries !== 'object') st.entries = {};
    return { v: 1, presorted: !!st.presorted, resetTs: st.resetTs || 0, entries: st.entries, scroll: st.scroll || 0 };
  }
  var state = readState();
  function saveState() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
  }
  function pruneState(byQid) {
    var changed = false;
    Object.keys(state.entries).forEach(function (qid) {
      var e = state.entries[qid];
      if (!e || !byQid[qid] || e.qt !== byQid[qid].question || (e.ts || 0) <= state.resetTs) {
        delete state.entries[qid];
        changed = true;
      }
    });
    if (changed) saveState();
  }
  // Presort: fold examHistory + lastAttempts exactly like topics.js
  // reloadState() (union by key+ts, numeric ts coerced to ISO text).
  function foldHistory() {
    var hist = {};
    var raw = parseJSON(localStorage.getItem('examHistory'));
    if (raw && typeof raw === 'object') {
      Object.keys(raw).forEach(function (key) {
        var arr = raw[key];
        if (Array.isArray(arr)) {
          arr.forEach(function (a) {
            if (a && typeof a.ts === 'number') a.ts = new Date(a.ts).toISOString();
          });
        }
        hist[key] = arr;
      });
    }
    var last = parseJSON(localStorage.getItem('lastAttempts'));
    if (Array.isArray(last)) {
      last.forEach(function (entry) {
        if (!entry || !entry.key) return;
        var rec = {};
        Object.keys(entry).forEach(function (k) { if (k !== 'key') rec[k] = entry[k]; });
        if (typeof rec.ts === 'number') rec.ts = new Date(rec.ts).toISOString();
        hist[entry.key] = hist[entry.key] || [];
        var exists = hist[entry.key].some(function (a) { return a && a.ts === rec.ts; });
        if (!exists) hist[entry.key].unshift(rec);
      });
    }
    return hist;
  }
  function newestAttempt(list) {
    if (!Array.isArray(list)) return null;
    var best = null, bestTs = -Infinity;
    list.forEach(function (a) {
      if (!a || !a.ts) return;
      var t = Date.parse(a.ts);
      if (isNaN(t)) return;
      if (ch === 1 && t < CUTOFF) return;
      if (t > bestTs) { bestTs = t; best = a; }
    });
    return best;
  }
  function presort(groups) {
    var hist = foldHistory();
    groups.forEach(function (group) {
      var fullNewest = newestAttempt(hist[group.file]);
      var topics = [];
      group.qs.forEach(function (q) { if (topics.indexOf(q.topic) === -1) topics.push(q.topic); });
      var topicNewest = {};
      topics.forEach(function (t) { topicNewest[t] = newestAttempt(hist[group.file + '#topic:' + t]); });
      group.qs.forEach(function (q, i) {
        var qid = group.file + '|' + i;
        if (state.entries[qid]) return;
        // Converted questions have no old-format answer to fold in; leave
        // them unanswered so they are taken in the new format.
        if (q.format) return;
        var cands = [];
        if (fullNewest) cands.push(fullNewest);
        if (topicNewest[q.topic]) cands.push(topicNewest[q.topic]);
        if (!cands.length) return;
        var eff = cands[0];
        for (var k = 1; k < cands.length; k++) {
          if (Date.parse(cands[k].ts) >= Date.parse(eff.ts)) eff = cands[k];
        }
        var missed = Array.isArray(eff.missed) ? eff.missed : [];
        var hit = null;
        for (var m = 0; m < missed.length; m++) {
          var en = missed[m];
          if (en && en.question === q.question && (!en.topic || en.topic === q.topic)) { hit = en; break; }
        }
        if (hit) {
          state.entries[qid] = { p: (hit.your == null ? null : hit.your), c: false, ts: Date.parse(eff.ts), qt: q.question };
        } else {
          state.entries[qid] = { p: q.answer, c: true, ts: Date.parse(eff.ts), qt: q.question };
        }
      });
    });
    state.presorted = true;
    saveState();
  }
  function judgedCount() { return Object.keys(state.entries).length; }
  function updateProgress(total) {
    if (progressEl) progressEl.textContent = 'Answered: ' + judgedCount() + ' of ' + total;
  }
  // ---- New-format questions -------------------------------------------
  // A format question has q.format ('options-table', 'build-list',
  // 'dd-sort' or 'dd-label') and no choices/answer. The entry's p holds
  // the user's configuration in the same shape as correctConfig(q):
  // options-table: one column index (0|1) per row; build-list: the option
  // indices in the order the user built them; dd-sort / dd-label: one
  // target/label index per item. Correctness is all-or-nothing.
  function isFormat(q) {
    return q.format === 'options-table' || q.format === 'build-list' ||
      q.format === 'dd-sort' || q.format === 'dd-label';
  }
  function correctConfig(q) {
    if (q.format === 'options-table') return (q.rows || []).map(function (r) { return r.answer; });
    if (q.format === 'build-list') return (q.order || []).slice();
    if (q.format === 'dd-sort') return (q.items || []).map(function (it) { return it.target; });
    if (q.format === 'dd-label') return (q.items || []).map(function (it) { return it.label; });
    return null;
  }
  // For the three one-pick-per-row formats: the row texts and the
  // option names to pick from.
  function assignSpec(q) {
    if (q.format === 'options-table') {
      return { rows: (q.rows || []).map(function (r) { return r.text; }), names: (q.columns && q.columns.length) ? q.columns : ['A', 'B'] };
    }
    if (q.format === 'dd-sort') return { rows: (q.items || []).map(function (it) { return it.text; }), names: q.targets || [] };
    if (q.format === 'dd-label') return { rows: (q.items || []).map(function (it) { return it.text; }), names: q.labels || [] };
    return null;
  }
  function configsEqual(a, b) {
    if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length) return false;
    for (var i = 0; i < a.length; i++) if (a[i] !== b[i]) return false;
    return true;
  }
  function validConfig(p, n) {
    return Array.isArray(p) && p.length === n && p.every(function (v) { return typeof v === 'number'; });
  }
  // Locked display of a format question: the correct configuration is
  // always shown, and the stored user configuration is shown too when it
  // differs (on the Correct page it cannot differ).
  function buildAssignLocked(q, lockedEntry, card, expl) {
    var spec = assignSpec(q);
    var correct = correctConfig(q);
    var user = validConfig(lockedEntry.p, spec.rows.length) ? lockedEntry.p : null;
    var wrap = document.createElement('div');
    wrap.className = 'ml-fmt';
    spec.rows.forEach(function (text, ri) {
      var row = document.createElement('div');
      row.className = 'ml-fmt-row';
      var t = document.createElement('span');
      t.className = 'ml-fmt-text';
      t.textContent = text;
      row.appendChild(t);
      var btns = document.createElement('span');
      btns.className = 'ml-fmt-btns';
      spec.names.forEach(function (name, ni) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'choice';
        btn.textContent = name;
        btn.disabled = true;
        if (ni === correct[ri]) btn.classList.add('correct');
        else if (user && ni === user[ri]) btn.classList.add('wrong');
        btns.appendChild(btn);
      });
      row.appendChild(btns);
      wrap.appendChild(row);
    });
    expl.hidden = false;
    card.appendChild(wrap);
  }
  function buildAssignInteractive(q, card, expl) {
    var spec = assignSpec(q);
    var picks = spec.rows.map(function () { return null; });
    var wrap = document.createElement('div');
    wrap.className = 'ml-fmt';
    var note = document.createElement('p');
    note.className = 'ml-fmt-note';
    note.textContent = q.format === 'options-table'
      ? 'Pick one column for each row, then check your answer.'
      : q.format === 'dd-sort'
        ? 'Assign each item to a group, then check your answer.'
        : 'Apply one label to each finding, then check your answer.';
    wrap.appendChild(note);
    var checkBtn = document.createElement('button');
    checkBtn.type = 'button';
    checkBtn.className = 'ml-check';
    checkBtn.textContent = 'Check answer';
    checkBtn.disabled = true;
    spec.rows.forEach(function (text, ri) {
      var row = document.createElement('div');
      row.className = 'ml-fmt-row';
      var t = document.createElement('span');
      t.className = 'ml-fmt-text';
      t.textContent = text;
      row.appendChild(t);
      var btns = document.createElement('span');
      btns.className = 'ml-fmt-btns';
      var rowBtns = [];
      spec.names.forEach(function (name, ni) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'choice';
        btn.textContent = name;
        btn.addEventListener('click', function () {
          picks[ri] = ni;
          rowBtns.forEach(function (x, xi) { x.classList.toggle('ml-picked', xi === ni); });
          checkBtn.disabled = picks.some(function (p) { return p === null; });
        });
        rowBtns.push(btn);
        btns.appendChild(btn);
      });
      row.appendChild(btns);
      wrap.appendChild(row);
    });
    checkBtn.addEventListener('click', function () {
      judgeFormat(q, picks.slice(), card);
    });
    wrap.appendChild(checkBtn);
    card.appendChild(wrap);
  }
  function buildBuildListLocked(q, lockedEntry, card, expl) {
    var options = q.options || [];
    var correct = correctConfig(q);
    var user = validConfig(lockedEntry.p, options.length) ? lockedEntry.p : null;
    var wrap = document.createElement('div');
    wrap.className = 'ml-fmt';
    function orderBlock(caption, seq, marks) {
      var cap = document.createElement('p');
      cap.className = 'ml-fmt-cap';
      cap.textContent = caption;
      wrap.appendChild(cap);
      seq.forEach(function (oi, pos) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'choice';
        btn.textContent = (pos + 1) + '. ' + options[oi];
        btn.disabled = true;
        btn.classList.add(marks ? (marks[pos] ? 'correct' : 'wrong') : 'correct');
        wrap.appendChild(btn);
      });
    }
    if (user && !configsEqual(user, correct)) {
      orderBlock('Your order:', user, user.map(function (oi, pos) { return oi === correct[pos]; }));
    }
    orderBlock('Correct order:', correct, null);
    expl.hidden = false;
    card.appendChild(wrap);
  }
  function buildBuildListInteractive(q, card, expl) {
    var options = q.options || [];
    var built = [];
    var wrap = document.createElement('div');
    wrap.className = 'ml-fmt';
    var note = document.createElement('p');
    note.className = 'ml-fmt-note';
    note.textContent = 'Tap the options in order to build the sequence, then check your answer.';
    wrap.appendChild(note);
    var cap = document.createElement('p');
    cap.className = 'ml-fmt-cap';
    cap.textContent = 'Your order:';
    wrap.appendChild(cap);
    var orderList = document.createElement('ol');
    orderList.className = 'ml-fmt-order';
    wrap.appendChild(orderList);
    var undoBtn = document.createElement('button');
    undoBtn.type = 'button';
    undoBtn.className = 'ml-mini';
    undoBtn.textContent = 'Undo last';
    undoBtn.disabled = true;
    var clearBtn = document.createElement('button');
    clearBtn.type = 'button';
    clearBtn.className = 'ml-mini';
    clearBtn.textContent = 'Clear';
    clearBtn.disabled = true;
    var checkBtn = document.createElement('button');
    checkBtn.type = 'button';
    checkBtn.className = 'ml-check';
    checkBtn.textContent = 'Check answer';
    checkBtn.disabled = true;
    var optBtns = [];
    var opts = document.createElement('div');
    opts.className = 'ml-fmt-opts';
    options.forEach(function (text, oi) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'choice';
      btn.textContent = text;
      btn.addEventListener('click', function () {
        if (built.indexOf(oi) >= 0 || built.length >= options.length) return;
        built.push(oi);
        btn.disabled = true;
        btn.classList.add('ml-picked');
        var li = document.createElement('li');
        li.textContent = text;
        orderList.appendChild(li);
        refresh();
      });
      optBtns.push(btn);
      opts.appendChild(btn);
    });
    function refresh() {
      undoBtn.disabled = built.length === 0;
      clearBtn.disabled = built.length === 0;
      checkBtn.disabled = built.length !== options.length;
    }
    undoBtn.addEventListener('click', function () {
      var oi = built.pop();
      if (oi === undefined) return;
      optBtns[oi].disabled = false;
      optBtns[oi].classList.remove('ml-picked');
      if (orderList.lastChild) orderList.removeChild(orderList.lastChild);
      refresh();
    });
    clearBtn.addEventListener('click', function () {
      built = [];
      optBtns.forEach(function (b) { b.disabled = false; b.classList.remove('ml-picked'); });
      while (orderList.firstChild) orderList.removeChild(orderList.firstChild);
      refresh();
    });
    checkBtn.addEventListener('click', function () {
      judgeFormat(q, built.slice(), card);
    });
    wrap.appendChild(opts);
    wrap.appendChild(undoBtn);
    wrap.appendChild(clearBtn);
    wrap.appendChild(checkBtn);
    card.appendChild(wrap);
  }
  // A format question with no usable data cannot be answered; show the
  // stem and explanation only.
  function buildFormatBody(q, lockedEntry, card, expl) {
    var spec = assignSpec(q);
    var usable = q.format === 'build-list'
      ? (q.options || []).length > 0 && (q.order || []).length === (q.options || []).length
      : spec && spec.rows.length > 0 && spec.names.length > 0;
    if (!usable) {
      var note = document.createElement('p');
      note.className = 'ml-fmt-note';
      note.textContent = 'This question could not be displayed.';
      card.appendChild(note);
      expl.hidden = false;
      return;
    }
    if (lockedEntry) {
      if (q.format === 'build-list') buildBuildListLocked(q, lockedEntry, card, expl);
      else buildAssignLocked(q, lockedEntry, card, expl);
    } else if (q.format === 'build-list') {
      buildBuildListInteractive(q, card, expl);
    } else {
      buildAssignInteractive(q, card, expl);
    }
  }
  function judgeFormat(q, picked, card) {
    var correct = configsEqual(picked, correctConfig(q));
    var entry = { p: picked, c: correct, ts: Date.now(), qt: q.question };
    state.entries[q.qid] = entry;
    saveState();
    sessionJudged[q.qid] = true;
    updateProgress(allQuestions.length);
    card.replaceWith(buildCard(q, entry));
  }
  function buildCard(q, lockedEntry) {
    var card = document.createElement('div');
    card.className = 'tp-sec';
    var topic = document.createElement('p');
    topic.className = 'chip';
    topic.textContent = q.topic || '';
    card.appendChild(topic);
    var stem = document.createElement('h3');
    stem.className = 'ml-stem';
    stem.textContent = q.question;
    card.appendChild(stem);
    var expl = document.createElement('p');
    expl.className = 'ml-expl';
    expl.hidden = true;
    var b = document.createElement('b');
    b.textContent = 'Explanation: ';
    expl.appendChild(b);
    expl.appendChild(document.createTextNode(q.explanation || ''));
    if (q.source) {
      var s = document.createElement('span');
      s.textContent = ' (' + q.source + ')';
      expl.appendChild(s);
    }
    if (isFormat(q)) {
      buildFormatBody(q, lockedEntry, card, expl);
    } else {
      var choices = document.createElement('div');
      q.choices.forEach(function (choiceText, ci) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'choice';
        btn.textContent = choiceText;
        btn.addEventListener('click', function () {
          judge(q, ci, choices, expl);
        });
        choices.appendChild(btn);
      });
      card.appendChild(choices);
      if (lockedEntry) {
        var all = choices.querySelectorAll('button');
        all.forEach(function (btn, i) {
          btn.disabled = true;
          if (i === q.answer) btn.classList.add('correct');
          else if (i === lockedEntry.p) btn.classList.add('wrong');
        });
        expl.hidden = false;
      }
    }
    card.appendChild(expl);
    return card;
  }
  function judge(q, picked, choices, expl) {
    var correct = picked === q.answer;
    state.entries[q.qid] = { p: picked, c: correct, ts: Date.now(), qt: q.question };
    saveState();
    sessionJudged[q.qid] = true;
    updateProgress(allQuestions.length);
    choices.querySelectorAll('button').forEach(function (btn, i) {
      btn.disabled = true;
      if (i === q.answer) btn.classList.add('correct');
      else if (i === picked) btn.classList.add('wrong');
    });
    expl.hidden = false;
  }
  function sectionLabel(q){var s=(q.source||'').trim();if(!s)return 'Questions';var m=s.match(/^(.*?) \u2014 (?:Chapter \d+|Set \d+)$/);var base=m?m[1]:s;if(base==='Case Study'||base==='Case Studies')return base;if(base==='Assessment in Action')return base;if(base==='Flashcards'||base==='Flashcard Slides'||base==='Flashcard Case Studies')return base;if(base==='Navigate Exam')return base;if(base==='Quiz-Style Slides')return base;return 'Questions';} function sectionRank(l){if(l==='Case Study'||l==='Case Studies')return 0;if(l==='Assessment in Action')return 1;if(l==='Flashcards'||l==='Flashcard Slides'||l==='Flashcard Case Studies')return 2;if(l==='Navigate Exam')return 3;if(l==='Quiz-Style Slides')return 4;if(l==='Questions')return 5;return 6;} function orderedSections(list){var out=[];list.forEach(function(q){var l=sectionLabel(q);if(out.indexOf(l)===-1)out.push(l);});out.sort(function(a,b){return sectionRank(a)-sectionRank(b);});return out;} function render() {
    listEl.innerHTML = '';
    var toShow = allQuestions.filter(function (q) {
      var e = state.entries[q.qid];
      if (mode === 'main') return !e;
      if (mode === 'missed') return e && !e.c;
      return e && e.c;
    });
    if (tabsEl) { tabsEl.innerHTML = ''; tabsEl.hidden = true; } if (!toShow.length) {
      listEl.textContent = mode === 'main' ? 'All questions answered — nice work.' : mode === 'missed' ? 'No missed questions.' : 'No correct answers yet.';
      updateProgress(allQuestions.length);
      return;
    }
    if (mode === 'main' && tabsEl) { var sections = orderedSections(toShow); if (sections.length > 1) { if (!activeSection || sections.indexOf(activeSection) === -1) activeSection = sections[0]; tabsEl.innerHTML = ''; tabsEl.hidden = false; sections.forEach(function (label) { var b = document.createElement('button'); b.type = 'button'; b.className = 'ml-tab'; b.setAttribute('role', 'tab'); b.textContent = label; b.setAttribute('aria-selected', label === activeSection ? 'true' : 'false'); b.addEventListener('click', function () { if (activeSection === label) return; activeSection = label; suppressScroll = true; render(); var y = tabsEl.getBoundingClientRect().top + window.scrollY - 8; window.scrollTo(0, y); }); tabsEl.appendChild(b); }); toShow = toShow.filter(function (q) { return sectionLabel(q) === activeSection; }); } else { tabsEl.innerHTML = ''; tabsEl.hidden = true; activeSection = sections[0] || null; } } toShow.forEach(function (q) {
      var e = state.entries[q.qid];
      var locked = null;
      if (mode === 'correct') locked = e;
      else if (sessionJudged[q.qid]) locked = e;
      listEl.appendChild(buildCard(q, locked));
    });
    updateProgress(allQuestions.length);
    if (mode === 'main' && state.scroll && !suppressScroll) window.scrollTo(0, state.scroll); suppressScroll = false;
  }
  function init() {
    var name = mode === 'main' ? 'Chapter ' + ch : mode === 'missed' ? 'Chapter ' + ch + ' — Missed' : 'Chapter ' + ch + ' — Correct';
    if (titleEl) titleEl.textContent = name;
    document.title = name;
    var missed = document.getElementById('ml-missed-link');
    if (missed) missed.href = 'ch-missed.html?ch=' + ch;
    var cl = document.getElementById('ml-correct-link');
    if (cl) cl.href = 'ch-correct.html?ch=' + ch;var back = document.getElementById('ml-back');if (back && mode !== 'main') { back.href = 'ch-mainline.html?ch=' + ch; back.textContent = '\u2190 Chapter ' + ch; }
    var resetBtn = document.getElementById('ml-reset');
    var dialog = document.getElementById('ml-dialog');
    if (resetBtn && dialog) {
      resetBtn.addEventListener('click', function () { dialog.hidden = false; });
      var cancel = document.getElementById('ml-cancel-reset');
      if (cancel) cancel.addEventListener('click', function () { dialog.hidden = true; });
      var confirmBtn = document.getElementById('ml-confirm-reset');
      if (confirmBtn) confirmBtn.addEventListener('click', function () {
        state.entries = {};
        state.resetTs = Date.now();
        state.presorted = true;
        state.scroll = 0;
        saveState();
        location.reload();
      });
    }
    if (mode === 'main') {
      var scrollTimer = null;
      window.addEventListener('scroll', function () {
        if (scrollTimer) return;
        scrollTimer = setTimeout(function () {
          scrollTimer = null;
          state.scroll = window.scrollY || 0;
          saveState();
        }, 250);
      });
      window.addEventListener('beforeunload', function () {
        state.scroll = window.scrollY || 0;
        try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
      });
    }
    fetch('index.json').then(function (r) { return r.json(); }).then(function (index) {
      // index.json lists exams (each with category, file, chapter); the
      // chapters 1-4 use the -set files; chapters 5-41 use the chapter's
      // single nremt-ch<N>-cases.json file is used — there is no chapters array.
      var files = ch > 4 ? ['nremt-ch' + ch + '-cases.json'] : (index.exams || []).filter(function (e) {
        return e.category === 'NREMT' && String(e.chapter) === String(ch) && SET_RE.test(e.file);
      }).map(function (e) { return e.file; });
      var groups = [];
      var chain = Promise.resolve();
      files.forEach(function (file) {
        chain = chain.then(function () {
          return fetch(file).then(function (r) { return r.json(); }).then(function (data) {
            var qs = Array.isArray(data) ? data : (data.questions || []);
            groups.push({ file: file, qs: qs });
          });
        });
      });
      return chain.then(function () { return groups; });
    }).then(function (groups) {
      var flat = [];
      groups.forEach(function (g) {
        g.qs.forEach(function (q, i) {
          flat.push({
            qid: g.file + '|' + i, file: g.file, idx: i,
            question: q.question, choices: q.choices || [], answer: q.answer,
            explanation: q.explanation, source: q.source, topic: q.topic, topic_n: q.topic_n,
            format: q.format, columns: q.columns, rows: q.rows,
            options: q.options, order: q.order, targets: q.targets,
            items: q.items, labels: q.labels
          });
        });
      });
      var byQid = {};
      flat.forEach(function (q) { byQid[q.qid] = q; });
      pruneState(byQid);
      if (!state.presorted) presort(groups);
      allQuestions = shuffled(flat, ch);
      render();
    }).catch(function () {
      if (listEl) listEl.textContent = 'Could not load the chapter questions.';
    });
  }
  init();
})();
