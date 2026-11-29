// Supporting info — per-topic pamphlet, PAGED by question (NREMT only).
// Data: supporting-info.json keyed by file -> topic -> entry.
// Entry: {what, details[], history, economics, science} (missing sections
// stay out) plus optional perQuestion: {exact question text -> same
// section shape}. Pamphlet shape (Damoni, Nov 28, 2026): pressing
// Supporting info opens the pamphlet; page 1 is the topic Overview (the
// general sections); each following page is ONE specific question in
// the slice, in the slice's question order, holding that question's
// supporting information; the ◀ ▶ arrows page through them with a
// position readout ("Question X of N"). Opening from an exam question
// lands on that question's page. Topics with no question pages show
// the Overview alone, as before.
// Comment channels, kept clearly separate and in different places:
//  - "supporting-info": comment to Edison about the supporting info itself,
//    sent from inside the supporting info panel (QA on the info).
//  - "cogpsych": comment to the Cognitive Psychology Bot, sent from its own
//    button + panel on the EXAM page, beside Quality review / Further
//    research at question level. It is NOT part of the supporting panel.
//  - "nomenclature": the "What I don't know" button on the exam page —
//    each term he adds saves to his synced 'nomenclatureList' and also
//    rides the outbox as its own report type.
// All ride examSync.sendReport. Panels are inline section toggles:
// opening one never navigates, so an exam in progress keeps its place.
(function () {
  var DATA = null;
  var cur = { file: null, topic: null };

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  var loadWaiters = null;
  function load(cb) {
    if (DATA) return cb(DATA);
    if (loadWaiters) { loadWaiters.push(cb); return; }
    loadWaiters = [cb];
    var tries = 0;
    (function attempt() {
      fetch('supporting-info.json', { cache: 'no-store' })
        .then(function (r) { if (!r.ok) throw new Error('http ' + r.status); return r.json(); })
        .then(function (j) { finish(j || {}); })
        .catch(function () {
          if (++tries < 4) { setTimeout(attempt, 1500); return; }
          finish({});
        });
    })();
    function finish(j) {
      DATA = j;
      var ws = loadWaiters; loadWaiters = null;
      ws.forEach(function (w) { w(DATA); });
    }
  }

  function entryFor(file, topic) {
    if (!DATA || !file || !topic) return null;
    return (DATA[file] && DATA[file][topic]) || null;
  }

  function sendReport(report, statusEl, textEl) {
    if (!window.examSync || !window.examSync.sendReport) {
      statusEl.textContent = 'Sending is not available right now.';
      return;
    }
    statusEl.textContent = 'Sending\u2026';
    window.examSync.sendReport(report).then(function () {
      statusEl.textContent = 'Sent.';
      textEl.value = '';
    }).catch(function () {
      statusEl.textContent = 'Could not send \u2014 check connection and try again.';
    });
  }

  // ---------- supporting info panel (Edison channel only) ----------
  var panel, bodyEl, selEl, edText, edStatus, titleEl;

  function buildPanel() {
    if (panel) return;
    var st = document.createElement('style');
    st.textContent =
      '#supporting-panel{border:2px solid #0f766e}' +
      '#supporting-panel h4{margin:14px 0 4px;font-size:15px;color:#0f766e}' +
      '#supporting-panel p{margin:2px 0 6px}' +
      '#supporting-panel ul{margin:2px 0 6px;padding-left:20px}' +
      '.sup-channel{border-top:1px solid #cbd5e1;margin-top:14px;padding-top:10px}' +
      '.sup-channel h4{color:#0f172a}' +
      '.sup-bot-note{font-size:13px;color:#475569;margin:0 0 6px}' +
      '.sup-pq{border-top:1px solid #cbd5e1;margin-top:14px;padding-top:6px;scroll-margin-top:64px}' +
      '.sup-pq-q{font-size:13px;color:#475569}' +
      '.sup-pager{position:sticky;top:8px;background:#fff;border:1px solid #0f766e;border-radius:8px;padding:6px 10px;display:flex;align-items:center;gap:10px;z-index:5;margin-top:14px}' +
      '.sup-pager button{font-size:16px;padding:2px 12px}' +
      '.sup-pager button:disabled{opacity:0.35}' +
      '.sup-pg-label{font-size:13px;color:#475569}' +
      '.tp-sup-btn{margin-left:8px;font-size:13px}';
    document.head.appendChild(st);

    panel = document.createElement('section');
    panel.id = 'supporting-panel';
    panel.className = 'note-card';
    panel.hidden = true;
    panel.innerHTML =
      '<h3>&#128214; Supporting info &#8212; <span id="sup-title"></span></h3>' +
      '<div id="sup-body"></div>' +
      '<div class="sup-channel">' +
        '<h4>Comment to Edison &#8212; about this supporting info</h4>' +
        '<p class="sup-bot-note">Quality or accuracy of the information above. Goes to Edison, like a quality note.</p>' +
        '<label>Section: <select id="sup-section">' +
          '<option>General</option><option>What it is</option><option>Details</option>' +
          '<option>History</option><option>Economics</option><option>Science beside it</option>' +
        '</select></label>' +
        '<textarea id="sup-ed-comment" class="note-area" rows="3" placeholder="What is wrong, missing, or unclear in this supporting info&#8230;"></textarea>' +
        '<button id="sup-ed-send" type="button">Send to Edison</button>' +
        '<p id="sup-ed-status" role="status"></p>' +
      '</div>' +
      '<p><button id="sup-close" type="button">Close</button></p>';
    var main = document.querySelector('main') || document.body;
    main.appendChild(panel);

    titleEl = panel.querySelector('#sup-title');
    bodyEl = panel.querySelector('#sup-body');
    selEl = panel.querySelector('#sup-section');
    edText = panel.querySelector('#sup-ed-comment');
    edStatus = panel.querySelector('#sup-ed-status');

    panel.querySelector('#sup-close').addEventListener('click', function () { panel.hidden = true; });
    panel.querySelector('#sup-ed-send').addEventListener('click', sendToEdison);
  }

  function sendToEdison() {
    var text = edText.value.trim();
    if (!text) { edStatus.textContent = 'Write the comment first.'; return; }
    var item = { topic: cur.topic, section: selEl.value, comment: text };
    var report = {
      id: 'si' + Date.now(),
      ts: new Date().toISOString(),
      page: 'supporting-info',
      type: 'supporting-info',
      file: cur.file,
      groups: [{ title: cur.file + ' \u2014 ' + cur.topic + ' (supporting info)', items: [item] }]
    };
    sendReport(report, edStatus, edText);
  }

  function sectionsHtml(e) {
    var h = '';
    if (e.what) h += '<h4>What it is</h4><p>' + esc(e.what) + '</p>';
    if (e.details && e.details.length) {
      h += '<h4>Details</h4><ul>' + e.details.map(function (d) { return '<li>' + esc(d) + '</li>'; }).join('') + '</ul>';
    }
    if (e.history) h += '<h4>History</h4><p>' + esc(e.history) + '</p>';
    if (e.economics) h += '<h4>Economics</h4><p>' + esc(e.economics) + '</p>';
    if (e.science) h += '<h4>Science beside it</h4><p>' + esc(e.science) + '</p>';
    return h;
  }

  // Paged pamphlet (Damoni, Nov 28, 2026): pages[0] is the Overview
  // (general sections); pages[1..N] are one page per question section,
  // in stored order. pageIdx = the page showing now.
  var pages = [];
  var pageIdx = 0;

  function buildPages(e, currentQuestion) {
    pages = [{ label: 'Overview', html: sectionsHtml(e) || '<p>No supporting info for this topic yet.</p>' }];
    pageIdx = 0;
    if (e.perQuestion) {
      Object.keys(e.perQuestion).forEach(function (q, i) {
        var pq = e.perQuestion[q] || {};
        pages.push({ label: q, html: '<p class="sup-pq-q">' + esc(q) + '</p>' + sectionsHtml(pq) });
        if (currentQuestion && q === currentQuestion) pageIdx = i + 1;
      });
    }
  }

  function pagerHtml() {
    if (pages.length < 2) return '';
    return '<div class="sup-pager" id="sup-pager">' +
      '<button type="button" id="sup-pg-prev" aria-label="Previous page">&#9664;</button>' +
      '<span class="sup-pg-label" id="sup-pg-label"></span>' +
      '<button type="button" id="sup-pg-next" aria-label="Next page">&#9654;</button>' +
      '</div><div id="sup-page"></div>';
  }

  function showPage(i) {
    if (i < 0 || i >= pages.length) return;
    pageIdx = i;
    var pageEl = panel.querySelector('#sup-page');
    var label = panel.querySelector('#sup-pg-label');
    if (pages.length < 2) {
      bodyEl.innerHTML = pages[0].html;
      return;
    }
    if (pageEl) pageEl.innerHTML = pages[i].html;
    if (label) {
      var nQ = pages.length - 1;
      label.textContent = i === 0
        ? 'Overview \u00B7 ' + nQ + ' question page' + (nQ === 1 ? '' : 's')
        : 'Question ' + i + ' of ' + nQ;
    }
    var prev = panel.querySelector('#sup-pg-prev');
    var next = panel.querySelector('#sup-pg-next');
    if (prev) prev.disabled = pageIdx <= 0;
    if (next) next.disabled = pageIdx >= pages.length - 1;
  }

  function goPage(i) {
    if (i < 0 || i >= pages.length || i === pageIdx) return;
    showPage(i);
    var bar = panel.querySelector('#sup-pager');
    if (bar) bar.scrollIntoView({ block: 'start' });
  }

  window.openSupporting = function (file, topic, question) {
    buildPanel();
    load(function () {
      cur = { file: file, topic: topic };
      titleEl.textContent = topic || '';
      buildPages(entryFor(file, topic) || {}, question || null);
      bodyEl.innerHTML = pages.length < 2 ? pages[0].html : pagerHtml();
      edStatus.textContent = '';
      panel.hidden = false;
      var prev = panel.querySelector('#sup-pg-prev');
      var next = panel.querySelector('#sup-pg-next');
      if (prev) prev.addEventListener('click', function () { goPage(pageIdx - 1); });
      if (next) next.addEventListener('click', function () { goPage(pageIdx + 1); });
      showPage(pageIdx);
      panel.scrollIntoView({ block: 'nearest' });
    });
  };

  // ---------- exam page ----------
  function examFile() {
    var m = /[?&]exam=([^&]+)/.exec(location.search || '');
    return m ? decodeURIComponent(m[1]) : null;
  }
  function examTopic() {
    var tb = document.getElementById('topic-bar');
    if (!tb || !tb.textContent) return null;
    var t = tb.textContent.replace(/^Topic:\s*/, '');
    var cut = t.indexOf(' \u00B7 Chapter');
    return (cut >= 0 ? t.slice(0, cut) : t).trim() || null;
  }
  function examQuestion() {
    var q = document.getElementById('question-text');
    return q ? q.textContent : '';
  }

  // Cognitive Psychology Bot channel: its own button + panel on the exam
  // page, a peer of Quality review / Further research at question level.
  var cgPanel, cgQ, cgText, cgStatus;

  function buildCogPanel(anchorPanel) {
    if (cgPanel) return;
    cgPanel = document.createElement('section');
    cgPanel.id = 'cogpsych-panel';
    cgPanel.className = 'note-card';
    cgPanel.hidden = true;
    cgPanel.innerHTML =
      '<h3>&#129504; Comment to the Cognitive Psychology Bot &#8212; this question</h3>' +
      '<p class="sup-bot-note">Separate channel. This goes to the Cognitive Psychology Bot chat &#8212; not to Edison.</p>' +
      '<p id="cogpsych-q" class="np-q"></p>' +
      '<textarea id="cogpsych-comment" class="note-area" rows="3" placeholder="Comment for the Cognitive Psychology Bot&#8230;"></textarea>' +
      '<button id="cogpsych-send" type="button">Send to Cognitive Psychology Bot</button>' +
      '<button id="cogpsych-close" type="button">Close</button>' +
      '<p id="cogpsych-status" role="status"></p>';
    anchorPanel.parentNode.insertBefore(cgPanel, anchorPanel.nextSibling);
    cgQ = cgPanel.querySelector('#cogpsych-q');
    cgText = cgPanel.querySelector('#cogpsych-comment');
    cgStatus = cgPanel.querySelector('#cogpsych-status');
    cgPanel.querySelector('#cogpsych-close').addEventListener('click', function () { cgPanel.hidden = true; });
    cgPanel.querySelector('#cogpsych-send').addEventListener('click', sendToCogBot);
  }

  function sendToCogBot() {
    var text = cgText.value.trim();
    if (!text) { cgStatus.textContent = 'Write the comment first.'; return; }
    var f = examFile(), t = examTopic();
    var item = { topic: t, section: 'General', comment: text, question: examQuestion() };
    var report = {
      id: 'cp' + Date.now(),
      ts: new Date().toISOString(),
      page: 'supporting-info',
      type: 'cogpsych',
      file: f,
      groups: [{ title: f + ' \u2014 ' + t + ' (cogpsych comment)', items: [item] }]
    };
    sendReport(report, cgStatus, cgText);
  }

  // ---------- "What I don't know" — nomenclature list (exam page) ----------
  // Damoni, Nov 28, 2026: a button to list terms/names he doesn't know
  // instead of writing notes. The list saves to localStorage key
  // 'nomenclatureList' (synced via sync.js EXACT_KEYS, nremt copy only)
  // and each added entry also rides the outbox as type 'nomenclature'
  // with the current file/topic/question as context.
  var NOM_KEY = 'nomenclatureList';
  var nomPanel, nomInput, nomListEl, nomStatus, nomCtx;

  function nomRead() {
    try {
      var v = JSON.parse(localStorage.getItem(NOM_KEY) || '[]');
      return Array.isArray(v) ? v : [];
    } catch (e) { return []; }
  }
  function nomWrite(list) {
    try { localStorage.setItem(NOM_KEY, JSON.stringify(list)); } catch (e) {}
  }
  function nomRender() {
    var list = nomRead();
    nomListEl.innerHTML = '';
    if (!list.length) {
      nomListEl.innerHTML = '<p class="sup-bot-note">Nothing listed yet.</p>';
      return;
    }
    list.slice().reverse().forEach(function (en) {
      var row = document.createElement('div');
      row.className = 'nom-row';
      var left = document.createElement('span');
      left.textContent = en.term;
      if (en.topic) {
        var ctx = document.createElement('span');
        ctx.className = 'nom-ctx';
        ctx.textContent = ' \u2014 ' + en.topic;
        left.appendChild(ctx);
      }
      var del = document.createElement('button');
      del.type = 'button';
      del.textContent = 'Delete';
      del.addEventListener('click', function () {
        nomWrite(nomRead().filter(function (x) { return x.id !== en.id; }));
        nomRender();
      });
      row.appendChild(left);
      row.appendChild(del);
      nomListEl.appendChild(row);
    });
  }
  function buildNomPanel(anchorPanel) {
    if (nomPanel) return;
    var st = document.createElement('style');
    st.textContent =
      '.nom-row{display:flex;justify-content:space-between;align-items:center;gap:8px;margin:4px 0}' +
      '.nom-ctx{color:#475569;font-size:13px}' +
      '#nom-input{width:70%;padding:4px 6px;margin-right:6px}';
    document.head.appendChild(st);
    nomPanel = document.createElement('section');
    nomPanel.id = 'nomenclature-panel';
    nomPanel.className = 'note-card';
    nomPanel.hidden = true;
    nomPanel.innerHTML =
      '<h3>What I don&#8217;t know &#8212; nomenclature list</h3>' +
      '<p class="sup-bot-note">Terms or names to overhaul. Each entry saves to your list and is sent to Edison.</p>' +
      '<p id="nom-ctx" class="sup-bot-note"></p>' +
      '<input id="nom-input" type="text" placeholder="Term or name I don&#8217;t know&#8230;">' +
      '<button id="nom-add" type="button">Add</button>' +
      '<div id="nom-list"></div>' +
      '<p><button id="nom-close" type="button">Close</button></p>' +
      '<p id="nom-status" role="status"></p>';
    anchorPanel.parentNode.insertBefore(nomPanel, anchorPanel.nextSibling);
    nomInput = nomPanel.querySelector('#nom-input');
    nomListEl = nomPanel.querySelector('#nom-list');
    nomStatus = nomPanel.querySelector('#nom-status');
    nomCtx = nomPanel.querySelector('#nom-ctx');
    nomPanel.querySelector('#nom-close').addEventListener('click', function () { nomPanel.hidden = true; });
    nomPanel.querySelector('#nom-add').addEventListener('click', nomAdd);
    nomInput.addEventListener('keydown', function (ev) { if (ev.key === 'Enter') nomAdd(); });
  }
  function nomAdd() {
    var term = nomInput.value.trim();
    if (!term) { nomStatus.textContent = 'Type the term first.'; return; }
    var f = examFile(), t = examTopic(), q = examQuestion();
    var entry = { id: 'n' + Date.now(), term: term, file: f, topic: t, question: q, ts: new Date().toISOString() };
    var list = nomRead();
    list.push(entry);
    nomWrite(list);
    nomRender();
    var item = { topic: t, section: 'Nomenclature', comment: term, question: q };
    var report = {
      id: 'nom' + Date.now(),
      ts: new Date().toISOString(),
      page: 'nomenclature',
      type: 'nomenclature',
      file: f,
      groups: [{ title: f + ' \u2014 ' + t + ' (nomenclature)', items: [item] }]
    };
    sendReport(report, nomStatus, nomInput);
  }

  function wireExam() {
    var anchor = document.getElementById('research-btn');
    if (!anchor) return false;
    var btn = document.createElement('button');
    btn.id = 'supporting-btn';
    btn.type = 'button';
    btn.innerHTML = '&#128214; Supporting info';
    btn.hidden = true;
    anchor.parentNode.insertBefore(btn, anchor.nextSibling);
    btn.addEventListener('click', function () {
      var f = examFile(), t = examTopic();
      if (f && t) window.openSupporting(f, t, examQuestion());
    });

    var cgBtn = document.createElement('button');
    cgBtn.id = 'cogpsych-btn';
    cgBtn.type = 'button';
    cgBtn.innerHTML = '&#129504; Cognitive Psychology Bot';
    btn.parentNode.insertBefore(cgBtn, btn.nextSibling);
    var rp = document.getElementById('research-panel');
    buildCogPanel(rp || anchor);
    cgBtn.addEventListener('click', function () {
      cgQ.textContent = examQuestion();
      cgStatus.textContent = '';
      cgPanel.hidden = false;
      cgPanel.scrollIntoView({ block: 'nearest' });
    });

    var nomBtn = document.createElement('button');
    nomBtn.id = 'nom-btn';
    nomBtn.type = 'button';
    nomBtn.textContent = 'What I don\u2019t know';
    cgBtn.parentNode.insertBefore(nomBtn, cgBtn.nextSibling);
    buildNomPanel(cgPanel);
    nomBtn.addEventListener('click', function () {
      var t = examTopic();
      nomCtx.textContent = t ? ('Adding from: ' + t) : '';
      nomStatus.textContent = '';
      nomRender();
      nomPanel.hidden = false;
      nomPanel.scrollIntoView({ block: 'nearest' });
    });

    load(function () {
      function checkBtn() {
        var f = examFile(), t = examTopic();
        btn.hidden = !(f && t && entryFor(f, t));
      }
      checkBtn();
      setInterval(checkBtn, 300);
    });
    return true;
  }

  // ---------- topics page: button on topic rows that have info ----------
  function wireTopics() {
    var box = document.getElementById('tp-detail');
    if (!box) return false;
    load(function () {
      var mo = new MutationObserver(function () { decorate(box); });
      mo.observe(box, { childList: true, subtree: true });
      decorate(box);
      var ticks = 0;
      var iv = setInterval(function () {
        decorate(box);
        if (++ticks >= 30) clearInterval(iv);
      }, 400);
    });
    return true;
  }
  function decorate(box) {
    var rows = box.querySelectorAll('.tp-topic-row');
    rows.forEach(function (row) {
      if (row.querySelector('.tp-sup-btn')) return;
      var link = row.querySelector('a.tp-practice[href*="exam="]');
      if (!link) return;
      var href = link.getAttribute('href') || '';
      var fm = /[?&]exam=([^&]+)/.exec(href), tm = /[?&]topic=([^&]+)/.exec(href);
      if (!fm || !tm) return;
      var f = decodeURIComponent(fm[1]), t = decodeURIComponent(tm[1]);
      if (!entryFor(f, t)) return;
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'tp-sup-btn';
      b.textContent = 'Supporting info';
      b.addEventListener('click', function () { window.openSupporting(f, t); });
      row.appendChild(b);
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    wireExam() || wireTopics();
  });
})();
