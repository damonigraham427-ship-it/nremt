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

// ---- Transcribed Chapter 10 AAOS Skill Drills and Skill Evaluation Sheets
// (AAOS 12e, Chapter 10 — Patient Assessment). Source: JBL Navigate, EMT
// course 96E64F, "Skill Drills: Chapter 10" (9781284243796_SDRS_CH10.pptx)
// and "Skill Evaluation Sheets: Chapter 10" (9781284243796_SESx_CH10.pdf).
// Drill steps are transcribed from the skill drills; evaluation steps are
// transcribed directly from the evaluation sheets. Where the evaluation
// steps are identical to the drill, evalSteps is omitted and the pane notes
// the evaluation sheet grades the same steps Pass/Fail. Evaluation sheets
// grade each step Pass/Fail (First Test / Retest). No point values, totals,
// time limits, or critical criteria. Skills 10-3 through 10-6 carry an
// "Evaluator Instructions" line on the sheet in place of a Task line
// (taskHead). ----
var AAOS_SKILLS = [
{ id: '10-1', title: 'Performing a Rapid Exam to Identify Life Threats', task: 'Perform a rapid exam to identify life threats.', drill: [
"Assess the head. Have your partner maintain in-line spinal stabilization if indicated.",
"Assess the neck.",
"Assess the chest. Listen to breath sounds on both sides of the chest.",
"Assess the abdomen.",
"Assess the pelvis. If there is no pain, gently compress the pelvis downward and inward to look for tenderness and instability.",
"Assess all four extremities. Assess the pulse and motor and sensory function.",
"Assess the patient\u2019s back and buttocks. If spinal immobilization is indicated, do so with minimal movement to the patient\u2019s spine by log rolling the patient in one motion."
], evalSteps: [
"Assess the head. Have your partner maintain in-line spinal stabilization, if indicated.",
"Assess the neck (anterior: trachea and jugular veins, posterior: deformity).",
"Assess the chest. Listen to breath sounds on both sides of the chest.",
"Assess the abdomen.",
"Assess the pelvis. If there is no pain, gently compress the pelvis downward and inward to look for tenderness and instability.",
"Assess all four extremities. Assess the pulse and motor and sensory function.",
"Assess the patient\u2019s back. If spinal immobilization is indicated, do so with minimal movement to the patient\u2019s spine by log rolling the patient in one motion."
] },
{ id: '10-2', title: 'Performing the Secondary Assessment', task: 'Perform the secondary assessment.', drill: [
"Observe the face.",
"Inspect the area around the eyes and eyelids.",
"Examine the eyes for redness and contact lenses. Check pupil function.",
"Look behind the ears for Battle sign.",
"Check the ears for drainage or blood.",
"Observe and palpate the head.",
"Palpate the zygomas.",
"Palpate the maxillae.",
"Check the nose for blood and drainage.",
"Palpate the mandible.",
"Assess the mouth and nose.",
"Check for unusual breath odors.",
"Inspect the neck. Observe for jugular vein distention.",
"Palpate the front and back of the neck.",
"Inspect the chest, and observe breathing motion.",
"Gently palpate over the ribs.",
"Listen to anterior breath sounds (midaxillary, midclavicular)",
"Inspect the back. Listen to posterior breath sounds (bases, apices).",
"Observe and then palpate the abdomen and pelvis.",
"Gently compress the pelvis from the sides.",
"Gently press the iliac crests.",
"Inspect the extremities; assess distal circulation and motor and sensory function.",
"Log roll the patient, and inspect the back for tenderness or deformities."
], evalSteps: [
"Observe the face.",
"Inspect the area around the eyes and eyelids.",
"Examine the eyes for redness and contact lenses. Check pupil function.",
"Look behind the ears for Battle sign.",
"Check the ears for drainage or blood.",
"Observe and palpate the head.",
"Palpate the zygomas.",
"Palpate the maxillae.",
"Check the nose for blood and drainage.",
"Palpate the mandible.",
"Assess the mouth and nose.",
"Check for unusual breath odors.",
"Inspect the neck. Observe for jugular vein distention.",
"Palpate the front and back of the neck.",
"Inspect the chest, and observe breathing motion.",
"Gently palpate over the ribs.",
"Listen to anterior breath sounds (midaxillary, midclavicular)",
"Listen to posterior breath sounds (bases, apices).",
"Observe and then palpate the abdomen and pelvis.",
"Gently compress the pelvis from the sides.",
"Gently press the iliac crests.",
"Inspect the extremities; assess distal circulation and motor and sensory function.",
"Log roll the patient, and inspect the back."
], note: "Evaluation sheet footnote a: When performing a secondary assessment on a patient who has sustained significant trauma, maintain spinal motion restriction." },
{ id: '10-3', title: 'Obtaining Blood Pressure by Auscultation', taskHead: 'Evaluator Instructions', task: 'Obtain blood pressure by auscultation.', drill: [
"Follow standard precautions. Check for a dialysis fistula, central line, previous mastectomy, and injury to the arm. If any are present, use the brachial artery on the other arm. Apply the cuff snugly. The lower border of the cuff should be about 1 inch (2.5 cm) above the antecubital space.",
"Support the exposed arm at the level of the heart. Palpate the brachial artery.",
"Place the stethoscope over the brachial artery, and grasp the ball-pump and turn-valve.",
"Close the valve, and pump to 30 mm Hg above the point at which you stop hearing pulse sounds. Note the systolic and diastolic pressures as you let air escape slowly.",
"Open the valve, and quickly release remaining air."
] },
{ id: '10-4', title: 'Obtaining Blood Pressure by Palpation', taskHead: 'Evaluator Instructions', task: 'Obtain blood pressure by palpation.', drill: [
"Follow standard precautions. Secure the appropriate-size cuff around the patient\u2019s upper arm.",
"With your nondominant hand, palpate the patient\u2019s radial pulse on the same arm as the cuff. Once you have located it, do not move your fingertips until you have completed taking the blood pressure.",
"While holding the ball-pump in your other hand, close the turn-valve and slowly inflate the cuff until the pulse disappears and then continue to inflate another 30 mm Hg. As the cuff inflates, you will no longer feel the pulse under your fingertips.",
"Open the turn-valve so that air slowly escapes from the cuff, and carefully observe the gauge. When you can again feel the radial pulse under your fingertips, note the reading on the gauge as the patient\u2019s systolic blood pressure.",
"Next, open the turn-valve further, and completely deflate the cuff. Document your findings, including the time, and note that the pressure was taken by palpation."
], evalSteps: [
"Secure the appropriately sized cuff around the patient\u2019s upper arm.",
"With your nondominant hand, palpate the patient\u2019s radial pulse on the same arm as the cuff. Once you have located it, do not move your fingertips until you have completed taking the blood pressure.",
"While holding the ball-pump in your other hand, close the turn-valve and slowly inflate the cuff until the pulse disappears and then continue to inflate another 30 mm Hg. As the cuff inflates, you will no longer feel the pulse under your fingertips.",
"Open the turn-valve so that air slowly escapes from the cuff, and carefully observe the gauge. When you can again feel the radial pulse under your fingertips, note the reading on the gauge as the patient\u2019s systolic blood pressure.",
"Next, open the turn-valve further, and completely deflate the cuff. Document your findings, including the time, and note that the pressure was taken by palpation."
] },
{ id: '10-5', title: 'Assessing Neurovascular Status', taskHead: 'Evaluator Instructions', task: 'Assess neurovascular status.', drill: [
"Palpate the radial pulse in the upper extremity.",
"Palpate the posterior tibial and dorsalis pedis pulses in the lower extremity.",
"Assess capillary refill by blanching a fingernail or toenail.",
"Assess sensation on the flesh near the tip of the index finger and thumb, as well as the little finger.",
"On the foot, first check sensation on the flesh near the tip of the big toe.",
"Also check sensation on the side of the foot.",
"For an upper extremity injury, evaluate motor function by asking the patient to open the hand. (Perform motor tests only if the hand or foot is not injured. Stop a test if it causes pain.)",
"Also ask the patient to make a fist.",
"For a lower extremity injury, ask the patient to flex the foot and toes (ask the patient to \u201Cpush down on the gas\u201D).",
"Also have the patient extend the foot and ankle and pull the toes and foot towards the nose."
], evalSteps: [
"Palpate the radial pulse in the upper extremity.",
"Palpate the posterior tibial and dorsalis pedis pulses in the lower extremity.",
"Assess capillary refill by blanching a fingernail or toenail.",
"Assess sensation on the flesh near the tip of the index finger and thumb, as well as the little finger.",
"On the foot, first check sensation on the flesh near the tip of the big toe.",
"Also check sensation on the side of the foot.",
"For an upper extremity injury, evaluate motor function by asking the patient to open the hand. (Perform motor tests only if the hand or foot is not injured. Stop a test if it causes pain.)",
"Also ask the patient to make a fist.",
"For a lower extremity injury, ask the patient to flex the foot and toes (ask the patient to \u201Cpush down on the gas\u201D).",
"Also have the patient extend the foot and ankle and pull the toes and foot toward the nose."
] },
{ id: '10-6', title: 'Assessing Blood Glucose Level', taskHead: 'Evaluator Instructions', task: 'Assess the blood glucose level.', drill: [
"Take standard precautions. Cleanse the site (finger) with antiseptic.",
"Puncture the site with the lancet.",
"Dispose of the needle in a sharps container.",
"Obtain a drop of blood on the test strip. Insert the test strip into the glucometer and activate the device per the manufacturer\u2019s instructions.",
"Place a bandage over the puncture site."
], evalSteps: [
"Take standard precautions. Cleanse the site (finger) with antiseptic.",
"Puncture the site with the lancet needle.",
"Dispose of the needle in a sharps container.",
"Obtain a drop of blood on the test strip. Insert the test strip into the glucometer, and activate the device per manufacturer\u2019s instructions. Some manufacturers may require the test strip to be inserted before the blood sample is applied.",
"Place a bandage over the puncture site."
] }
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
var aaosH = document.createElement('h2');
aaosH.textContent = 'AAOS Skill Drills and Skill Evaluation Sheets';
pane.appendChild(aaosH);
var aaosIntro = document.createElement('p');
aaosIntro.textContent = 'Chapter 10 \u2014 Patient Assessment. Skill drills and skill evaluation sheets (AAOS 12e). Evaluation sheets grade each step Pass/Fail (First Test / Retest). No point values, totals, time limits, or critical criteria.';
pane.appendChild(aaosIntro);
AAOS_SKILLS.forEach(function (skill) {
var card = document.createElement('div');
card.className = 'tp-sec';
card.setAttribute('data-ch10-aaos', skill.id);
var t = document.createElement('h3');
t.textContent = skill.id + ' ' + skill.title;
card.appendChild(t);
var task = document.createElement('p');
task.textContent = (skill.taskHead || 'Task') + ': ' + skill.task;
card.appendChild(task);
var dh = document.createElement('h3');
dh.textContent = 'Skill Drill';
card.appendChild(dh);
var dol = document.createElement('ol');
skill.drill.forEach(function (step) {
var li = document.createElement('li');
li.textContent = step;
dol.appendChild(li);
});
card.appendChild(dol);
var eh = document.createElement('h3');
eh.textContent = 'Skill Evaluation Sheet';
card.appendChild(eh);
if (skill.evalSteps) {
var eol = document.createElement('ol');
skill.evalSteps.forEach(function (step) {
var li = document.createElement('li');
li.textContent = step;
eol.appendChild(li);
});
card.appendChild(eol);
var en = document.createElement('p');
en.textContent = 'Each step is graded Pass/Fail.';
card.appendChild(en);
} else {
var same = document.createElement('p');
same.textContent = 'Same steps as the Skill Drill above; each step is graded Pass/Fail.';
card.appendChild(same);
}
if (skill.note) {
var n = document.createElement('p');
n.textContent = skill.note;
card.appendChild(n);
}
pane.appendChild(card);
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
