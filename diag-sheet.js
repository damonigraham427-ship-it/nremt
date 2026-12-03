// Comment sheet for the Chapter 1 Diagnostic (Damoni, Nov 28, 2026).
// Loads on the exam page but activates ONLY for the diagnostic exam file
// (nremt-ch1-diagnostic.json). It adds a "Comment sheet" button to the
// per-question button row and a panel in the same pattern as the Quality
// review / Further research panels. He writes what he wants to learn
// about the current question's subject — confusion and extra information
// welcome — and Send reports it through examSync.sendReport as type
// 'diagnostic' with the full context (origin set file, topic, question,
// correct answer, explanation). Answering is NOT required: the button is
// live on every question before any answer is picked, and sending touches
// nothing about the run or his place in it.
// It also adds a "Scroll to next question" button (Damoni, Nov 28, 2026):
// it fires the runner's own Next control, which advances and re-renders;
// on an unanswered question nothing is recorded — no answer, no attempt,
// no mark — the runner only keeps his place, as it does on any move.
// The button hides on the last question of a slice (there is no next),
// so scrolling can never end the run. The runner's own Back button
// already moves back the same way. Diagnostic only: this file loads
// only on the NREMT site and activates only for the diagnostic file, so
// regular exams are untouched.
(function () {
  var params = new URLSearchParams(location.search);
  if (params.get('exam') !== 'nremt-ch1-new-diagnostic.json') return;

  // Diagnostic Chapter 1 form (Damoni, Dec 1, 2026, via the Cognitive
  // Psychology Bot): on THIS diagnostic's runs, four buttons come OFF
  // — Supporting info, "What I don't know", "Done with this slice",
  // "Needs more work" — and the runner's Next stays visible so he can
  // scan forward through the questions without answering (Back already
  // stays). The comment sheet stays: it is the diagnostic's core, and
  // its submissions route to the Cognitive Psychology Bot (routeTo).
  var killStyle = document.createElement('style');
  killStyle.textContent = '#supporting-btn, #nom-btn, #supporting-panel, #nomenclature-panel, #slice-done-btn, #flag-btn, #quality-btn, #research-btn, #quality-panel, #research-panel, #cogpsych-btn, #cogpsych-panel { display: none !important; }';
  document.head.appendChild(killStyle);
  // ONE comments section on this diagnostic (Damoni, Dec 1, 2026):
  // the Cognitive Psychology Bot button + panel from supporting.js
  // come OFF this page entirely — the comment sheet below is the only
  // comments section, and it already routes to that bot. The cogpsych
  // panel is a single global panel that never closes on send and
  // never hides on question change, which is why one sent comment
  // ("Sent.") showed up under every later question. supporting.js may
  // build its row after this script runs, so sweep for the elements.
  setInterval(function () {
    ['cogpsych-btn', 'cogpsych-panel'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el && el.parentNode) el.parentNode.removeChild(el);
    });
  }, 300);
  (function tagRoute() {
    if (window.examSync && window.examSync.sendReport && !window.examSync.__diagTagged) {
      var orig = window.examSync.sendReport;
      window.examSync.sendReport = function (report) {
        if (report && (report.type === 'diagnostic' || report.type === 'nomenclature')) {
          try { report = Object.assign({}, report, { routeTo: 'cogpsych' }); } catch (e) {}
        }
        return orig.call(window.examSync, report);
      };
      window.examSync.__diagTagged = true;
    } else if (!window.examSync || !window.examSync.sendReport) {
      setTimeout(tagRoute, 300);
    }
  })();
  setInterval(function () {
    var qb = document.getElementById('question-box');
    var nx = document.getElementById('next-btn');
    var pr = document.getElementById('progress');
    if (qb && !qb.hidden && nx && pr && pr.textContent.indexOf('Question') === 0) nx.hidden = false;
  }, 300);

  var byQuestion = {};
  var posInRun = {}; // question text -> {pos, total} within its topic slice
  var ctx = null; // {fromFile, fromTest, topic, question, correct, explanation}

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  fetch('nremt-ch1-new-diagnostic.json', { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (d) {
    var groups = {};
    (d.questions || []).forEach(function (q) {
      byQuestion[q.question] = {
        fromFile: q.fromFile || 'nremt-ch1-new-diagnostic.json',
        fromTest: q.fromTest || '',
        topic: q.topic || '',
        question: q.question,
        correct: (typeof q.answer === 'number' && q.choices) ? (q.choices[q.answer] || '') : '',
        explanation: q.explanation || ''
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

  // Complete button (Damoni, Dec 1, 2026): sits right after the
  // Comment sheet button. The slice completes when HE taps it —
  // manual only, never scored, never automatic. Writes the same
  // diagCh1Done record the Diagnostic Chapter 1 pie reads. (The old
  // "Scroll to next question" button is gone: the runner's Next now
  // stays visible on this diagnostic, so scanning is Next/Back.)
  var completeBtn = document.createElement('button');
  completeBtn.id = 'diag-complete-btn';
  completeBtn.type = 'button';
  completeBtn.textContent = 'Complete this slice';
  btn.parentNode.insertBefore(completeBtn, btn.nextSibling);
  function refreshComplete() {
    if (!ctx) { completeBtn.hidden = true; return; }
    completeBtn.hidden = false;
    var all = {};
    try { all = JSON.parse(localStorage.getItem('diagCh1Done') || '{}') || {}; } catch (e) { all = {}; }
    var r = all[ctx.topic];
    completeBtn.textContent = (r && r.done) ? '\u2713 Complete \u2014 tap to undo' : 'Complete this slice';
  }
  // Finish Slice (Damoni, Dec 2, 2026): once 3 questions in the open
  // slice have been viewed, this button appears; tapping it marks the
  // slice complete — the same diagCh1Done record the Complete button
  // writes. The Complete button stays as is.
  var finishBtn = document.createElement('button');
  finishBtn.id = 'diag-finish-btn';
  finishBtn.type = 'button';
  finishBtn.textContent = 'Finish Slice';
  finishBtn.hidden = true;
  completeBtn.parentNode.insertBefore(finishBtn, completeBtn.nextSibling);
  function viewedCountFor(topic) {
    try {
      var vw = JSON.parse(localStorage.getItem('diagCh1Viewed') || '{}') || {};
      var vt = vw[topic];
      return vt ? Object.keys(vt).length : 0;
    } catch (e) { return 0; }
  }
  function refreshFinish() {
    if (!ctx) { finishBtn.hidden = true; return; }
    var done = false;
    try {
      var all = JSON.parse(localStorage.getItem('diagCh1Done') || '{}') || {};
      var r = all[ctx.topic];
      done = !!(r && r.done);
    } catch (e) {}
    finishBtn.hidden = done || viewedCountFor(ctx.topic) < 3;
  }
  finishBtn.addEventListener('click', function () {
    if (!ctx) return;
    var all = {};
    try { all = JSON.parse(localStorage.getItem('diagCh1Done') || '{}') || {}; } catch (e) { all = {}; }
    all[ctx.topic] = { done: true, ts: Date.now() };
    try { localStorage.setItem('diagCh1Done', JSON.stringify(all)); } catch (e) {}
    refreshComplete();
    refreshFinish();
  });

  completeBtn.addEventListener('click', function () {
    if (!ctx) return;
    var all = {};
    try { all = JSON.parse(localStorage.getItem('diagCh1Done') || '{}') || {}; } catch (e) { all = {}; }
    var cur = all[ctx.topic];
    all[ctx.topic] = { done: !(cur && cur.done), ts: Date.now() };
    try { localStorage.setItem('diagCh1Done', JSON.stringify(all)); } catch (e) {}
    refreshComplete();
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

  var lastQText = '';
  function refreshCtx() {
    var qt = document.getElementById('question-text');
    var text = qt ? qt.textContent : '';
    if (lastQText && text && text !== lastQText && !panel.hidden) {
      panel.hidden = true;
      textEl.value = '';
      statusEl.textContent = '';
    }
    if (text) lastQText = text;
    var hit = byQuestion[text];
    if (hit) {
      ctx = hit;
      // Viewed tracking (Damoni, Dec 2, 2026): a question counts as
      // viewed when it is on screen in this diagnostic. First view
      // only — the timestamp never churns on re-views.
      try {
        var vw = JSON.parse(localStorage.getItem('diagCh1Viewed') || '{}') || {};
        var vt = vw[ctx.topic] || (vw[ctx.topic] = {});
        if (!vt[ctx.question]) {
          vt[ctx.question] = Date.now();
          localStorage.setItem('diagCh1Viewed', JSON.stringify(vw));
        }
      } catch (e) {}
    }
    if (ctx) contextEl.textContent = 'Chapter 1, ' + ctx.fromTest + ' \u00B7 Topic: ' + ctx.topic;
    var p = posInRun[text];
    refreshComplete();
    refreshFinish();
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
        title: 'Diagnostic Chapter 1 \u2014 ' + ctx.fromTest + ' \u00B7 ' + ctx.topic,
        items: [{ question: ctx.question, topic: ctx.topic, correct: ctx.correct, explanation: ctx.explanation, comment: text }]
      }]
    };
    var sendBtn = panel.querySelector('#diag-send');
    sendBtn.disabled = true;
    statusEl.textContent = 'Sending\u2026';
    var wait = setInterval(function () {
      if (window.examSync && window.examSync.sendReport) {
        clearInterval(wait);
        window.examSync.sendReport(report).then(function () {
          // Record the comment for the diagnostic pie (Damoni,
          // Nov 29, 2026): this slice now counts as commented.
          try {
            var dc = JSON.parse(localStorage.getItem('diagCh1Commented') || '{}') || {};
            dc[ctx.topic] = { ts: Date.now() };
            localStorage.setItem('diagCh1Commented', JSON.stringify(dc));
          } catch (e) {}
          statusEl.textContent = 'Sent \u2713';
          sendBtn.disabled = false;
          setTimeout(function () { panel.hidden = true; textEl.value = ''; statusEl.textContent = ''; }, 900);
        }).catch(function () {
          statusEl.textContent = 'Could not send \u2014 sign in to sync first (blue bar at the top), then try again.';
          sendBtn.disabled = false;
        });
      }
    }, 200);
  });
})();
