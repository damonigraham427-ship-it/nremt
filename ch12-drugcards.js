// ch12-drugcards.js — Chapter 12 Drug Cards, Chapter 12 ONLY (ch=12, main mode).
// Loaded by ch-mainline.html after ch11-skills.js (before sync.js).
// The shared script is untouched, so every other chapter renders exactly as
// before. This file adds one 'Drug Cards' tab after the section tabs,
// showing the nine Chapter 12 EMT drug cards (AAOS 12e, Pharmacology) as a
// slideshow: one card at a time, with Previous and Next buttons and a
// "Card N of 9" position label. There is NO MCQ: reference cards only.
// This file never writes to the 'nremt1-ch12' chapter state, the chapter
// header count, or the Missed/Correct pages.
// The tab machinery mirrors ch11-skills.js: the Drug Cards pane replaces
// the question list, and returning to a section re-renders that section
// (the shared script returns early when the section is already active).
(function () {
'use strict';
var params = new URLSearchParams(location.search);
var ch = parseInt(params.get('ch') || '1', 10);
if (ch !== 12) return;
var path = location.pathname || '';
if (path.indexOf('ch-missed') !== -1 || path.indexOf('ch-correct') !== -1) return;
var tabsEl = document.getElementById('ml-tabs');
var listEl = document.getElementById('ml-list');
if (!tabsEl || !listEl) return;

// ---- Chapter 12 Drug Cards (EMT scope, AAOS 12e Ch 12) ----
var DRUG_CARDS = [
  { title: "Activated Charcoal", trade: "Actidose, Liqui-Char", generic: "activated charcoal", indications: "Oral poisoning or overdose, when directed by medical control or poison control", contraindications: "Decreased level of consciousness or cannot swallow; swallowed acids, alkalis, or petroleum products", sideEffects: "Nausea, vomiting, black stools, constipation; aspiration if the airway is not protected", dosage: "1 g/kg of body weight (adult usually 25 to 50 g)", route: "Oral (PO)" },
  { title: "Albuterol", trade: "Ventolin, Proventil, ProAir", generic: "albuterol sulfate", indications: "Bronchospasm, asthma or COPD flare-up, wheezing", contraindications: "Allergy to albuterol; use with caution when the heart rate is already very fast", sideEffects: "Tremors, rapid heart rate, palpitations, nervousness, increased blood pressure", dosage: "MDI 1 to 2 puffs (90 mcg per puff); nebulizer 2.5 mg in 3 mL saline", route: "Inhaled (MDI or nebulizer)" },
  { title: "Aspirin", trade: "Bayer", generic: "aspirin (ASA)", indications: "Chest pain suspected to be cardiac (heart attack), fever, pain relief", contraindications: "Aspirin or NSAID allergy, active GI bleeding, bleeding disorder", sideEffects: "GI bleeding, stomach ulcers, nausea, ringing in the ears", dosage: "162 to 324 mg, chewed (four 81 mg tablets)", route: "Oral (PO), chewed" },
  { title: "Atrovent", trade: "Atrovent", generic: "ipratropium bromide", indications: "Bronchospasm in asthma or COPD, often given with albuterol", contraindications: "Allergy to ipratropium or atropine", sideEffects: "Dry mouth, cough, headache, blurred vision", dosage: "MDI 2 puffs; nebulizer 0.5 mg", route: "Inhaled (MDI or nebulizer)" },
  { title: "Epinephrine", trade: "EpiPen, Adrenalin", generic: "epinephrine", indications: "Anaphylaxis (severe allergic reaction); severe asthma in some protocols", contraindications: "None when the patient is having anaphylaxis", sideEffects: "Rapid heart rate, palpitations, high blood pressure, tremors, anxiety, chest pain", dosage: "Adult 0.3 mg auto-injector; child 0.15 mg auto-injector", route: "Intramuscular (IM), outer thigh" },
  { title: "Nitroglycerin", trade: "Nitrostat", generic: "nitroglycerin", indications: "Chest pain of cardiac origin; fluid on the lungs from heart failure (per protocol)", contraindications: "Systolic blood pressure under 90 to 100; erectile-dysfunction medication in the last 24 to 48 hours; head injury", sideEffects: "Headache, low blood pressure, dizziness, flushing", dosage: "0.3 to 0.4 mg tablet or one spray under the tongue; may repeat every 3 to 5 minutes per medical control", route: "Sublingual (SL)" },
  { title: "Oral Glucose", trade: "Glutose, Insta-Glucose", generic: "oral glucose", indications: "Low blood sugar in a conscious patient who can swallow", contraindications: "Cannot swallow or decreased level of consciousness", sideEffects: "Nausea; aspiration if the airway is not protected", dosage: "One tube (about 15 g) placed between the cheek and gum", route: "Oral (PO), buccal" },
  { title: "Oxygen", trade: "Medical oxygen", generic: "oxygen", indications: "Low oxygen level (SpO2 under 94%), respiratory distress, shock, chest pain", contraindications: "None in an emergency; never withhold from a patient who is short of oxygen", sideEffects: "Dry airways; in rare COPD patients, high flow can slow breathing", dosage: "Nasal cannula 1 to 6 L/min; nonrebreather mask 10 to 15 L/min; bag-mask 15 L/min", route: "Inhaled" },
  { title: "Narcan", trade: "Narcan", generic: "naloxone", indications: "Opioid overdose with slow or stopped breathing", contraindications: "Allergy to naloxone (rare); caution in opioid-dependent patients (can trigger withdrawal)", sideEffects: "Withdrawal symptoms: agitation, vomiting, rapid heart rate, combativeness", dosage: "2 mg intranasal (1 mg in each nostril) or 0.4 to 2 mg IM; repeat and titrate to breathing", route: "Intranasal (IN) or intramuscular (IM)" }
];

// ---- State ----
var drugActive = false;
var drugIndex = 0;
var drugSections = null;
var drugSectionsPromise = null;
var pendingReturn = null;
try { pendingReturn = sessionStorage.getItem('ch12-drug-return'); } catch (e) { pendingReturn = null; }

function sectionLabel(q) {
  var s = (q.source || '').trim();
  if (!s) return 'Questions';
  var m = s.match(/^(.+?) \u2014 (?:Chapter \d+|Set \d+)$/);
  var base = m ? m[1] : s;
  if (base === 'Case Study' || base === 'Case Studies') return 'Case Study';
  if (base === 'Assessment in Action') return 'Assessment in Action';
  if (base === 'Flashcards' || base === 'Flashcard Slides') return 'Flashcards';
  if (base === 'Navigate Exam') return 'Navigate Exam';
  return base;
}

function sectionRank(l) {
  if (l === 'Case Study' || l === 'Case Studies') return 0;
  if (l === 'Assessment in Action') return 1;
  if (l === 'Flashcards' || l === 'Flashcard Slides') return 2;
  if (l === 'Navigate Exam') return 3;
  return 99;
}

function orderedSections(list) {
  var out = [];
  list.forEach(function (q) {
    var l = sectionLabel(q);
    if (out.indexOf(l) === -1) out.push(l);
  });
  out.sort(function (a, b) { return sectionRank(a) - sectionRank(b); });
  return out;
}

function readStateEntries() {
  var st = {};
  try { st = JSON.parse(localStorage.getItem('nremt1-ch12')) || {}; } catch (e) { st = {}; }
  return st.entries || {};
}

function loadSections() {
  if (drugSectionsPromise) return drugSectionsPromise;
  drugSectionsPromise = fetch('nremt-ch12-cases.json')
    .then(function (r) { return r.json(); })
    .then(function (data) {
      var qs = Array.isArray(data) ? data : (data.questions || []);
      var entries = readStateEntries();
      var toShow = qs.filter(function (q, i) { return !entries['nremt-ch12-cases.json|' + i]; });
      drugSections = orderedSections(toShow);
      return drugSections;
    })
    .catch(function () { return []; });
  return drugSectionsPromise;
}

function buildDrugPane() {
  var pane = document.createElement('div');
  pane.className = 'tp-sec';
  pane.dataset.ch12DrugPane = '';
  var h = document.createElement('h2');
  h.textContent = 'Drug Cards \u2014 Chapter 12';
  pane.appendChild(h);
  var intro = document.createElement('p');
  intro.className = 'tp-sec-intro';
  intro.textContent = 'Chapter 12 \u2014 Pharmacology. Nine EMT drug cards (AAOS 12e). Use Previous and Next to move through the cards, one at a time.';
  pane.appendChild(intro);
  var card = document.createElement('div');
  card.className = 'tp-sec';
  card.dataset.ch12DrugCard = '';
  card.style.border = '1px solid #94a3b8';
  card.style.borderRadius = '10px';
  card.style.padding = '20px';
  card.style.margin = '16px 0';
  card.style.background = '#ffffff';
  var titleEl = document.createElement('h3');
  card.appendChild(titleEl);
  var fields = {};
  var lines = [
    ['Trade Name', 'trade'],
    ['Generic Name', 'generic'],
    ['Indications', 'indications'],
    ['Contraindications', 'contraindications'],
    ['Side Effects', 'sideEffects'],
    ['Dosage', 'dosage'],
    ['Route', 'route']
  ];
  lines.forEach(function (pair) {
    var p = document.createElement('p');
    var strong = document.createElement('strong');
    strong.textContent = pair[0] + ': ';
    p.appendChild(strong);
    var span = document.createElement('span');
    p.appendChild(span);
    fields[pair[1]] = span;
    card.appendChild(p);
  });
  var controls = document.createElement('p');
  var prevBtn = document.createElement('button');
  prevBtn.type = 'button';
  prevBtn.textContent = 'Previous';
  var labelEl = document.createElement('span');
  labelEl.style.margin = '0 12px';
  var nextBtn = document.createElement('button');
  nextBtn.type = 'button';
  nextBtn.textContent = 'Next';
  controls.appendChild(prevBtn);
  controls.appendChild(labelEl);
  controls.appendChild(nextBtn);
  card.appendChild(controls);
  function renderCard() {
    var d = DRUG_CARDS[drugIndex];
    titleEl.textContent = d.title;
    fields.trade.textContent = d.trade;
    fields.generic.textContent = d.generic;
    fields.indications.textContent = d.indications;
    fields.contraindications.textContent = d.contraindications;
    fields.sideEffects.textContent = d.sideEffects;
    fields.dosage.textContent = d.dosage;
    fields.route.textContent = d.route;
    labelEl.textContent = 'Card ' + (drugIndex + 1) + ' of ' + DRUG_CARDS.length;
    prevBtn.disabled = drugIndex === 0;
    nextBtn.disabled = drugIndex === DRUG_CARDS.length - 1;
  }
  prevBtn.addEventListener('click', function () {
    if (drugIndex > 0) { drugIndex--; renderCard(); }
  });
  nextBtn.addEventListener('click', function () {
    if (drugIndex < DRUG_CARDS.length - 1) { drugIndex++; renderCard(); }
  });
  renderCard();
  pane.appendChild(card);
  return pane;
}

function showDrugPane() {
  ensureTabsForDrug();
  listEl.innerHTML = '';
  listEl.appendChild(buildDrugPane());
  var y = tabsEl.getBoundingClientRect().top + window.scrollY - 8;
  window.scrollTo(0, y);
}

function makeTab(label, selected, onClick) {
  var b = document.createElement('button');
  b.type = 'button';
  b.className = 'ml-tab';
  b.setAttribute('role', 'tab');
  b.textContent = label;
  b.setAttribute('aria-selected', selected ? 'true' : 'false');
  b.addEventListener('click', onClick);
  return b;
}

function makeDrugTab(selected) {
  var b = makeTab('Drug Cards', selected, function () {
    if (drugActive) return;
    drugActive = true;
    showDrugPane();
  });
  b.setAttribute('data-ch12-drug', '1');
  return b;
}

function makeRealTab(label, selected) {
  var b = makeTab(label, selected, function () {
    if (listEl.querySelector('[data-ch12-drug-pane]')) {
      try { sessionStorage.setItem('ch12-drug-return', label); } catch (e) {}
      location.reload();
    }
  });
  b.setAttribute('data-ch12-real', '1');
  return b;
}

function rebuildHiddenTabs() {
  tabsEl.innerHTML = '';
  tabsEl.hidden = false;
  if (drugSections && drugSections.length) {
    drugSections.forEach(function (label) { tabsEl.appendChild(makeRealTab(label, false)); });
  }
  tabsEl.appendChild(makeDrugTab(drugActive));
}

function bindRealTabs() {
  tabsEl.querySelectorAll('.ml-tab').forEach(function (b) {
    if (b.hasAttribute('data-ch12-drug') || b.hasAttribute('data-ch12-bound')) return;
    b.setAttribute('data-ch12-bound', '1');
    b.addEventListener('click', function () {
      drugActive = false;
      if (listEl.querySelector('[data-ch12-drug-pane]')) {
        var others = [];
        tabsEl.querySelectorAll('.ml-tab').forEach(function (x) { if (x !== b && !x.hasAttribute('data-ch12-drug')) others.push(x); });
        if (others.length) { others[0].click(); b.click(); }
        else {
          try { sessionStorage.setItem('ch12-drug-return', b.textContent); } catch (e) {}
          location.reload();
        }
      }
    });
  });
}

function ensureTabsForDrug() {
  if (tabsEl.hidden) rebuildHiddenTabs();
  if (!tabsEl.querySelector('[data-ch12-drug]')) tabsEl.appendChild(makeDrugTab(true));
  tabsEl.querySelectorAll('.ml-tab').forEach(function (b) {
    b.setAttribute('aria-selected', b.hasAttribute('data-ch12-drug') ? 'true' : 'false');
  });
  bindRealTabs();
}

function sync() {
  if (drugActive) {
    ensureTabsForDrug();
    if (!listEl.querySelector('[data-ch12-drug-pane]')) {
      listEl.innerHTML = '';
      listEl.appendChild(buildDrugPane());
    }
    return;
  }
  bindRealTabs();
  if (tabsEl.hidden) {
    rebuildHiddenTabs();
  }
  if (drugSections === null) loadSections().then(function () { sync(); });
  else {
    if (!tabsEl.querySelector('[data-ch12-drug]')) tabsEl.appendChild(makeDrugTab(false));
    if (drugSections && drugSections.length) {
      var hasReal = false;
      tabsEl.querySelectorAll('.ml-tab').forEach(function (b) { if (!b.hasAttribute('data-ch12-drug')) hasReal = true; });
      if (!hasReal) rebuildHiddenTabs();
    }
  }
  if (pendingReturn) {
    var btns = tabsEl.querySelectorAll('.ml-tab');
    for (var i = 0; i < btns.length; i++) {
      if (btns[i].textContent === pendingReturn && !btns[i].hasAttribute('data-ch12-drug')) {
        pendingReturn = null;
        btns[i].click();
        break;
      }
    }
  }
}

var observer = new MutationObserver(function () { sync(); });
observer.observe(tabsEl, { childList: true });
observer.observe(listEl, { childList: true });
sync();
})();
