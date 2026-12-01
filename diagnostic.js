// Chapter 1 — Diagnostic (Damoni, Nov 28, 2026; full sets restored the
// same night; pie removed later the same night at his word — "the list
// is the page now"): the chapter's 33 TOPICS (the topic-level tests) as
// a list. Each slice holds that topic's FULL question set from the
// regular sets — 238 questions total — held in
// nremt-ch1-diagnostic.json. This is a commenting instrument for
// custom-designing his exam: he opens a slice, pages through its
// questions, and comments (via the Comment sheet, diag-sheet.js) only on
// the questions that pertain to him. Many questions stay totally
// unanswered, by design — nothing here reads or writes attempt history,
// and the diagnostic file is not in the site index, so no status page,
// pie, or list ever reads it.
// Every list row carries both controls: "Open this slice" and a Done
// button (Damoni, Nov 28, 2026). Tapping a row's name also shows that
// slice's panel (its questions, with the same Open and Done buttons).
// The Done marks are diagnostic-local: localStorage 'diagDone'
// ({topic: {done, ts}}), synced by the NREMT copy of sync.js with
// newest-ts-wins merging. Nothing else reads that key — the regular
// Chapter 1 pie, attempts, and the Population list are untouched by it.
// (Nov 29, 2026: the pie that tracks these marks lives on the Chapter 1
// topics page as a SECOND pie — this page stays list-only.)
(function () {
  var PALETTE = ['#2563eb', '#0891b2', '#059669', '#65a30d', '#d97706', '#dc2626', '#7c3aed', '#db2777', '#0d9488', '#475569', '#9333ea'];
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  // Two diagnostics share this page code (Damoni, Dec 1, 2026):
  // diagnostic.html = old Chapter 1 (older questions, diagDone);
  // diagnostic-new.html = New Chapter 1 (rebuilt questions, diag2Done).
  var P = location.pathname || '';
  var CFG = P.indexOf('diagnostic-draft2') >= 0
    ? { file: 'nremt-ch1-draft2.json', doneKey: 'diag3Done', label: 'Chapter 1 Draft 2' }
    : (P.indexOf('diagnostic-new') >= 0
      ? { file: 'nremt-ch1-new-diagnostic.json', doneKey: 'diag2Done', label: 'New Chapter 1' }
      : { file: 'nremt-ch1-diagnostic.json', doneKey: 'diagDone', label: 'Chapter 1' });
  function openHref(topic) {
    return 'exam.html?exam=' + CFG.file + '&topic=' + encodeURIComponent(topic);
  }

  fetch(CFG.file, { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (d) {
    var all = d.questions || [];
    // Group by topic, in chapter topic order (topic_n of the first question).
    var topics = [];
    var byTopic = {};
    all.forEach(function (q) {
      if (!byTopic[q.topic]) {
        byTopic[q.topic] = { topic: q.topic, fromTest: q.fromTest || '', n: q.topic_n || 0, questions: [] };
        topics.push(byTopic[q.topic]);
      }
      byTopic[q.topic].questions.push(q);
    });
    topics.sort(function (a, b) { return a.n - b.n; });

    // Done marks for diagnostic slices (see header): keyed by topic,
    // one small record per slice.
    var DONE_KEY = CFG.doneKey;
    function loadDone() { try { return JSON.parse(localStorage.getItem(DONE_KEY) || '{}') || {}; } catch (e) { return {}; } }
    function sliceIsDone(topic) { var r = loadDone()[topic]; return !!(r && r.done); }
    function setSliceDone(topic, done) {
      var all = loadDone();
      all[topic] = { done: !!done, ts: Date.now() };
      try { localStorage.setItem(DONE_KEY, JSON.stringify(all)); } catch (e) {}
    }
    function doneLabel(topic) { return sliceIsDone(topic) ? '✓ Done — tap to undo' : 'Done'; }

    var detail = document.getElementById('dg-detail');
    var list = document.getElementById('dg-list');
    var locked = -1; // selected slice index, shown in the panel

    function draw() {
      if (locked < 0) {
        detail.innerHTML = '<p class="tp-detail-hint">Tap a topic in the list — its full question set shows here.</p>';
        return;
      }
      var s = topics[locked];
      var qlist = s.questions.map(function (q, j) {
        return '<p class="dg-qline">' + (j + 1) + '. ' + esc(q.question) + '</p>';
      }).join('');
      detail.innerHTML =
        '<p class="tp-detail-head"><span class="tp-chip-color" style="background:' + PALETTE[locked % PALETTE.length] + '"></span> ' + esc(s.topic) + '</p>' +
        '<p class="tp-detail-counts">Topic ' + (locked + 1) + ' of 33 · ' + s.questions.length + ' questions · from Chapter 1, ' + esc(s.fromTest) + '</p>' +
        '<p><a class="tp-practice" href="' + openHref(s.topic) + '">Open this slice</a> <button type="button" class="dg-done-btn">' + doneLabel(s.topic) + '</button></p>' +
        '<p class="tp-detail-hint">Inside, page through the questions and tap “Comment sheet” on the ones that pertain to you. Leaving questions unanswered is by design.</p>' +
        qlist;
      var dBtn = detail.querySelector('.dg-done-btn');
      if (dBtn) dBtn.addEventListener('click', function () {
        setSliceDone(s.topic, !sliceIsDone(s.topic));
        draw();
        renderList();
      });
    }

    function renderList() {
      list.innerHTML = topics.map(function (t, i) {
        return '<div class="tp-topic-row"><span class="tp-topic-name dg-name" data-i="' + i + '">' + (i + 1) + '. ' + esc(t.topic) + (sliceIsDone(t.topic) ? ' · ✓ Done' : '') + '</span>' +
          '<span class="tp-topic-meta">' + esc(t.fromTest) + ' · ' + t.questions.length + ' questions</span>' +
          '<a class="tp-practice" href="' + openHref(t.topic) + '">Open this slice</a> ' +
          '<button type="button" class="dg-done-btn" data-i="' + i + '">' + doneLabel(t.topic) + '</button></div>';
      }).join('');
      list.querySelectorAll('.dg-done-btn').forEach(function (b) {
        b.addEventListener('click', function () {
          var t = topics[+b.getAttribute('data-i')];
          setSliceDone(t.topic, !sliceIsDone(t.topic));
          renderList();
          draw();
        });
      });
      list.querySelectorAll('.dg-name').forEach(function (n) {
        n.addEventListener('click', function () {
          locked = +n.getAttribute('data-i');
          draw();
          detail.scrollIntoView({ block: 'nearest' });
        });
      });
    }
    renderList();
    draw();
  }).catch(function () {
    document.getElementById('dg-detail').textContent = 'Could not load the diagnostic questions.';
  });
})();
