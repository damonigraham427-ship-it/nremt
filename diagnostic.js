// Chapter 1 — Diagnostic pie (Damoni, Nov 28, 2026; full sets restored the
// same night): a second pie for Chapter 1 whose slices are the chapter's
// 33 TOPICS (the topic-level tests). Each slice holds that topic's FULL
// question set from the regular sets — 238 questions total — held in
// nremt-ch1-diagnostic.json. This is a commenting instrument for
// custom-designing his exam: he opens a slice, pages through its
// questions, and comments (via the Comment sheet, diag-sheet.js) only on
// the questions that pertain to him. Many questions stay totally
// unanswered, by design — nothing here reads or writes attempt history,
// and the diagnostic file is not in the site index, so no status page,
// pie, or list ever reads it.
// Each slice panel also carries a Done button (Damoni, Nov 28, 2026):
// a diagnostic-local toggle in localStorage 'diagDone' ({topic:
// {done, ts}}), synced by the NREMT copy of sync.js with newest-ts-wins
// merging. Nothing else reads that key — the regular Chapter 1 pie,
// attempts, and the Population list are untouched by it.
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
  function openHref(topic) {
    return 'exam.html?exam=nremt-ch1-diagnostic.json&topic=' + encodeURIComponent(topic);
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
    var total = all.length;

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

    var svg = document.getElementById('dg-pie');
    var detail = document.getElementById('dg-detail');
    var CX = 210, CY = 210, R = 198;
    var parts = [];
    var ang = -Math.PI / 2;
    topics.forEach(function (t, i) {
      var sweep = (Math.PI * 2) * (t.questions.length / total);
      t.a0 = ang; t.a1 = ang + sweep; ang = t.a1;
      parts.push('<path d="' + wedge(CX, CY, R, t.a0, t.a1) + '" fill="' + PALETTE[i % PALETTE.length] + '" stroke="#fff" stroke-width="2" data-i="' + i + '"><title>' + esc(t.topic) + '</title></path>');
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
        var t = topics[ai];
        num.textContent = t.questions.length + ' qs';
        num.setAttribute('fill', PALETTE[ai % PALETTE.length]);
        lab.textContent = shortTopic(t.topic);
      } else {
        num.textContent = String(total);
        num.setAttribute('fill', '#0f172a');
        lab.textContent = 'questions \u00B7 33 topics';
      }
      if (ai < 0) {
        detail.innerHTML = '<p class="tp-detail-hint">Pick a slice \u2014 its full question set shows here.</p>';
        return;
      }
      var s = topics[ai];
      var qlist = s.questions.map(function (q, j) {
        return '<p class="dg-qline">' + (j + 1) + '. ' + esc(q.question) + '</p>';
      }).join('');
      detail.innerHTML =
        '<p class="tp-detail-head"><span class="tp-chip-color" style="background:' + PALETTE[ai % PALETTE.length] + '"></span> ' + esc(s.topic) + '</p>' +
        '<p class="tp-detail-counts">Topic ' + (ai + 1) + ' of 33 \u00B7 ' + s.questions.length + ' questions \u00B7 from Chapter 1, ' + esc(s.fromTest) + '</p>' +
        '<p><a class="tp-practice" href="' + openHref(s.topic) + '">Open this slice</a> <button type="button" class="dg-done-btn">' + (sliceIsDone(s.topic) ? '\u2713 Done \u2014 tap to undo' : 'Done') + '</button></p>' +
        '<p class="tp-detail-hint">Inside, page through the questions and tap \u201CComment sheet\u201D on the ones that pertain to you. Leaving questions unanswered is by design.</p>' +
        qlist;
      var dBtn = detail.querySelector('.dg-done-btn');
      if (dBtn) dBtn.addEventListener('click', function () {
        setSliceDone(s.topic, !sliceIsDone(s.topic));
        draw();
        renderList();
      });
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
    function renderList() {
      list.innerHTML = topics.map(function (t, i) {
        return '<div class="tp-topic-row"><span class="tp-topic-name">' + (i + 1) + '. ' + esc(t.topic) + (sliceIsDone(t.topic) ? ' \u00B7 \u2713 Done' : '') + '</span>' +
          '<span class="tp-topic-meta">' + esc(t.fromTest) + ' \u00B7 ' + t.questions.length + ' questions</span>' +
          '<a class="tp-practice" href="' + openHref(t.topic) + '">Open</a></div>';
      }).join('');
    }
    renderList();
    draw();
  }).catch(function () {
    document.getElementById('dg-detail').textContent = 'Could not load the diagnostic questions.';
  });
})();
