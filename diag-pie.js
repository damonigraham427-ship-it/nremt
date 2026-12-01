// New Chapter 1 pie for the NREMT chapter selection page (Damoni,
// Nov 30, 2026): the diagnostic pie — the same pie that sits on
// topics.html?ch=1 — rendered in its own "New Chapter 1" section on
// the hub, directly under the Diagnostic Chapter 1 entry. It reads
// the same records (diagDone / diagCommented + the seeded comments),
// so both copies fill together. Self-contained: its own palette and
// helpers, mount-relative DOM (no topics-page ids).
(function () {
  var PALETTE = ['#2563eb', '#0891b2', '#059669', '#65a30d', '#d97706', '#dc2626', '#7c3aed', '#db2777', '#0d9488', '#475569', '#9333ea'];
  // Seeded commented topics (see topics.js for the full note): the
  // comments predate or bypass the diagCommented key; the outbox
  // holds them permanently, so the seed is a fact.
  var DG_BASE_COMMENTED = { 'medical control': 1, 'automated external defibrillator': 1, 'HIPAA': 1, 'intravenous therapy': 1 };

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function wedge(cx, cy, r, a0, a1) {
    if (a1 - a0 >= Math.PI * 2) a1 = a0 + Math.PI * 2 - 0.0001;
    var x0 = cx + r * Math.cos(a0), y0 = cy + r * Math.sin(a0);
    var x1 = cx + r * Math.cos(a1), y1 = cy + r * Math.sin(a1);
    var large = (a1 - a0) > Math.PI ? 1 : 0;
    return 'M' + cx + ' ' + cy + ' L' + x0.toFixed(1) + ' ' + y0.toFixed(1) + ' A' + r + ' ' + r + ' 0 ' + large + ' 1 ' + x1.toFixed(1) + ' ' + y1.toFixed(1) + ' Z';
  }

  var styleDone = false;
  function injectStyle() {
    if (styleDone) return; styleDone = true;
    var st = document.createElement('style');
    st.textContent = '.nc1-section{margin:30px auto 6px;max-width:560px;text-align:center}' +
      '.nc1-section h2{font-size:22px;margin:0 0 6px;color:var(--ink,#0f172a)}' +
      '.nc1-note{color:#475569;font-size:14px;margin:0 auto 8px;max-width:520px}' +
      '.nc1-pie{width:100%;max-width:420px;height:auto;display:block;margin:6px auto}' +
      '.nc1-detail{max-width:560px;margin:10px auto;text-align:left}';
    document.head.appendChild(st);
  }

  window.renderDiagPieInto = function (mount) {
    if (!mount) return;
    injectStyle();
    mount.innerHTML =
      '<p class="nc1-note">This pie fills in from the diagnostic: a slice turns faded color once you leave a comment sheet on that topic in the diagnostic, and solid when you mark it Done there.</p>' +
      '<p><a class="tp-practice" href="diagnostic.html">Chapter 1 \u2014 Diagnostic \u2014 every question, with comment sheets</a></p>' +
      '<svg class="nc1-pie" viewBox="0 0 420 420" role="img" aria-label="Chapter 1 diagnostic pie"></svg>' +
      '<div class="nc1-detail"></div>';
    var svg = mount.querySelector('.nc1-pie');
    var detail = mount.querySelector('.nc1-detail');

    var doneMap = {};
    try { doneMap = JSON.parse(localStorage.getItem('diagDone') || '{}') || {}; } catch (e) { doneMap = {}; }
    var commentedMap = {};
    try { commentedMap = JSON.parse(localStorage.getItem('diagCommented') || '{}') || {}; } catch (e) { commentedMap = {}; }
    function isDone(t) { var r = doneMap[t]; return !!(r && r.done); }
    function hasCommented(t) { return !!DG_BASE_COMMENTED[t] || !!commentedMap[t]; }

    fetch('nremt-ch1-diagnostic.json', { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (d) {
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
      var covered = topics.filter(function (t) { return isDone(t.topic) || hasCommented(t.topic); }).length;
      var CX = 210, CY = 210, R = 198;
      var locked = -1;
      function drawPie() {
        var parts = [];
        var ang = -Math.PI / 2;
        topics.forEach(function (t, i) {
          var sweep = (Math.PI * 2) * (t.questions.length / totalQ);
          var a0 = ang, a1 = ang + sweep; ang = a1;
          var fill, op;
          if (isDone(t.topic)) { fill = PALETTE[i % PALETTE.length]; op = '1'; }
          else if (hasCommented(t.topic)) { fill = PALETTE[i % PALETTE.length]; op = '0.45'; }
          else { fill = '#e2e8f0'; op = '1'; }
          var dim = (locked >= 0 && i !== locked) ? ';opacity:0.55' : '';
          parts.push('<path d="' + wedge(CX, CY, R, a0, a1) + '" fill="' + fill + '" fill-opacity="' + op + '" stroke="#fff" stroke-width="2" data-i="' + i + '" style="cursor:pointer' + dim + '"><title>' + esc(t.topic) + '</title></path>');
        });
        parts.push('<circle class="nc1-center-bg" cx="' + CX + '" cy="' + CY + '" r="80" fill="#fff" stroke="#cbd5e1" stroke-width="2"></circle>');
        parts.push('<text x="' + CX + '" y="' + (CY - 2) + '" text-anchor="middle" font-size="30" font-weight="700" fill="#0f172a">' + covered + ' / 33</text>');
        parts.push('<text x="' + CX + '" y="' + (CY + 24) + '" text-anchor="middle" font-size="13" fill="#475569">topics covered</text>');
        svg.innerHTML = parts.join('');
        svg.querySelectorAll('path[data-i]').forEach(function (p) {
          p.addEventListener('click', function () {
            locked = +p.getAttribute('data-i');
            drawPie();
            drawDetail();
          });
        });
        var bg = svg.querySelector('.nc1-center-bg');
        if (bg) bg.addEventListener('click', function () { locked = -1; drawPie(); drawDetail(); });
      }
      function drawDetail() {
        if (locked < 0) {
          var dc = topics.filter(function (t) { return isDone(t.topic); }).length;
          var cc = topics.filter(function (t) { return !isDone(t.topic) && hasCommented(t.topic); }).length;
          detail.innerHTML = '<p class="tp-detail-head">Chapter 1 \u2014 diagnostic standing</p>' +
            '<p class="tp-detail-counts">' + covered + ' of 33 topics covered \u00B7 ' + cc + ' commented \u00B7 ' + dc + ' marked Done</p>' +
            '<p class="tp-detail-hint">Tap a slice to see that topic\u2019s standing. Work the slices in the diagnostic \u2014 this pie updates from there.</p>';
          return;
        }
        var t = topics[locked];
        var state = isDone(t.topic) ? 'Marked Done in the diagnostic.' :
          (hasCommented(t.topic) ? 'You have commented on this slice in the diagnostic.' : 'Not covered yet \u2014 no comment on it, and not marked Done.');
        detail.innerHTML =
          '<p class="tp-detail-head"><span class="tp-chip-color" style="background:' + PALETTE[locked % PALETTE.length] + '"></span> ' + esc(t.topic) + '</p>' +
          '<p class="tp-detail-counts">Topic ' + (locked + 1) + ' of 33 \u00B7 ' + t.questions.length + ' questions \u00B7 from Chapter 1, ' + esc(t.fromTest) + '</p>' +
          '<p>' + esc(state) + '</p>' +
          '<p><a class="tp-practice" href="exam.html?exam=nremt-ch1-diagnostic.json&topic=' + encodeURIComponent(t.topic) + '">Open this slice in the diagnostic</a></p>';
      }
      drawPie();
      drawDetail();
    }).catch(function () {
      detail.textContent = 'Could not load the diagnostic questions.';
    });
  };
})();
