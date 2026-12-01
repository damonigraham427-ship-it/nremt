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

    function drawPie() {
      var doneMap = loadMap('diagCh1Done');
      var comMap = loadMap('diagCh1Commented');
      var parts = [];
      var ang = -Math.PI / 2;
      topics.forEach(function (t, i) {
        var sweep = (Math.PI * 2) * (t.questions.length / totalQ);
        var a0 = ang, a1 = ang + sweep; ang = a1;
        var fill, op;
        var dr = doneMap[t.topic];
        if (dr && dr.done) { fill = PALETTE[i % PALETTE.length]; op = '1'; }
        else if (comMap[t.topic]) { fill = PALETTE[i % PALETTE.length]; op = '0.45'; }
        else { fill = '#e2e8f0'; op = '1'; }
        var dim = (locked >= 0 && i !== locked) ? ';opacity:0.55' : '';
        parts.push('<path d="' + wedge(CX, CY, R, a0, a1) + '" fill="' + fill + '" fill-opacity="' + op + '" stroke="#fff" stroke-width="2" data-i="' + i + '" style="cursor:pointer' + dim + '"><title>' + esc(t.topic) + '</title></path>');
      });
      parts.push('<circle cx="' + CX + '" cy="' + CY + '" r="80" fill="#fff" stroke="#cbd5e1" stroke-width="2" id="tp-center-bg"></circle>');
      parts.push('<text id="tp-center-num" x="' + CX + '" y="' + (CY - 2) + '" text-anchor="middle" font-size="30" font-weight="700" fill="#0f172a">' + completeCount() + ' / ' + topics.length + '</text>');
      parts.push('<text id="tp-center-lab" x="' + CX + '" y="' + (CY + 24) + '" text-anchor="middle" font-size="13" fill="#475569">slices complete</text>');
      svg.innerHTML = parts.join('');
      svg.querySelectorAll('path[data-i]').forEach(function (p) {
        p.addEventListener('click', function () {
          locked = +p.getAttribute('data-i');
          drawPie();
          drawDetail();
        });
      });
      var bg = document.getElementById('tp-center-bg');
      if (bg) bg.addEventListener('click', function () { locked = -1; drawPie(); drawDetail(); });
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
        drawPie();
        drawDetail();
      });
    }
    drawPie();
    drawDetail();
  }).catch(function () {
    document.getElementById('tp-detail').textContent = 'Could not load the diagnostic questions.';
  });
})();
