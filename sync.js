// Sync layer — Firebase (Google sign-in + Firestore).
// localStorage stays the working copy (offline, place-keeping unchanged).
// When signed in: pull the cloud copy, merge it with this device's data,
// push the merged result back, and keep pushing as data changes.
(function () {
  var firebaseConfig = {
    apiKey: "AIzaSyBzbTvEvQqGYWPMu8EPQr4SPk_rWZhvsEA",
    authDomain: "exams-sync.firebaseapp.com",
    projectId: "exams-sync",
    storageBucket: "exams-sync.firebasestorage.app",
    messagingSenderId: "534075148283",
    appId: "1:534075148283:web:8d7d1110bbd561dcc0ed5e"
  };

  var EXACT_KEYS = ['examHistory', 'examProgress', 'notepadNotes', 'notepadCleared', 'qualityNotes', 'qualityCleared', 'researchNotes', 'backdoorLog', 'frontChecklist', 'nomenclatureList', 'sliceDone', 'diagDone', 'diagCommented', 'diag2Done', 'diag2Commented', 'diagSentences', 'diag3Done', 'diag3Commented'];
  var PREFIXES = ['workoutNotes:', 'ladderDates:', 'ladderAdded:', 'ladderSets:'];

  // ---- sync bar UI ----
  var bar = document.createElement('div');
  bar.className = 'sync-bar';
  bar.innerHTML = '<span id="sync-status">Sync: loading…</span><button type="button" id="sync-btn" hidden></button>' + (/^\/exams\//.test(location.pathname) ? '' : '<a href="https://damonigraham427-ship-it.github.io/exams/" style="margin-left:10px;font-weight:700">\u2302 Main portal</a>');
  document.body.insertBefore(bar, document.body.firstChild);
  var statusEl = document.getElementById('sync-status');
  var btn = document.getElementById('sync-btn');
  function setStatus(t) { statusEl.textContent = t; }
  function syncedText() { return 'Synced \u2713' + (userEmail ? ' \u00B7 ' + userEmail : ''); }
  function canon(x) {
    if (x === null || typeof x !== 'object') return JSON.stringify(x);
    if (Array.isArray(x)) return '[' + x.map(canon).join(',') + ']';
    return '{' + Object.keys(x).sort().map(function (k) { return JSON.stringify(k) + ':' + canon(x[k]); }).join(',') + '}';
  }

  var SDK = [
    'https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js',
    'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth-compat.js',
    'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore-compat.js'
  ];
  function loadSdk(i, done) {
    if (i >= SDK.length) return done();
    var s = document.createElement('script');
    s.src = SDK[i];
    s.onload = function () { loadSdk(i + 1, done); };
    s.onerror = function () { setStatus('Sync unavailable (offline)'); };
    document.head.appendChild(s);
  }

  var auth = null, db = null, uid = null, applying = false, pushTimer = null, userEmail = '';
  var origSet = localStorage.setItem.bind(localStorage);

  function isSyncKey(k) {
    if (EXACT_KEYS.indexOf(k) !== -1) return true;
    return PREFIXES.some(function (p) { return k.indexOf(p) === 0; });
  }
  function collectState() {
    var st = {};
    for (var i = 0; i < localStorage.length; i++) {
      var k = localStorage.key(i);
      if (!isSyncKey(k)) continue;
      try { st[k] = JSON.parse(localStorage.getItem(k)); } catch (e) { st[k] = localStorage.getItem(k); }
    }
    return st;
  }
  function mergeHistory(local, remote) {
    var out = {};
    var keys = {};
    Object.keys(local || {}).forEach(function (k) { keys[k] = 1; });
    Object.keys(remote || {}).forEach(function (k) { keys[k] = 1; });
    Object.keys(keys).forEach(function (k) {
      var byTs = {};
      (local && local[k] || []).forEach(function (a) { byTs[a.ts] = a; });
      (remote && remote[k] || []).forEach(function (a) { if (!byTs[a.ts]) byTs[a.ts] = a; });
      out[k] = Object.keys(byTs).map(function (t) { return byTs[t]; })
        .sort(function (a, b) { return a.ts < b.ts ? 1 : -1; }).slice(0, 20);
    });
    return out;
  }
  function mergeProgress(local, remote) {
    var out = {};
    Object.keys(remote || {}).forEach(function (k) { out[k] = remote[k]; });
    Object.keys(local || {}).forEach(function (k) {
      if (!out[k] || (local[k].ts || 0) >= (out[k].ts || 0)) out[k] = local[k];
    });
    return out;
  }
  function mergeCleared(local, remote) {
    var out = {};
    Object.keys(remote || {}).forEach(function (k) { out[k] = remote[k]; });
    Object.keys(local || {}).forEach(function (k) {
      var L = local[k], R = out[k];
      if (!R) { out[k] = L; return; }
      if ((L.ts || '') > (R.ts || '')) out[k] = L;
      else if (L.ts === R.ts) {
        var qs = (R.questions || []).slice();
        (L.questions || []).forEach(function (q) { if (qs.indexOf(q) === -1) qs.push(q); });
        out[k] = { ts: R.ts, questions: qs };
      }
    });
    return out;
  }
  function mergeGeneric(local, remote) { // local wins on conflict, remote fills gaps
    // Empty-array guard (Nov 23, 2026): an empty array never beats a
    // non-empty one — a device that never used a feature must not wipe
    // another device's list when states merge.
    if (Array.isArray(local) && Array.isArray(remote)) {
      if (!local.length && remote.length) return remote;
      if (!remote.length && local.length) return local;
    }
    var out = {};
    Object.keys(remote || {}).forEach(function (k) { out[k] = remote[k]; });
    Object.keys(local || {}).forEach(function (k) { out[k] = local[k]; });
    return out;
  }
  function mergeLog(L, R) { // backdoorLog: union by ts, oldest first, cap 200
    var seen = {}, out = [];
    (R || []).concat(L || []).forEach(function (x) {
      if (x && x.ts && !seen[x.ts]) { seen[x.ts] = 1; out.push(x); }
    });
    out.sort(function (a, b) { return a.ts - b.ts; });
    return out.slice(-200);
  }
  function mergeChecklist(L, R) { // frontChecklist: union by text; done on either side wins
    var byText = {}, out = [];
    function add(item, other) {
      if (!item || typeof item.text !== 'string') return;
      var ex = byText[item.text];
      if (ex) { if (item.done || (other && other.done)) ex.done = true; return; }
      var rec = { text: item.text, done: !!(item.done || (other && other.done)) };
      byText[item.text] = rec;
      out.push(rec);
    }
    var rByText = {};
    (Array.isArray(R) ? R : []).forEach(function (x) { if (x && typeof x.text === 'string') rByText[x.text] = x; });
    (Array.isArray(L) ? L : []).forEach(function (x) { add(x, rByText[x && x.text]); });
    (Array.isArray(R) ? R : []).forEach(function (x) { add(x, null); });
    return out;
  }
  function mergeNomenclature(L, R) { // nomenclatureList: union by entry id, oldest first
    var seen = {}, out = [];
    (R || []).concat(L || []).forEach(function (x) {
      if (x && x.id && !seen[x.id]) { seen[x.id] = 1; out.push(x); }
    });
    out.sort(function (a, b) { return String(a.ts || '') < String(b.ts || '') ? -1 : 1; });
    return out;
  }
  function mergeSliceDone(L, R) { // sliceDone: per-file record {done, ts}; newest ts wins, so an undo (newer done:false) beats the older mark on every device
    var out = {};
    function add(src) {
      Object.keys(src || {}).forEach(function (f) {
        var r = src[f];
        if (!r || typeof r.ts !== 'number') return;
        if (!out[f] || r.ts >= out[f].ts) out[f] = { done: !!r.done, ts: r.ts };
      });
    }
    add(R); add(L);
    return out;
  }
  function mergeDiagDone(L, R) { // diagDone: diagnostic-slice records {done, ts} keyed by topic; newest ts wins, same rule as sliceDone. Read only by the diagnostic page.
    var out = {};
    function add(src) {
      Object.keys(src || {}).forEach(function (f) {
        var r = src[f];
        if (!r || typeof r.ts !== 'number') return;
        if (!out[f] || r.ts >= out[f].ts) out[f] = { done: !!r.done, ts: r.ts };
      });
    }
    add(R); add(L);
    return out;
  }
  function mergeDiagCommented(L, R) { // diagCommented: {topic: {ts}} presence records for diagnostic slices he has commented on; newest ts wins, same rule as diagDone. Read only by the diagnostic page.
    var out = {};
    function add(src) {
      Object.keys(src || {}).forEach(function (f) {
        var r = src[f];
        if (!r || typeof r.ts !== 'number') return;
        if (!out[f] || r.ts >= out[f].ts) out[f] = { ts: r.ts };
      });
    }
    add(R); add(L);
    return out;
  }
  function mergeDiagSentences(L, R) { // diagSentences: {file: {questionText: {order:{list,ts}, removed:{id:ts}, added:{id:{text,ts}}, comments:{id:{text,ts}}}}}; per-question field merges — order newest ts wins, removed union (max ts), added union by id (newest wins), comments per id newest wins.
    var out = {};
    function newer(a, b) { return (b && (b.ts || 0) > (a ? (a.ts || 0) : -1)) ? b : a; }
    function mergeQ(ql, qr) {
      var o = { order: null, removed: {}, added: {}, comments: {} };
      o.order = newer(ql && ql.order, qr && qr.order) || null;
      [ql, qr].forEach(function (q) {
        if (!q) return;
        Object.keys(q.removed || {}).forEach(function (id) { if (!(id in o.removed) || q.removed[id] > o.removed[id]) o.removed[id] = q.removed[id]; });
        Object.keys(q.added || {}).forEach(function (id) { if (!o.added[id] || (q.added[id].ts || 0) > (o.added[id].ts || 0)) o.added[id] = q.added[id]; });
        Object.keys(q.comments || {}).forEach(function (id) { if (!o.comments[id] || (q.comments[id].ts || 0) > (o.comments[id].ts || 0)) o.comments[id] = q.comments[id]; });
      });
      return o;
    }
    var files = {};
    Object.keys(L || {}).forEach(function (f) { files[f] = 1; });
    Object.keys(R || {}).forEach(function (f) { files[f] = 1; });
    Object.keys(files).forEach(function (f) {
      var fl = (L || {})[f] || {}, fr = (R || {})[f] || {};
      var qs = {};
      Object.keys(fl).forEach(function (q) { qs[q] = 1; });
      Object.keys(fr).forEach(function (q) { qs[q] = 1; });
      out[f] = {};
      Object.keys(qs).forEach(function (q) { out[f][q] = mergeQ(fl[q], fr[q]); });
    });
    return out;
  }
  function mergeState(local, remote) {
    var out = {};
    var keys = {};
    Object.keys(local || {}).forEach(function (k) { keys[k] = 1; });
    Object.keys(remote || {}).forEach(function (k) { keys[k] = 1; });
    Object.keys(keys).forEach(function (k) {
      var L = local ? local[k] : undefined, R = remote ? remote[k] : undefined;
      if (L === undefined) { out[k] = R; return; }
      if (R === undefined) { out[k] = L; return; }
      if (k === 'examHistory') out[k] = mergeHistory(L, R);
      else if (k === 'examProgress') out[k] = mergeProgress(L, R);
      else if (k === 'notepadCleared' || k === 'qualityCleared') out[k] = mergeCleared(L, R);
      else if (k === 'backdoorLog') out[k] = mergeLog(L, R);
      else if (k === 'frontChecklist') out[k] = mergeChecklist(L, R);
      else if (k === 'nomenclatureList') out[k] = mergeNomenclature(L, R);
      else if (k === 'sliceDone') out[k] = mergeSliceDone(L, R);
      else if (k === 'diagDone') out[k] = mergeDiagDone(L, R);
      else if (k === 'diagCommented') out[k] = mergeDiagCommented(L, R);
      else if (k === 'diag2Done') out[k] = mergeDiagDone(L, R);
      else if (k === 'diag2Commented') out[k] = mergeDiagCommented(L, R);
      else if (k === 'diagSentences') out[k] = mergeDiagSentences(L, R);
      else if (k === 'diag3Done') out[k] = mergeDiagDone(L, R);
      else if (k === 'diag3Commented') out[k] = mergeDiagCommented(L, R);
      else out[k] = mergeGeneric(L, R);
    });
    return out;
  }
  function applyState(st) {
    applying = true;
    Object.keys(st).forEach(function (k) { origSet(k, JSON.stringify(st[k])); });
    applying = false;
  }
  function pushNow() {
    return db.collection('users').doc(uid).set({ state: collectState(), updatedAt: Date.now() }, { merge: true });
  }
  function push() {
    if (!uid || applying) return;
    clearTimeout(pushTimer);
    pushTimer = setTimeout(function () {
      setStatus('Sync: saving…');
      pushNow()
        .then(function () { setStatus(syncedText()); })
        .catch(function () { setStatus('Sync: save failed, will retry'); });
    }, 1200);
  }
  localStorage.setItem = function (k, v) {
    origSet(k, v);
    if (isSyncKey(k)) push();
  };

  // Outbox: pages call examSync.sendReport(report) to send the user a
  // snapshot (marked questions + their comments) to the 'outbox' array on
  // their cloud doc. Edison's inbox check reads and discusses them.
  window.examSync = {
    sendReport: function (report) {
      return new Promise(function (resolve, reject) {
        var tries = 0;
        (function wait() {
          if (db && uid) {
            db.collection('users').doc(uid)
              .set({ outbox: firebase.firestore.FieldValue.arrayUnion(report) }, { merge: true })
              .then(function () {
                // Ping: a tiny public-readable flag (timestamp + page only,
                // no content) that Edison's watcher checks about once a
                // minute. The report itself stays owner-only in the outbox.
                return db.collection('inbox_pings').doc(uid)
                  .set({ ts: Date.now(), page: report.page, reportId: report.id }, { merge: true });
              })
              .then(resolve).catch(reject);
          } else if (tries++ < 40) { setTimeout(wait, 250); }
          else { reject(new Error('not-signed-in')); }
        })();
      });
    }
  };
  window.addEventListener('pagehide', function () {
    if (!uid) return;
    clearTimeout(pushTimer);
    try { db.collection('users').doc(uid).set({ state: collectState(), updatedAt: Date.now() }, { merge: true }); } catch (e) {}
  });

  loadSdk(0, function () {
    try {
      firebase.initializeApp(firebaseConfig);
      auth = firebase.auth();
      db = firebase.firestore();
    } catch (e) { setStatus('Sync unavailable'); return; }
    auth.onAuthStateChanged(function (user) {
      if (!user) {
        uid = null;
        setStatus('Sync: off — your data is on this device only');
        btn.hidden = false; btn.textContent = 'Sign in to sync';
        btn.onclick = function () {
          var prov = new firebase.auth.GoogleAuthProvider();
          auth.signInWithPopup(prov).catch(function () { auth.signInWithRedirect(prov); });
        };
        return;
      }
      uid = user.uid;
      setStatus('Sync: loading your data…');
      btn.hidden = false; btn.textContent = 'Sign out';
      btn.onclick = function () { auth.signOut(); };
      db.collection('users').doc(uid).get().then(function (snap) {
        var remote = snap.exists ? (snap.data().state || {}) : {};
        var local = collectState();
        var merged = mergeState(local, remote);
        // Firestore does not preserve map key order, so compare canonically:
        // only real content differences count, never key order alone.
        var changed = canon(merged) !== canon(local);
        userEmail = user.email || '';
        if (!changed) { setStatus(syncedText()); push(); return; }
        applyState(merged);
        // Upload the merged state back so the cloud copy converges. No page
        // reload: the merged data is in storage and every page the user
        // opens next reads it fresh.
        setStatus('Sync: syncing…');
        pushNow().then(function () { setStatus(syncedText()); })
          .catch(function () { setStatus('Sync: save failed, will retry'); });
      }).catch(function () { setStatus('Sync: could not load cloud data'); });
    });
  });
})();
