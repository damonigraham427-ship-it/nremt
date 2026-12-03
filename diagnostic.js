// Diagnostic Chapter 1 (Damoni, Dec 1, 2026, via the Cognitive
// Psychology Bot; scroll book form Dec 2, 2026): the page is a SCROLL
// BOOK — every topic of the rebuilt Chapter 1 questions
// (nremt-ch1-new-diagnostic.json) is a section he scrolls through.
// No pie, no slice selection. Each section shows its viewed count
// (diagCh1Viewed, written by diag-sheet.js as he scans), whether he
// has commented (diagCh1Commented), an Open link into the topic's
// questions (exam runner, Next/Back scan, comment sheet only), and a
// Complete toggle — a slice completes only when HE taps it
// (diagCh1Done), manual only, never scored. Nothing here reads
// attempt history.
(function () {
  var PALETTE = ['#2563eb', '#0891b2', '#059669', '#65a30d', '#d97706', '#dc2626', '#7c3aed', '#db2777', '#0d9488', '#475569', '#9333ea'];
  var FILE = 'nremt-ch1-new-diagnostic.json';
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  document.getElementById('tp-main').hidden = false;
  var titleEl = document.getElementById('tp-title');
  if (titleEl) titleEl.textContent = 'Application Book';
  var noteEl = document.getElementById('tp-note');
  if (noteEl) noteEl.textContent = 'The extra books, in scroll format. First book: Diagnostic Chapter 1 — scroll its sections, open a slice to scan its questions, mark it Complete when you are done. Chapter 1 Draft 2 is below.';
  var hintEl = document.querySelector('.tp-center-hint');
  if (hintEl) hintEl.hidden = true;
  var svgEl = document.getElementById('tp-pie');
  if (svgEl) svgEl.style.display = 'none';

  function loadMap(k) { try { return JSON.parse(localStorage.getItem(k) || '{}') || {}; } catch (e) { return {}; } }

  fetch(FILE, { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (d) {
    var topics = [];
    var byTopic = {};
    (d.questions || []).forEach(function (q) {
      if (!byTopic[q.topic]) {
        byTopic[q.topic] = { topic: q.topic, fromTest: q.fromTest || '', n: q.topic_n || 0, questions: [] };
        topics.push(byTopic[q.topic]);
      }
      byTopic[q.topic].questions.push(q);
    });
    topics.sort(function (a, b) { return a.n - b.n; });
    var totalQ = topics.reduce(function (n, t) { return n + t.questions.length; }, 0);
    var detail = document.getElementById('tp-detail');
    var bookBox = document.getElementById('tp-book');
    if (!bookBox) {
      bookBox = document.createElement('div');
      bookBox.id = 'tp-book';
      bookBox.className = 'tp-book';
      detail.parentNode.insertBefore(bookBox, detail);
    }
    function isDone(t) { var r = loadMap('diagCh1Done')[t]; return !!(r && r.done); }
    function hasCommented(t) { return !!loadMap('diagCh1Commented')[t]; }
    function viewedCount(t) { var v = loadMap('diagCh1Viewed')[t]; return v ? Object.keys(v).length : 0; }
    function completeCount() { return topics.filter(function (t) { return isDone(t.topic); }).length; }
    function commentedCount() { return topics.filter(function (t) { return !isDone(t.topic) && hasCommented(t.topic); }).length; }

    function drawBook() {
      detail.innerHTML = '<p class="tp-detail-head">Diagnostic Chapter 1 — standing</p>' +
        '<p class="tp-detail-counts">' + completeCount() + ' of ' + topics.length + ' slices complete · ' + commentedCount() + ' commented · ' + totalQ + ' questions</p>';
      var parts = [];
      topics.forEach(function (t, i) {
        var done = isDone(t.topic);
        var state = done ? 'Complete ✓' : (hasCommented(t.topic) ? 'commented · not complete yet' : 'not covered yet');
        parts.push('<div class="tp-sec"><h3><span class="tp-chip-color" style="background:' + PALETTE[i % PALETTE.length] + '"></span> ' + (i + 1) + '. ' + esc(t.topic) + '</h3>' +
          '<p>' + viewedCount(t.topic) + ' of ' + t.questions.length + ' viewed · ' + state + ' · from Chapter 1, ' + esc(t.fromTest) + '</p>' +
          '<p><a class="tp-practice" href="exam.html?exam=' + encodeURIComponent(FILE) + '&topic=' + encodeURIComponent(t.topic) + '">Open this slice</a></p>' +
          '<p><button type="button" class="tp-done-btn" data-topic="' + esc(t.topic) + '">' + (done ? '✓ Complete — tap to undo' : 'Complete this slice') + '</button></p></div>');
      });
      bookBox.innerHTML = parts.join('');
      bookBox.querySelectorAll('.tp-done-btn').forEach(function (b) {
        b.addEventListener('click', function () {
          var t = b.getAttribute('data-topic');
          var all = loadMap('diagCh1Done');
          var cur = all[t];
          all[t] = { done: !(cur && cur.done), ts: Date.now() };
          try { localStorage.setItem('diagCh1Done', JSON.stringify(all)); } catch (e) {}
          drawBook();
        });
      });
    }
    drawBook();
  }).catch(function () {
    document.getElementById('tp-detail').textContent = 'Could not load the diagnostic questions.';
  });
})();
