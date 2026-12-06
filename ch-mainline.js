// ch-mainline.js — Mainline-style chapter pages for the Baseline book
// (Chapters 1-4): ch-mainline.html (the chapter test), ch-missed.html
// (redo the missed questions) and ch-correct.html (locked record).
// One shared script: the chapter comes from ?ch=N and the mode from the
// page file name. Question state lives in localStorage under
// 'nremt1-ch' + N as {v:1, presorted, resetTs, entries:{qid:{p, c, ts, qt}}, scroll}
// with qid = set-file name + '|' + index in file.
(function () {
  'use strict';
  var params = new URLSearchParams(location.search);
  var ch = parseInt(params.get('ch') || '1', 10);
  if (!(ch >= 1 && ch <= 4)) ch = 1;
  var path = location.pathname || '';
  var mode = 'main';
  if (path.indexOf('ch-missed') !== -1) mode = 'missed';
  else if (path.indexOf('ch-correct') !== -1) mode = 'correct';
  var KEY = 'nremt1-ch' + ch;
  var CUTOFF = Date.parse('2026-12-01T14:15:00Z');
  var SET_RE = /-set\d+\.json$/;

  var listEl = document.getElementById('ml-list');
  var progressEl = document.getElementById('ml-progress');
  var titleEl = document.getElementById('ml-title');
  var allQuestions = [];
  var sessionJudged = {};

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
    var choices = document.createElement('div');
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
    q.choices.forEach(function (choiceText, ci) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'choice';
      btn.textContent = choiceText;
      if (lockedEntry) {
        btn.disabled = true;
        if (ci === q.answer) btn.classList.add('correct');
        else if (ci === lockedEntry.p) btn.classList.add('wrong');
        expl.hidden = false;
      } else {
        btn.addEventListener('click', function () { judge(q, ci, choices, expl); });
      }
      choices.appendChild(btn);
    });
    card.appendChild(choices);
    card.appendChild(expl);
    return card;
  }
  function judge(q, picked, choices, expl) {
    var correct = picked === q.answer;
    state.entries[q.qid] = { p: picked, c: correct, ts: Date.now(), qt: q.question };
    saveState();
    sessionJudged[q.qid] = true;
    updateProgress(allQuestions.length);
    var btns = choices.querySelectorAll('button.choice');
    btns.forEach(function (btn, ci) {
      btn.disabled = true;
      if (ci === q.answer) btn.classList.add('correct');
      else if (ci === picked) btn.classList.add('wrong');
    });
    expl.hidden = false;
  }
  function render() {
    if (!listEl) return;
    listEl.innerHTML = '';
    var total = allQuestions.length;
    updateProgress(total);
    var toShow;
    if (mode === 'main') {
      toShow = allQuestions.filter(function (q) { return !state.entries[q.qid]; });
    } else if (mode === 'missed') {
      toShow = allQuestions.filter(function (q) { var e = state.entries[q.qid]; return e && !e.c; });
    } else {
      toShow = allQuestions.filter(function (q) { var e = state.entries[q.qid]; return e && e.c; });
    }
    if (!toShow.length) {
      var empty = document.createElement('p');
      empty.textContent = mode === 'missed' ? 'No missed questions yet.' : mode === 'correct' ? 'No correct answers yet.' : 'All questions in this chapter are answered.';
      listEl.appendChild(empty);
    }
    toShow.forEach(function (q) {
      var entry = state.entries[q.qid];
      var locked = null;
      if (mode === 'correct') locked = entry;
      else if (sessionJudged[q.qid]) locked = entry;
      listEl.appendChild(buildCard(q, locked));
    });
    if (mode === 'main' && state.scroll) window.scrollTo(0, state.scroll);
  }
  function init() {
    var titles = {
      main: 'Chapter ' + ch,
      missed: 'Chapter ' + ch + ' \u2014 Missed questions',
      correct: 'Chapter ' + ch + ' \u2014 Correct answers'
    };
    if (titleEl) titleEl.textContent = titles[mode];
    document.title = titles[mode];
    var back = document.getElementById('ml-back');
    if (back) {
      if (mode === 'main') {
        back.href = 'topics.html?form=exam&open=' + ch;
        back.textContent = '\u2190 Baseline book';
      } else {
        back.href = 'ch-mainline.html?ch=' + ch;
        back.textContent = '\u2190 Chapter ' + ch;
      }
    }
    var ml = document.getElementById('ml-missed-link');
    if (ml) ml.href = 'ch-missed.html?ch=' + ch;
    var cl = document.getElementById('ml-correct-link');
    if (cl) cl.href = 'ch-correct.html?ch=' + ch;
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
      // chapter's set files are the NREMT entries for that chapter whose
      // file matches /-set\d+\.json$/ — there is no chapters array.
      var files = (index.exams || []).filter(function (e) {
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
            explanation: q.explanation, source: q.source, topic: q.topic, topic_n: q.topic_n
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
