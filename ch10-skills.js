// ch10-skills.js — Chapter 10 Skill Sheets, Chapter 10 ONLY (ch=10, main mode).
// Loaded by ch-mainline.html after ch-mainline.js (next to ch8-skills.js).
// The shared script is untouched, so every other chapter renders exactly as
// before. This file adds one 'Skill Sheets' tab after the section tabs,
// showing the two transcribed NREMT skill evaluation sheets for Chapter 10
// (Patient Assessment/Management – Medical and Patient Assessment/Management
// – Trauma). There is NO MCQ: Damoni asked only for the transcription.
// This file never writes to the 'nremt1-ch10' chapter state, the chapter
// header count, or the Missed/Correct pages.
(function () {
'use strict';
var params = new URLSearchParams(location.search);
var ch = parseInt(params.get('ch') || '1', 10);
if (ch !== 10) return;
var path = location.pathname || '';
if (path.indexOf('ch-missed') !== -1 || path.indexOf('ch-correct') !== -1) return;
var tabsEl = document.getElementById('ml-tabs');
var listEl = document.getElementById('ml-list');
if (!tabsEl || !listEl) return;

// ---- Transcribed Chapter 10 Skill Evaluation Sheets (NREMT EMT Psychomotor
// Examination, (c) 2016 NREMT). Source: RC Health Services student portal,
// Skills Preparation – Texas. Each sheet: 42 possible points. ----
var SKILL_SHEETS = [
{ title: 'Patient Assessment/Management – Medical',
  form: 'e202/10-16',
  intro: 'National Registry of Emergency Medical Technicians — Emergency Medical Technician Psychomotor Examination. 42 possible points.',
  sections: [
  { name: 'PPE Precautions', items: [
    { text: 'Takes or verbalizes appropriate PPE precautions', pts: 1 }
  ]},
  { name: 'Scene Size-Up', items: [
    { text: 'Determines the scene/situation is safe', pts: 1 },
    { text: 'Determines the mechanism of injury/nature of illness', pts: 1 },
    { text: 'Determines the number of patients', pts: 1 },
    { text: 'Requests additional EMS assistance if necessary', pts: 1 },
    { text: 'Considers stabilization of the spine', pts: 1 }
  ]},
  { name: 'Primary Survey/Resuscitation', items: [
    { text: 'Verbalizes the general impression of the patient', pts: 1 },
    { text: 'Determines responsiveness/level of consciousness (AVPU)', pts: 1 },
    { text: 'Determines chief complaint/apparent life-threats', pts: 1 },
    { text: 'Assesses airway and breathing', pts: 3, subs: [
      { text: 'Assessment', pts: 1 },
      { text: 'Assures adequate ventilation', pts: 1 },
      { text: 'Initiates appropriate oxygen therapy', pts: 1 }
    ]},
    { text: 'Assesses circulation', pts: 3, subs: [
      { text: 'Assesses/controls major bleeding', pts: 1 },
      { text: 'Checks pulse', pts: 1 },
      { text: 'Assesses skin [color, temperature, or condition]', pts: 1 }
    ]},
    { text: 'Identifies patient priority and makes treatment/transport decision', pts: 1 }
  ]},
  { name: 'History Taking', items: [
    { text: 'History of the present illness', pts: 8, subs: [
      { text: 'Onset', pts: 1 },
      { text: 'Quality', pts: 1 },
      { text: 'Severity', pts: 1 },
      { text: 'Provocation', pts: 1 },
      { text: 'Radiation', pts: 1 },
      { text: 'Time', pts: 1 },
      { text: 'Clarifying questions of associated signs and symptoms related to OPQRST', pts: 2 }
    ]},
    { text: 'Past medical history', pts: 5, subs: [
      { text: 'Allergies', pts: 1 },
      { text: 'Past pertinent history', pts: 1 },
      { text: 'Events leading to present illness', pts: 1 },
      { text: 'Medications', pts: 1 },
      { text: 'Last oral intake', pts: 1 }
    ]}
  ]},
  { name: 'Secondary Assessment', items: [
    { text: 'Assesses affected body part/system', pts: 5, subs: [
      { text: 'Cardiovascular' },
      { text: 'Neurological' },
      { text: 'Integumentary' },
      { text: 'Reproductive' },
      { text: 'Pulmonary' },
      { text: 'Musculoskeletal' },
      { text: 'GI/GU' },
      { text: 'Psychological/Social' }
    ]}
  ]},
  { name: 'Vital Signs', items: [
    { text: 'Blood pressure', pts: 1 },
    { text: 'Pulse', pts: 1 },
    { text: 'Respiratory rate and quality (1 point each)', pts: 2 },
    { text: 'States field impression of patient', pts: 1 },
    { text: 'Interventions [verbalizes proper interventions/treatment]', pts: 1 }
  ]},
  { name: 'Reassessment', items: [
    { text: 'Demonstrates how and when to reassess the patient to determine changes in condition', pts: 1 },
    { text: 'Provides accurate verbal report to arriving EMS unit', pts: 1 }
  ]}
  ],
  total: 42,
  critical: [
    'Failure to initiate or call for transport of the patient within 15 minute time limit',
    'Failure to take or verbalize appropriate PPE precautions',
    'Failure to determine scene safety before approaching patient',
    'Failure to voice and ultimately provide appropriate oxygen therapy',
    'Failure to assess/provide adequate ventilation',
    'Failure to find or appropriately manage problems associated with airway, breathing, hemorrhage or shock',
    "Failure to differentiate patient's need for immediate transportation versus continued assessment or treatment at the scene",
    'Performs secondary examination before assessing and treating threats to airway, breathing and circulation',
    'Orders a dangerous or inappropriate intervention',
    'Failure to provide accurate report to arriving EMS unit',
    'Failure to manage the patient as a competent EMT',
    'Exhibits unacceptable affect with patient or other personnel',
    'Uses or orders a dangerous or inappropriate intervention'
  ]
},
{ title: 'Patient Assessment/Management – Trauma',
  form: 'e201/10-16',
  intro: 'National Registry of Emergency Medical Technicians — Emergency Medical Technician Psychomotor Examination. 42 possible points. Areas denoted by "**" may be integrated within sequence of Primary Survey/Resuscitation.',
  sections: [
  { name: 'PPE Precautions', items: [
    { text: 'Takes or verbalizes appropriate PPE precautions', pts: 1 }
  ]},
  { name: 'Scene Size-Up', items: [
    { text: 'Determines the scene/situation is safe', pts: 1 },
    { text: 'Determines the mechanism of injury/nature of illness', pts: 1 },
    { text: 'Determines the number of patients', pts: 1 },
    { text: 'Requests additional EMS assistance if necessary', pts: 1 },
    { text: 'Considers stabilization of the spine', pts: 1 }
  ]},
  { name: 'Primary Survey/Resuscitation', items: [
    { text: 'Verbalizes general impression of the patient', pts: 1 },
    { text: 'Determines responsiveness/level of consciousness', pts: 1 },
    { text: 'Determines chief complaint/apparent life-threats', pts: 1 },
    { text: 'Airway', pts: 2, subs: [
      { text: 'Opens and assesses airway', pts: 1 },
      { text: 'Inserts adjunct as indicated', pts: 1 }
    ]},
    { text: 'Breathing', pts: 4, subs: [
      { text: 'Assess breathing', pts: 1 },
      { text: 'Assures adequate ventilation', pts: 1 },
      { text: 'Initiates appropriate oxygen therapy', pts: 1 },
      { text: 'Manages any injury which may compromise breathing/ventilation', pts: 1 }
    ]},
    { text: 'Circulation', pts: 4, subs: [
      { text: 'Checks pulse', pts: 1 },
      { text: 'Assess skin [color, temperature, or condition]', pts: 1 },
      { text: 'Assesses for and controls major bleeding if present', pts: 1 },
      { text: 'Initiates shock management [positions patient properly, conserves body heat]', pts: 1 }
    ]},
    { text: 'Identifies patient priority and makes treatment/transport decision (based upon calculated GCS)', pts: 1 }
  ]},
  { name: 'History Taking', items: [
    { text: 'Obtains baseline vital signs [must include BP, P and R]', pts: 1 },
    { text: 'Attempts to obtain SAMPLE history', pts: 1 }
  ]},
  { name: 'Secondary Assessment', items: [
    { text: 'Head', pts: 3, subs: [
      { text: 'Inspects and palpates scalp and ears **', pts: 1 },
      { text: 'Assesses eyes', pts: 1 },
      { text: 'Inspects mouth**, nose** and assesses facial area', pts: 1 }
    ]},
    { text: 'Neck**', pts: 3, subs: [
      { text: 'Checks position of trachea', pts: 1 },
      { text: 'Checks jugular veins', pts: 1 },
      { text: 'Palpates cervical spine', pts: 1 }
    ]},
    { text: 'Chest**', pts: 3, subs: [
      { text: 'Inspects chest', pts: 1 },
      { text: 'Palpates chest', pts: 1 },
      { text: 'Auscultates chest', pts: 1 }
    ]},
    { text: 'Abdomen/pelvis**', pts: 3, subs: [
      { text: 'Inspects and palpates abdomen', pts: 1 },
      { text: 'Assesses pelvis', pts: 1 },
      { text: 'Verbalizes assessment of genitalia/perineum as needed', pts: 1 }
    ]},
    { text: 'Lower extremities** — inspects, palpates and assesses motor, sensory and distal circulatory functions (1 point/leg)', pts: 2 },
    { text: 'Upper extremities — inspects, palpates and assesses motor, sensory and distal circulatory functions (1 point/arm)', pts: 2 },
    { text: 'Posterior thorax, lumbar and buttocks**', pts: 2, subs: [
      { text: 'Inspects and palpates posterior thorax', pts: 1 },
      { text: 'Inspects and palpates lumbar and buttocks areas', pts: 1 }
    ]},
    { text: 'Manages secondary injuries and wounds appropriately', pts: 1 }
  ]},
  { name: 'Reassessment', items: [
    { text: 'Demonstrates how and when to reassess the patient', pts: 1 }
  ]}
  ],
  total: 42,
  critical: [
    'Failure to initiate or call for transport of the patient within 10 minute time limit',
    'Failure to take or verbalize appropriate PPE precautions',
    'Failure to determine scene safety',
    'Failure to assess for and provide spinal protection when indicated',
    'Failure to voice and ultimately provide high concentration oxygen',
    'Failure to assess/provide adequate ventilation',
    'Failure to find or appropriately manage problems associated with airway, breathing, hemorrhage or shock',
    "Failure to differentiate patient's need for immediate transportation versus continued assessment/treatment at the scene",
    'Performs other assessment before assessing/treating threats to airway, breathing and circulation',
    'Failure to manage the patient as a competent EMT',
    'Exhibits unacceptable affect with patient or other personnel',
    'Uses or orders a dangerous or inappropriate intervention'
  ]
}
];

// ---- State ----
var skillActive = false;
var skillSections = null;
var skillSectionsPromise = null;
var pendingReturn = null;
try {
pendingReturn = sessionStorage.getItem('ch10-skill-return');
if (pendingReturn) sessionStorage.removeItem('ch10-skill-return');
} catch (e) {}

// Section labels, copied from ch-mainline.js so a tab rebuilt here
// matches the shared script's own labels and order.
function sectionLabel(q){var s=(q.source||'').trim();if(!s)return 'Questions';var m=s.match(/^(.*?) \u2014 (?:Chapter \d+|Set \d+)$/);var base=m?m[1]:s;if(base==='Case Study'||base==='Case Studies')return base;if(base==='Assessment in Action')return base;if(base==='Flashcards'||base==='Flashcard Slides'||base==='Flashcard Case Studies')return base;if(base==='Navigate Exam')return base;if(base==='Quiz-Style Slides')return base;return 'Questions';}
function sectionRank(l){if(l==='Case Study'||l==='Case Studies')return 0;if(l==='Assessment in Action')return 1;if(l==='Flashcards'||l==='Flashcard Slides'||l==='Flashcard Case Studies')return 2;if(l==='Navigate Exam')return 3;if(l==='Quiz-Style Slides')return 4;if(l==='Questions')return 5;return 6;}
function orderedSections(list){var out=[];list.forEach(function(q){var l=sectionLabel(q);if(out.indexOf(l)===-1)out.push(l);});out.sort(function(a,b){return sectionRank(a)-sectionRank(b);});return out;}

function readStateEntries() {
try {
var st = JSON.parse(localStorage.getItem('nremt1-ch10'));
if (st && st.entries && typeof st.entries === 'object') return st.entries;
} catch (e) {}
return {};
}

function loadSections() {
if (skillSectionsPromise) return skillSectionsPromise;
skillSectionsPromise = fetch('nremt-ch10-cases.json').then(function (r) { return r.json(); }).then(function (data) {
var qs = Array.isArray(data) ? data : (data.questions || []);
var entries = readStateEntries();
var toShow = [];
qs.forEach(function (q, i) { if (!entries['nremt-ch10-cases.json|' + i]) toShow.push(q); });
skillSections = orderedSections(toShow);
return skillSections;
}).catch(function () { skillSections = []; return skillSections; });
return skillSectionsPromise;
}

// ---- Skill Sheets pane ----
function itemLine(item) {
return item.text + (item.pts ? ' \u2014 ' + item.pts : '');
}

function buildSkillPane() {
var pane = document.createElement('div');
pane.setAttribute('data-ch10-skill-pane', '1');
SKILL_SHEETS.forEach(function (sheet) {
var h2 = document.createElement('h2');
h2.textContent = sheet.title;
pane.appendChild(h2);
var intro = document.createElement('p');
intro.textContent = sheet.intro;
pane.appendChild(intro);
sheet.sections.forEach(function (sec) {
var card = document.createElement('div');
card.className = 'tp-sec';
var h = document.createElement('h3');
h.className = 'ml-stem';
h.textContent = sec.name;
card.appendChild(h);
var ol = document.createElement('ol');
sec.items.forEach(function (item) {
var li = document.createElement('li');
li.textContent = itemLine(item);
if (item.subs && item.subs.length) {
var ul = document.createElement('ul');
item.subs.forEach(function (sub) {
var sli = document.createElement('li');
sli.textContent = itemLine(sub);
ul.appendChild(sli);
});
li.appendChild(ul);
}
ol.appendChild(li);
});
card.appendChild(ol);
pane.appendChild(card);
});
var totalP = document.createElement('p');
var tb = document.createElement('b');
tb.textContent = 'TOTAL: ' + sheet.total;
totalP.appendChild(tb);
pane.appendChild(totalP);
var critCard = document.createElement('div');
critCard.className = 'tp-sec';
var ch3 = document.createElement('h3');
ch3.className = 'ml-stem';
ch3.textContent = 'Critical Criteria';
critCard.appendChild(ch3);
var cul = document.createElement('ul');
sheet.critical.forEach(function (c) {
var cli = document.createElement('li');
cli.textContent = c;
cul.appendChild(cli);
});
critCard.appendChild(cul);
var foot = document.createElement('p');
foot.textContent = 'You must factually document your rationale for checking any of the above critical items on the reverse side of this form. \u00A9 2016 NREMT (' + sheet.form + ').';
critCard.appendChild(foot);
pane.appendChild(critCard);
});
return pane;
}

// ---- Tabs ----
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

function makeSkillTab(selected) {
var b = makeTab('Skill Sheets', selected, function () {
if (skillActive) return;
skillActive = true;
showSkillPane();
});
b.setAttribute('data-ch10-skill', '1');
return b;
}

function makeRealTab(label, selected) {
var b = makeTab(label, selected, function () {
if (listEl.querySelector('[data-ch10-skill-pane]')) {
try { sessionStorage.setItem('ch10-skill-return', label); } catch (e) {}
location.reload();
}
});
b.setAttribute('data-ch10-real', '1');
return b;
}

function rebuildHiddenTabs() {
tabsEl.innerHTML = '';
tabsEl.hidden = false;
if (skillSections && skillSections.length) {
skillSections.forEach(function (label) { tabsEl.appendChild(makeRealTab(label, false)); });
}
tabsEl.appendChild(makeSkillTab(skillActive));
}

function bindRealTabs() {
tabsEl.querySelectorAll('.ml-tab').forEach(function (b) {
if (b.hasAttribute('data-ch10-skill') || b.hasAttribute('data-ch10-bound')) return;
b.setAttribute('data-ch10-bound', '1');
b.addEventListener('click', function () {
skillActive = false;
if (listEl.querySelector('[data-ch10-skill-pane]')) {
// The shared script returned early because this section was
// already active: render another section first, then this
// one, so the questions come back without a reload.
var others = [];
tabsEl.querySelectorAll('.ml-tab').forEach(function (x) { if (x !== b && !x.hasAttribute('data-ch10-skill')) others.push(x); });
if (others.length) { others[0].click(); b.click(); }
else {
try { sessionStorage.setItem('ch10-skill-return', b.textContent); } catch (e) {}
location.reload();
}
}
});
});
}

function ensureTabsForSkill() {
if (tabsEl.hidden) rebuildHiddenTabs();
if (!tabsEl.querySelector('[data-ch10-skill]')) tabsEl.appendChild(makeSkillTab(true));
tabsEl.querySelectorAll('.ml-tab').forEach(function (b) {
b.setAttribute('aria-selected', b.hasAttribute('data-ch10-skill') ? 'true' : 'false');
});
bindRealTabs();
}

function showSkillPane() {
ensureTabsForSkill();
listEl.innerHTML = '';
listEl.appendChild(buildSkillPane());
var y = tabsEl.getBoundingClientRect().top + window.scrollY - 8;
window.scrollTo(0, y);
}

function sync() {
if (skillActive) {
ensureTabsForSkill();
if (!listEl.querySelector('[data-ch10-skill-pane]')) {
listEl.innerHTML = '';
listEl.appendChild(buildSkillPane());
}
return;
}
bindRealTabs();
if (tabsEl.hidden) {
rebuildHiddenTabs();
if (skillSections === null) loadSections().then(function () { sync(); });
} else {
if (!tabsEl.querySelector('[data-ch10-skill]')) tabsEl.appendChild(makeSkillTab(false));
if (skillSections && skillSections.length) {
var hasReal = false;
tabsEl.querySelectorAll('.ml-tab').forEach(function (b) { if (!b.hasAttribute('data-ch10-skill')) hasReal = true; });
if (!hasReal) rebuildHiddenTabs();
}
}
if (pendingReturn) {
var btns = tabsEl.querySelectorAll('.ml-tab');
for (var i = 0; i < btns.length; i++) {
if (btns[i].textContent === pendingReturn && !btns[i].hasAttribute('data-ch10-skill')) {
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
