// Chapter 1 — Diagnostic (Damoni, Nov 28, 2026; full sets restored the
// same night; pie removed later the same night at his word — "the list
// is the page now"; Nov 29, 2026: the diagnostic became Chapter 1's pie
// and the ORIGINAL Chapter 1 pie was removed — topics.html?ch=1 now
// redirects here): the chapter's 33 TOPICS (the topic-level tests) as
// a list, with a progress pie above it. Each slice holds that topic's
// FULL question set from the regular sets — 238 questions total — held
// in nremt-ch1-diagnostic.json. This is a commenting instrument for
// custom-designing his exam: he opens a slice, pages through its
// questions, and comments (via the Comment sheet, diag-sheet.js) only on
// the questions that pertain to him. Many questions stay totally
// unanswered, by design — nothing here reads or writes attempt history,
// and the diagnostic file is not in the site index, so no status page
// or list ever reads it.
// Every list row carries both controls: "Open this slice" and a Done
// button (Damoni, Nov 28, 2026). Tapping a row's name also shows that
// slice's panel (its questions, with the same Open and Done buttons).
// The Done marks are diagnostic-local: localStorage 'diagDone'
// ({topic: {done, ts}}), synced by the NREMT copy of sync.js with
// newest-ts-wins merging. Nothing else reads that key — attempts and
// the Population list are untouched by it.
// THE PIE (Nov 29, 2026): one slice per topic, sized by question count.
// A slice is SOLID in its color when Done, FADED color once he has
// left a comment sheet on it, and PALE when neither. Commented state
// lives in localStorage 'diagCommented' ({topic: {ts}}), written by
// diag-sheet.js on each successful send and synced the same way; the
// four comments sent before that key existed are seeded below.
(function () {
  var PALETTE = ['#2563eb', '#0891b2', '#059669', '#65a30d', '#d97706', '#dc2626', '#7c3aed', '#db2777', '#0d9488', '#475569', '#9333ea'];
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function openHref(topic) {
    return 'exam.html?exam=nremt-ch1-diagnostic.json&topic=' + encodeURIComponent(topic);
  }
  function wedge(cx, cy, r, a0, a1) {
    if (a1 - a0 >= Math.PI * 2) a1 = a0 + Math.PI * 2 - 0.0001;
    var x0 = cx + r * Math.cos(a0), y0 = cy + r * Math.sin(a0);
    var x1 = cx + r * Math.cos(a1), y1 = cy + r * Math.sin(a1);
    var large = (a1 - a0) > Math.PI ? 1 : 0;
    return 'M' + cx + ' ' + cy + ' L' + x0.toFixed(1) + ' ' + y0.toFixed(1) + ' A' + r + ' ' + r + ' 0 ' + large + ' 1 ' + x1.toFixed(1) + ' ' + y1.toFixed(1) + ' Z';
  }

  fetch('nremt-ch1-diagnostic.json', { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (d) {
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
    var DONE_KEY = 'diagDone';
    function loadDone() { try { return JSON.parse(localStorage.getItem(DONE_KEY) || '{}') || {}; } catch (e) { return {}; } }
    function sliceIsDone(topic) { var r = loadDone()[topic]; return !!(r && r.done); }
    function setSliceDone(topic, done) {
      var all = loadDone();
      all[topic] = { done: !!done, ts: Date.now() };
      try { localStorage.setItem(DONE_KEY, JSON.stringify(all)); } catch (e) {}
    }
    function doneLabel(topic) { return sliceIsDone(topic) ? '✓ Done — tap to undo' : 'Done'; }

    // Commented slices (see header). The seed holds the four comments
    // sent Nov 28–29, 2026, before the diagCommented key existed:
    // medical control (x2), automated external defibrillator, HIPAA —
    // all Set 1. The outbox holds them permanently, so the seed is a
    // fact, not a guess.
    var BASE_COMMENTED = { 'medical control': 1, 'automated external defibrillator': 1, 'HIPAA': 1 };
    function hasCommented(topic) {
      if (BASE_COMMENTED[topic]) return true;
      var all = {};
      try { all = JSON.parse(localStorage.getItem('diagCommented') || '{}') || {}; } catch (e) { all = {}; }
      return !!all[topic];
    }
    function coveredCount() {
      return topics.filter(function (t) { return sliceIsDone(t.topic) || hasCommented(t.topic); }).length;
    }

    var detail = document.getElementById('dg-detail');
    var list = document.getElementById('dg-list');
    var locked = -1; // selected slice index, shown in the panel

    // The pie: one slice per topic, sized by question count. Solid =
    // Done, faded color = commented, pale = neither. Tapping a slice
    // selects it (its panel shows below, same as tapping its list row).
    var svg = document.getElementById('dg-pie');
    var CX = 210, CY = 210, R = 198;
    function drawPie() {
      if (!svg) return;
      var totalQ = topics.reduce(function (n, t) { return n + t.questions.length; }, 0);
      var parts = [];
      var ang = -Math.PI / 2;
      topics.forEach(function (t, i) {
        var sweep = (Math.PI * 2) * (t.questions.length / totalQ);
        var a0 = ang, a1 = ang + sweep; ang = a1;
        var fill, op;
        if (sliceIsDone(t.topic)) { fill = PALETTE[i % PALETTE.length]; op = '1'; }
        else if (hasCommented(t.topic)) { fill = PALETTE[i % PALETTE.length]; op = '0.45'; }
        else { fill = '#e2e8f0'; op = '1'; }
        var dim = (locked >= 0 && i !== locked) ? ';opacity:0.55' : '';
        parts.push('<path d="' + wedge(CX, CY, R, a0, a1) + '" fill="' + fill + '" fill-opacity="' + op + '" stroke="#fff" stroke-width="2" data-i="' + i + '" style="cursor:pointer' + dim + '"><title>' + esc(t.topic) + '</title></path>');
      });
      parts.push('<circle cx="' + CX + '" cy="' + CY + '" r="80" fill="#fff" stroke="#cbd5e1" stroke-width="2"></circle>');
      parts.push('<text x="' + CX + '" y="' + (CY - 2) + '" text-anchor="middle" font-size="30" font-weight="700" fill="#0f172a">' + coveredCount() + ' / 33</text>');
      parts.push('<text x="' + CX + '" y="' + (CY + 24) + '" text-anchor="middle" font-size="13" fill="#475569">topics covered</text>');
      svg.innerHTML = parts.join('');
      svg.querySelectorAll('path[data-i]').forEach(function (p) {
        p.addEventListener('click', function () {
          locked = +p.getAttribute('data-i');
          drawPie();
          draw();
          detail.scrollIntoView({ block: 'nearest' });
        });
      });
    }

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
        drawPie();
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
          drawPie();
        });
      });
      list.querySelectorAll('.dg-name').forEach(function (n) {
        n.addEventListener('click', function () {
          locked = +n.getAttribute('data-i');
          drawPie();
          draw();
          detail.scrollIntoView({ block: 'nearest' });
        });
      });
    }
    renderList();
    draw();
    drawPie();
  }).catch(function () {
    document.getElementById('dg-detail').textContent = 'Could not load the diagnostic questions.';
  });
})();
