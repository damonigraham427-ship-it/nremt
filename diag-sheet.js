// Comment sheet + sentence layer for the Chapter 1 diagnostics
// (Damoni, Nov 28, 2026; generalized to both diagnostics and extended
// with per-sentence units Dec 1, 2026, via the Cognitive Psychology
// Bot). Loads on the exam page but activates ONLY for the two
// diagnostic exam files:
//   nremt-ch1-diagnostic.json      — old Chapter 1 (older questions)
//   nremt-ch1-new-diagnostic.json  — New Chapter 1 (rebuilt questions)
// Each gets its own label and its own commented-state key
// (diagCommented / diag2Commented); everything else is shared.
//
// The Comment sheet works as before: a button on every question, no
// answer required, Send reports through examSync.sendReport as type
// 'diagnostic' with the full context, and a successful send records
// the slice as commented for that diagnostic's pie.
//
// Sentence layer (Dec 1, 2026): below the comment sheet, EVERY SENTENCE
// of the current question — stem, each choice, the explanation — is
// its own manipulable unit. He can move a sentence up or down, delete
// it (two-tap), add his own sentence, and attach a saved comment to
// each individual sentence. His edits live in localStorage
// 'diagSentences' ({file: {questionText: {order, removed, added,
// comments}}}), synced by the NREMT copy of sync.js; the question
// files themselves are never rewritten. Saving a sentence comment
// also sends it to Edison as a 'diagnostic' report and marks the
// slice commented, like the comment sheet does.
//
// It also adds a "Scroll to next question" button (Damoni, Nov 28,
// 2026): it fires the runner's own Next control, which advances and
// re-renders; on an unanswered question nothing is recorded. The
// button hides on the last question of a slice, so scrolling can
// never end the run. Regular exams are untouched: this file loads
// only on the NREMT site and activates only for the diagnostic files.
(function () {
  var params = new URLSearchParams(location.search);
  var examFile = params.get('exam');
  var CFG = null;
  if (examFile === 'nremt-ch1-diagnostic.json') {
    CFG = { file: examFile, label: 'Chapter 1 Diagnostic', ctxPrefix: 'Chapter 1, ', commentedKey: 'diagCommented' };
  } else if (examFile === 'nremt-ch1-new-diagnostic.json') {
    CFG = { file: examFile, label: 'New Chapter 1 Diagnostic', ctxPrefix: 'New Chapter 1, ', commentedKey: 'diag2Commented' };
  } else if (examFile === 'nremt-ch1-draft2.json') {
    CFG = { file: examFile, label: 'Chapter 1 Draft 2 Diagnostic', ctxPrefix: 'Chapter 1 Draft 2, ', commentedKey: 'diag3Commented' };
  }
  if (!CFG) return;

  // Control spec (Damoni, Dec 1, 2026): on the diagnostics there is NO
  // Quality review and NO Further research. The buttons are the shared
  // runner's, so hide them (and their panels) from this page only.
  var hideStyle = document.createElement('style');
  hideStyle.textContent = '#quality-btn, #research-btn, #quality-panel, #research-panel { display: none !important; }';
  document.head.appendChild(hideStyle);

  // Submission routing (Damoni, Dec 1, 2026): everything a diagnostic
  // submits — comment sheets, sentence comments, Done / Needs-more-work
  // marks, and "What I don't know" entries — goes to the Cognitive
  // Psychology Bot. Reports are tagged routeTo 'cogpsych' here, at the
  // one door every send passes through.
  function tagRoute(r) {
    if (r && (r.type === 'diagnostic' || r.type === 'nomenclature')) r.routeTo = 'cogpsych';
    return r;
  }
  var wrapTries = 0;
  var wrapTimer = setInterval(function () {
    wrapTries++;
    if (window.examSync && window.examSync.sendReport && !window.examSync.__diagWrapped) {
      var origSend = window.examSync.sendReport;
      window.examSync.sendReport = function (r) { return origSend(tagRoute(r)); };
      window.examSync.__diagWrapped = true;
      clearInterval(wrapTimer);
    } else if (wrapTries > 50) clearInterval(wrapTimer);
  }, 200);

  var byQuestion = {};
  var posInRun = {}; // question text -> {pos, total} within its topic slice
  var ctx = null; // {fromFile, fromTest, topic, question, correct, explanation, choices, answer}

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  fetch(CFG.file, { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (d) {
    var groups = {};
    (d.questions || []).forEach(function (q) {
      byQuestion[q.question] = {
        fromFile: q.fromFile || CFG.file,
        fromTest: q.fromTest || '',
        topic: q.topic || '',
        question: q.question,
        correct: (typeof q.answer === 'number' && q.choices) ? (q.choices[q.answer] || '') : '',
        explanation: q.explanation || '',
        choices: q.choices || [],
        answer: q.answer
      };
      var g = groups[q.topic] || (groups[q.topic] = []);
      posInRun[q.question] = { pos: g.length, total: 0 };
      g.push(q.question);
    });
    Object.keys(groups).forEach(function (t) {
      groups[t].forEach(function (qt) { posInRun[qt].total = groups[t].length; });
    });
    refreshCtx();
  }).catch(function () {});

  // Button + panel, built once the exam page's row exists.
  var btn = document.createElement('button');
  btn.id = 'diag-btn';
  btn.type = 'button';
  btn.textContent = '\uD83D\uDCDD Comment sheet';
  var anchor = document.getElementById('slice-done-btn') || document.getElementById('research-btn');
  if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(btn, anchor.nextSibling);
  else document.getElementById('question-box').appendChild(btn);

  // Scroll button: sits right after the Comment sheet button in the
  // same row. Hidden until the current question is identified, and
  // hidden on the last question of the slice.
  var scrollBtn = document.createElement('button');
  scrollBtn.id = 'diag-scroll-btn';
  scrollBtn.type = 'button';
  scrollBtn.textContent = 'Scroll to next question \u2192';
  scrollBtn.hidden = true;
  btn.parentNode.insertBefore(scrollBtn, btn.nextSibling);
  scrollBtn.addEventListener('click', function () {
    var nb = document.getElementById('next-btn');
    if (!nb) return;
    panel.hidden = true;
    nb.click();
  });

  var panel = document.createElement('section');
  panel.id = 'diag-panel';
  panel.className = 'note-card';
  panel.hidden = true;
  panel.innerHTML =
    '<h3>\uD83D\uDCDD Comment sheet \u2014 this question</h3>' +
    '<p id="diag-context" class="np-q"></p>' +
    '<textarea id="diag-comment" class="note-area" rows="4" placeholder="What do you want to learn about this subject? Anything confusing, or extra information, goes here\u2026"></textarea>' +
    '<button id="diag-send" type="button">Send to Edison</button> ' +
    '<button id="diag-close" type="button">Close</button>' +
    '<p id="diag-status" role="status"></p>';
  var rp = document.getElementById('research-panel');
  if (rp && rp.parentNode) rp.parentNode.insertBefore(panel, rp.nextSibling);
  else document.getElementById('question-box').appendChild(panel);

  var contextEl = panel.querySelector('#diag-context');
  var textEl = panel.querySelector('#diag-comment');
  var statusEl = panel.querySelector('#diag-status');

  function markCommented(topic) {
    try {
      var dc = JSON.parse(localStorage.getItem(CFG.commentedKey) || '{}') || {};
      dc[topic] = { ts: Date.now() };
      localStorage.setItem(CFG.commentedKey, JSON.stringify(dc));
    } catch (e) {}
  }

  function sendReport(report, onOk, onFail) {
    var wait = setInterval(function () {
      if (window.examSync && window.examSync.sendReport) {
        clearInterval(wait);
        window.examSync.sendReport(report).then(onOk).catch(onFail);
      }
    }, 200);
  }

  // ---------------- Sentence layer ----------------
  var SENT_KEY = 'diagSentences';
  function loadSent() { try { return JSON.parse(localStorage.getItem(SENT_KEY) || '{}') || {}; } catch (e) { return {}; } }
  function saveSent(all) { try { localStorage.setItem(SENT_KEY, JSON.stringify(all)); } catch (e) {} }
  function qState(qtext) {
    var all = loadSent();
    var f = all[CFG.file] || {};
    return f[qtext] || { order: null, removed: {}, added: {}, comments: {} };
  }
  function setQState(qtext, st) {
    var all = loadSent();
    var f = all[CFG.file] || (all[CFG.file] = {});
    f[qtext] = st;
    saveSent(all);
  }

  function splitSentences(text) {
    var t = String(text == null ? '' : text).replace(/\s+/g, ' ').trim();
    if (!t) return [];
    var prot = t
      .replace(/(\d)\.(\d)/g, '$1\u0001$2')
      .replace(/\b(U\.S\.A\.|U\.S\.|e\.g\.|i\.e\.|Dr\.|Mr\.|Mrs\.|Ms\.|St\.|vs\.|Ref\.|No\.|Fig\.|approx\.)/g, function (m) { return m.replace(/\./g, '\u0001'); });
    var parts = prot.match(/[^.!?]+[.!?]+["')\]]*\s*|[^.!?]+$/g) || [prot];
    return parts.map(function (p) { return p.replace(/\u0001/g, '.').trim(); }).filter(function (p) { return p.length; });
  }

  function unitsFor(q) {
    var units = [];
    splitSentences(q.question).forEach(function (t, i) { units.push({ id: 'q' + i, field: 'Question', text: t }); });
    (q.choices || []).forEach(function (c, ci) {
      splitSentences(c).forEach(function (t, si) { units.push({ id: 'c' + ci + 's' + si, field: 'Choice ' + (ci + 1), text: t }); });
    });
    splitSentences(q.explanation).forEach(function (t, i) { units.push({ id: 'e' + i, field: 'Explanation', text: t }); });
    return units;
  }

  function effectiveUnits(q) {
    var st = qState(q.question);
    var byId = {};
    unitsFor(q).forEach(function (u) { byId[u.id] = u; });
    Object.keys(st.added || {}).forEach(function (id) { byId[id] = { id: id, field: 'Added', text: st.added[id].text }; });
    var ids;
    if (st.order && st.order.list) {
      ids = st.order.list.slice();
      Object.keys(byId).forEach(function (id) { if (ids.indexOf(id) < 0) ids.push(id); });
    } else {
      ids = Object.keys(byId);
    }
    return ids.filter(function (id) { return byId[id] && !(st.removed && st.removed[id]); }).map(function (id) { return byId[id]; });
  }

  var sentPanel = document.createElement('section');
  sentPanel.id = 'sent-panel';
  sentPanel.className = 'note-card';
  panel.parentNode.insertBefore(sentPanel, panel.nextSibling);

  var lastQText = null;
  var openEditor = null; // sentence id whose comment editor is open

  function renderSentPanel() {
    if (!ctx) { sentPanel.innerHTML = ''; return; }
    var units = effectiveUnits(ctx);
    var st = qState(ctx.question);
    var rows = units.map(function (u, i) {
      var c = (st.comments || {})[u.id];
      var html = '<li class="sent-row" data-id="' + u.id + '">' +
        '<span class="sent-text">' + esc(u.text) + '</span>' +
        '<span class="sent-btns">' +
        '<button type="button" class="sent-up" data-i="' + i + '">\u2191</button>' +
        '<button type="button" class="sent-down" data-i="' + i + '">\u2193</button>' +
        '<button type="button" class="sent-del" data-i="' + i + '">\u2715</button>' +
        '<button type="button" class="sent-com" data-i="' + i + '">\uD83D\uDCDD' + (c ? ' \u2713' : '') + '</button>' +
        '</span>';
      if (c) html += '<div class="sent-saved">Your comment: ' + esc(c.text) + '</div>';
      if (openEditor === u.id) {
        html += '<div class="sent-editor"><textarea class="note-area sent-area" rows="2" placeholder="Comment on this sentence\u2026">' + esc(c ? c.text : '') + '</textarea>' +
          '<button type="button" class="sent-save" data-i="' + i + '">Save + send</button> ' +
          '<button type="button" class="sent-cancel">Close</button>' +
          '<p class="sent-status" role="status"></p></div>';
      }
      html += '</li>';
      return html;
    }).join('');
    sentPanel.innerHTML =
      '<h3>Sentences \u2014 this question</h3>' +
      '<div class="sent-hint">Every sentence is its own bullet. Move it, delete it, or attach a comment to it.</div>' +
      '<ul class="sent-list">' + rows + '</ul>' +
      '<div class="sent-addrow"><button type="button" id="sent-add">+ Add a sentence</button></div>' +
      '<div class="sent-addbox" hidden><textarea class="note-area sent-new" rows="2" placeholder="Your sentence\u2026"></textarea>' +
      '<button type="button" id="sent-addsave">Add</button> <button type="button" id="sent-addcancel">Close</button></div>';

    function rerender() { renderSentPanel(); }
    sentPanel.querySelectorAll('.sent-up').forEach(function (b) {
      b.addEventListener('click', function () {
        var i = +b.getAttribute('data-i'); if (i <= 0) return;
        var us = effectiveUnits(ctx); var tmp = us[i - 1]; us[i - 1] = us[i]; us[i] = tmp;
        var s2 = qState(ctx.question); s2.order = { list: us.map(function (u) { return u.id; }), ts: Date.now() }; setQState(ctx.question, s2); rerender();
      });
    });
    sentPanel.querySelectorAll('.sent-down').forEach(function (b) {
      b.addEventListener('click', function () {
        var us = effectiveUnits(ctx); var i = +b.getAttribute('data-i'); if (i >= us.length - 1) return;
        var tmp = us[i + 1]; us[i + 1] = us[i]; us[i] = tmp;
        var s2 = qState(ctx.question); s2.order = { list: us.map(function (u) { return u.id; }), ts: Date.now() }; setQState(ctx.question, s2); rerender();
      });
    });
    sentPanel.querySelectorAll('.sent-del').forEach(function (b) {
      b.addEventListener('click', function () {
        if (b.getAttribute('data-armed') !== '1') { b.setAttribute('data-armed', '1'); b.textContent = 'Sure?'; return; }
        var us = effectiveUnits(ctx); var u = us[+b.getAttribute('data-i')];
        var s2 = qState(ctx.question); s2.removed = s2.removed || {}; s2.removed[u.id] = Date.now(); setQState(ctx.question, s2); rerender();
      });
    });
    sentPanel.querySelectorAll('.sent-com').forEach(function (b) {
      b.addEventListener('click', function () {
        var us = effectiveUnits(ctx); var u = us[+b.getAttribute('data-i')];
        openEditor = (openEditor === u.id) ? null : u.id; rerender();
      });
    });
    var saveBtn = sentPanel.querySelector('.sent-save');
    if (saveBtn) saveBtn.addEventListener('click', function () {
      var us = effectiveUnits(ctx); var u = us[+saveBtn.getAttribute('data-i')];
      var area = sentPanel.querySelector('.sent-area');
      var text = area ? area.value.trim() : '';
      var status = sentPanel.querySelector('.sent-status');
      if (!text) { if (status) status.textContent = 'Write the comment first.'; return; }
      var s2 = qState(ctx.question); s2.comments = s2.comments || {}; s2.comments[u.id] = { text: text, ts: Date.now() }; setQState(ctx.question, s2);
      markCommented(ctx.topic);
      var report = {
        id: 'ds' + Date.now(),
        ts: new Date().toISOString(),
        page: 'diagnostic',
        type: 'diagnostic',
        file: ctx.fromFile,
        groups: [{
          title: CFG.label + ' \u2014 ' + ctx.fromTest + ' \u00B7 ' + ctx.topic + ' \u00B7 sentence (' + u.field + ')',
          items: [{ question: ctx.question, topic: ctx.topic, correct: u.text, explanation: '', comment: text }]
        }]
      };
      saveBtn.disabled = true;
      if (status) status.textContent = 'Saving\u2026';
      sendReport(report, function () {
        openEditor = null; rerender();
      }, function () {
        if (status) status.textContent = 'Saved here. Could not send \u2014 sign in to sync first (blue bar at the top).';
        saveBtn.disabled = false;
      });
    });
    var cancelBtn = sentPanel.querySelector('.sent-cancel');
    if (cancelBtn) cancelBtn.addEventListener('click', function () { openEditor = null; rerender(); });
    var addBtn = sentPanel.querySelector('#sent-add');
    if (addBtn) addBtn.addEventListener('click', function () { sentPanel.querySelector('.sent-addbox').hidden = false; });
    var addCancel = sentPanel.querySelector('#sent-addcancel');
    if (addCancel) addCancel.addEventListener('click', function () { sentPanel.querySelector('.sent-addbox').hidden = true; });
    var addSave = sentPanel.querySelector('#sent-addsave');
    if (addSave) addSave.addEventListener('click', function () {
      var area = sentPanel.querySelector('.sent-new');
      var text = area ? area.value.trim() : '';
      if (!text) return;
      var s2 = qState(ctx.question); s2.added = s2.added || {};
      var id = 'a' + Date.now() + Math.floor(Math.random() * 1000);
      s2.added[id] = { text: text, ts: Date.now() }; setQState(ctx.question, s2); rerender();
    });
  }

  function refreshCtx() {
    var qt = document.getElementById('question-text');
    var text = qt ? qt.textContent : '';
    var hit = byQuestion[text];
    if (hit) ctx = hit;
    if (ctx) contextEl.textContent = CFG.ctxPrefix + ctx.fromTest + ' \u00B7 Topic: ' + ctx.topic;
    var p = posInRun[text];
    scrollBtn.hidden = !(p && p.pos < p.total - 1);
    if (text && text !== lastQText) { lastQText = text; openEditor = null; renderSentPanel(); }
  }
  // The runner swaps the question text in place; watch it, and also poll
  // cheaply in case a mutation is missed.
  var qtEl = document.getElementById('question-text');
  if (qtEl && window.MutationObserver) {
    new MutationObserver(refreshCtx).observe(qtEl, { childList: true, characterData: true, subtree: true });
  }
  setInterval(refreshCtx, 700);

  btn.addEventListener('click', function () {
    refreshCtx();
    statusEl.textContent = '';
    panel.hidden = false;
    panel.scrollIntoView({ block: 'nearest' });
  });
  panel.querySelector('#diag-close').addEventListener('click', function () { panel.hidden = true; });
  panel.querySelector('#diag-send').addEventListener('click', function () {
    var text = textEl.value.trim();
    if (!text) { statusEl.textContent = 'Write what you want to learn first.'; return; }
    if (!ctx) { statusEl.textContent = 'Still loading the question context \u2014 try again in a second.'; return; }
    var report = {
      id: 'dg' + Date.now(),
      ts: new Date().toISOString(),
      page: 'diagnostic',
      type: 'diagnostic',
      file: ctx.fromFile,
      groups: [{
        title: CFG.label + ' \u2014 ' + ctx.fromTest + ' \u00B7 ' + ctx.topic,
        items: [{ question: ctx.question, topic: ctx.topic, correct: ctx.correct, explanation: ctx.explanation, comment: text }]
      }]
    };
    var sendBtn = panel.querySelector('#diag-send');
    sendBtn.disabled = true;
    statusEl.textContent = 'Sending\u2026';
    sendReport(report, function () {
      // Record the comment for this diagnostic's pie: this slice now
      // counts as commented.
      markCommented(ctx.topic);
      statusEl.textContent = 'Sent \u2713 \u2014 Edison will discuss it with you.';
      sendBtn.disabled = false;
    }, function () {
      statusEl.textContent = 'Could not send \u2014 sign in to sync first (blue bar at the top), then try again.';
      sendBtn.disabled = false;
    });
  });

  // Mark submissions (Damoni, Dec 1, 2026): "Done with this slice" and
  // "Needs more work" (the runner's flag button) also submit to the
  // Cognitive Psychology Bot, with slice/topic/question context. The
  // runner's own handlers were registered first (exam.js parsed before
  // this file), so when these listeners run, the mark's new state is
  // already written and readable.
  function markReport(kind, marked) {
    if (!ctx) return;
    var report = {
      id: 'dm' + Date.now(),
      ts: new Date().toISOString(),
      page: 'diagnostic',
      type: 'diagnostic',
      file: ctx.fromFile,
      groups: [{
        title: CFG.label + ' \u2014 ' + ctx.fromTest + ' \u00B7 ' + ctx.topic + ' \u00B7 ' + (kind === 'done' ? 'Done with slice' : 'Needs more work'),
        items: [{ question: ctx.question, topic: ctx.topic, correct: '', explanation: '', comment: (kind === 'done' ? 'Done with slice' : 'Needs more work') + (marked ? ' \u2014 marked' : ' \u2014 unmarked') }]
      }]
    };
    sendReport(report, function () {}, function () {});
  }
  var sdBtn = document.getElementById('slice-done-btn');
  if (sdBtn) sdBtn.addEventListener('click', function () {
    if (!ctx) return;
    var key = CFG.file + '|' + ctx.topic;
    var rec = null;
    try { rec = (JSON.parse(localStorage.getItem('sliceDone') || '{}') || {})[key]; } catch (e) { rec = null; }
    markReport('done', !!(rec && rec.done));
  });
  var flagBtn = document.getElementById('flag-btn');
  if (flagBtn) flagBtn.addEventListener('click', function () {
    markReport('needs', flagBtn.classList.contains('flagged-on'));
  });
})();
