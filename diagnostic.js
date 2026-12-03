// Diagnostic Chapter 1 (Damoni, Dec 1, 2026, via the Cognitive
// Psychology Bot): the page IS the pie. One slice per topic of the
// rebuilt Chapter 1 questions (nremt-ch1-new-diagnostic.json), sized
// by question count. He selects a slice, opens it (the topic's
// questions in the exam runner, scanned with Next/Back, comment sheet
// only), and the slice completes when HE taps Complete — manual only,
// never scored, never automatic. Solid = complete (diagCh1Done);
// faded = he has left a comment sheet on the topic (diagCh1Commented,
// written by diag-sheet.js on each successful send); pale = neither.
// Nothing here reads attempt history.
(function () {
  var PALETTE = ['#2563eb', '#0891b2', '#059669', '#65a30d', '#d97706', '#dc2626', '#7c3aed', '#db2777', '#0d9488', '#475569', '#9333ea'];
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function wedge(cx, cy, r, a0, a1) {
    var x0 = cx + r * Math.cos(a0), y0 = cy + r * Math.sin(a0);
    var x1 = cx + r * Math.cos(a1), y1 = cy + r * Math.sin(a1);
    var large = (a1 - a0) > Math.PI ? 1 : 0;
    return 'M' + cx + ' ' + cy + ' L' + x0.toFixed(1) + ' ' + y0.toFixed(1) + ' A' + r + ' ' + r + ' 0 ' + large + ' 1 ' + x1.toFixed(1) + ' ' + y1.toFixed(1) + ' Z';
  }
  document.getElementById('tp-main').hidden = false;

  function loadMap(k) { try { return JSON.parse(localStorage.getItem(k) || '{}') || {}; } catch (e) { return {}; } }

  fetch('nremt-ch1-new-diagnostic.json', { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (d) {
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

    var svg = document.getElementById('tp-pie');
    var detail = document.getElementById('tp-detail');
    var CX = 210, CY = 210, R = 198;
    var locked = -1;

    function isDone(t) { var r = loadMap('diagCh1Done')[t]; return !!(r && r.done); }
    function hasCommented(t) { return !!loadMap('diagCh1Commented')[t]; }
    function completeCount() { return topics.filter(function (t) { return isDone(t.topic); }).length; }

    var svgEl = document.getElementById('tp-pie');
    if (svgEl) svgEl.style.display = 'none';
    var hintEl = document.querySelector('.tp-center-hint');
    if (hintEl) hintEl.textContent = 'Each row is one topic. Complete = solid check · commented · viewed counts show as you scan. Tap a row to open it.';
    var rowsBox = document.getElementById('tp-rows');
    if (!rowsBox) {
      rowsBox = document.createElement('div');
      rowsBox.id = 'tp-rows';
      rowsBox.className = 'tp-rows';
      detail.parentNode.insertBefore(rowsBox, detail);
    }
    function viewedCount(t) {
      var v = loadMap('diagCh1Viewed')[t];
      return v ? Object.keys(v).length : 0;
    }
    function drawRows() {
      var parts = [];
      topics.forEach(function (t, i) {
        var done = isDone(t.topic);
        var state = done ? 'Complete \u2713' : (hasCommented(t.topic) ? 'commented' : 'not yet');
        parts.push('<button type="button" class="tp-row' + (i === locked ? ' tp-row-locked' : '') + '" data-i="' + i + '">' +
          '<span class="tp-row-n">' + (i + 1) + '.</span>' +
          '<span class="tp-chip-color" style="background:' + PALETTE[i % PALETTE.length] + '"></span>' +
          '<span class="tp-row-name">' + esc(t.topic) + '</span>' +
          '<span class="tp-row-count">' + viewedCount(t.topic) + ' of ' + t.questions.length + ' viewed</span>' +
          '<span class="tp-row-status">' + state + '</span></button>');
      });
      rowsBox.innerHTML = parts.join('');
      rowsBox.querySelectorAll('.tp-row').forEach(function (r) {
        r.addEventListener('click', function () {
          var i = +r.getAttribute('data-i');
          locked = (locked === i) ? -1 : i;
          drawRows();
          drawDetail();
        });
      });
    }
    function drawDetail() {
      if (locked < 0) {
        var cc = topics.filter(function (t) { return !isDone(t.topic) && hasCommented(t.topic); }).length;
        detail.innerHTML = '<p class="tp-detail-head">Diagnostic Chapter 1 — standing</p>' +
          '<p class="tp-detail-counts">' + completeCount() + ' of ' + topics.length + ' slices complete · ' + cc + ' commented</p>' +
          '<p class="tp-detail-hint">Tap a slice to open it. A slice completes only when you tap Complete.</p>';
        return;
      }
      var t = topics[locked];
      var done = isDone(t.topic);
      var state = done ? 'Complete — you marked this slice complete.' :
        (hasCommented(t.topic) ? 'You have commented on this slice. Not complete yet.' : 'Not covered yet — no comment on it, and not complete.');
      detail.innerHTML =
        '<p class="tp-detail-head"><span class="tp-chip-color" style="background:' + PALETTE[locked % PALETTE.length] + '"></span> ' + esc(t.topic) + '</p>' +
        '<p class="tp-detail-counts">Topic ' + (locked + 1) + ' of ' + topics.length + ' · ' + t.questions.length + ' questions · from Chapter 1, ' + esc(t.fromTest) + '</p>' +
        '<p>' + esc(state) + '</p>' +
        '<p><a class="tp-practice" href="exam.html?exam=nremt-ch1-new-diagnostic.json&topic=' + encodeURIComponent(t.topic) + '">Open this slice</a></p>' +
        '<p><button type="button" id="dg-complete">' + (done ? '✓ Complete — tap to undo' : 'Complete this slice') + '</button></p>';
      document.getElementById('dg-complete').addEventListener('click', function () {
        var all = loadMap('diagCh1Done');
        var cur = all[t.topic];
        all[t.topic] = { done: !(cur && cur.done), ts: Date.now() };
        try { localStorage.setItem('diagCh1Done', JSON.stringify(all)); } catch (e) {}
        drawRows();
        drawDetail();
      });
    }
    drawRows();
    drawDetail();
  }).catch(function () {
    document.getElementById('tp-detail').textContent = 'Could not load the diagnostic questions.';
  });
})();
