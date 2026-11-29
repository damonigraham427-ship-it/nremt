// Chapter 1 — Diagnostic pie (Damoni, Nov 28, 2026): a second pie for
// Chapter 1 whose slices are the chapter's 33 TOPICS (the topic-level
// tests), one sampled question per topic, held in
// nremt-ch1-diagnostic.json. The pie is a sampler, not a status circle:
// slices are equal, nothing here reads or writes attempt history. Each
// slice opens its sampled question in the normal runner as a one-question
// topic run, where the question's Comment sheet (diag-sheet.js) is the
// point of the exercise.
(function () {
  var PALETTE = ['#2563eb', '#0891b2', '#059669', '#65a30d', '#d97706', '#dc2626', '#7c3aed', '#db2777', '#0d9488', '#475569', '#9333ea'];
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
  function shortTopic(t) { return t.length > 26 ? t.slice(0, 24) + '\u2026' : t; }
  function openHref(q) {
    return 'exam.html?exam=nremt-ch1-diagnostic.json&topic=' + encodeURIComponent(q.topic);
  }

  fetch('nremt-ch1-diagnostic.json', { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (d) {
    var qs = (d.questions || []).slice().sort(function (a, b) { return (a.topic_n || 0) - (b.topic_n || 0); });
    var svg = document.getElementById('dg-pie');
    var detail = document.getElementById('dg-detail');
    var CX = 210, CY = 210, R = 198;
    var parts = [];
    var step = (Math.PI * 2) / qs.length;
    qs.forEach(function (q, i) {
      var a0 = -Math.PI / 2 + i * step;
      parts.push('<path d="' + wedge(CX, CY, R, a0, a0 + step) + '" fill="' + PALETTE[i % PALETTE.length] + '" stroke="#fff" stroke-width="2" data-i="' + i + '"><title>' + esc(q.topic) + '</title></path>');
    });
    parts.push('<circle cx="' + CX + '" cy="' + CY + '" r="80" fill="#fff" stroke="#cbd5e1" stroke-width="2" id="dg-center-bg"></circle>');
    parts.push('<text id="dg-center-num" x="' + CX + '" y="' + (CY - 2) + '" text-anchor="middle" font-size="30" font-weight="700" fill="#0f172a"></text>');
    parts.push('<text id="dg-center-lab" x="' + CX + '" y="' + (CY + 24) + '" text-anchor="middle" font-size="13" fill="#475569"></text>');
    svg.innerHTML = parts.join('');

    var preview = -1, locked = -1;
    function active() { return preview >= 0 ? preview : locked; }
    function draw() {
      var ai = active();
      svg.querySelectorAll('path[data-i]').forEach(function (p) {
        p.style.opacity = (ai < 0 || +p.getAttribute('data-i') === ai) ? '1' : '0.3';
      });
      var num = document.getElementById('dg-center-num');
      var lab = document.getElementById('dg-center-lab');
      if (ai >= 0) {
        var q = qs[ai];
        num.textContent = 'Topic ' + (ai + 1);
        num.setAttribute('fill', PALETTE[ai % PALETTE.length]);
        lab.textContent = shortTopic(q.topic);
      } else {
        num.textContent = '33';
        num.setAttribute('fill', '#0f172a');
        lab.textContent = 'topics sampled';
      }
      if (ai < 0) {
        detail.innerHTML = '<p class="tp-detail-hint">Pick a slice \u2014 its sampled question shows here.</p>';
        return;
      }
      var s = qs[ai];
      detail.innerHTML =
        '<p class="tp-detail-head"><span class="tp-chip-color" style="background:' + PALETTE[ai % PALETTE.length] + '"></span> ' + esc(s.topic) + '</p>' +
        '<p class="tp-detail-counts">Topic ' + (ai + 1) + ' of 33 \u00B7 sampled from Chapter 1, ' + esc(s.fromTest) + '</p>' +
        '<p>' + esc(s.question) + '</p>' +
        '<p><a class="tp-practice" href="' + openHref(s) + '">Open this question</a></p>' +
        '<p class="tp-detail-hint">On the question, tap \u201CComment sheet\u201D to say what you want to learn about this subject.</p>';
    }
    function sliceFromEvent(ev) {
      var t = ev.target;
      if (t && t.getAttribute && t.getAttribute('data-i') !== null) return +t.getAttribute('data-i');
      return -2;
    }
    svg.addEventListener('pointermove', function (ev) {
      var i = sliceFromEvent(ev);
      if (i >= 0 && i !== preview) { preview = i; draw(); }
    });
    svg.addEventListener('pointerleave', function () { if (preview >= 0) { preview = -1; draw(); } });
    svg.addEventListener('click', function (ev) {
      if (ev.target.id === 'dg-center-bg' || ev.target.id === 'dg-center-num' || ev.target.id === 'dg-center-lab') {
        locked = -1; preview = -1; draw(); return;
      }
      var i = sliceFromEvent(ev);
      if (i >= 0) { locked = (locked === i) ? -1 : i; preview = -1; draw(); }
    });

    var list = document.getElementById('dg-list');
    list.innerHTML = qs.map(function (q, i) {
      return '<div class="tp-topic-row"><span class="tp-topic-name">' + (i + 1) + '. ' + esc(q.topic) + '</span>' +
        '<span class="tp-topic-meta">' + esc(q.fromTest) + '</span>' +
        '<a class="tp-practice" href="' + openHref(q) + '">Open</a></div>';
    }).join('');
    draw();
  }).catch(function () {
    document.getElementById('dg-detail').textContent = 'Could not load the diagnostic questions.';
  });
})();
