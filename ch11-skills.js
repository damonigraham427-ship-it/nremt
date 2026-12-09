// ch11-skills.js — Chapter 11 Skill Sheets, Chapter 11 ONLY (ch=11, main mode).
// Loaded by ch-mainline.html after ch-mainline.js (next to ch8-skills.js and ch10-skills.js).
// The shared script is untouched, so every other chapter renders exactly as
// before. This file adds one 'Skill Sheets' tab after the section tabs,
// showing the nine transcribed Chapter 11 skill drills and skill evaluation
// sheets (AAOS 12e, Airway Management). There is NO MCQ: transcription only.
// Each step on an evaluation sheet is graded Pass/Fail. These sheets carry
// NO point values, totals, time limits, or critical criteria, so none are
// shown. This file never writes to the 'nremt1-ch11' chapter state, the chapter
// header count, or the Missed/Correct pages.
// The tab machinery mirrors ch10-skills.js: the Skill Sheets pane replaces
// the question list, and returning to a section re-renders that section
// (the shared script returns early when the section is already active).
(function () {
'use strict';
var params = new URLSearchParams(location.search);
var ch = parseInt(params.get('ch') || '1', 10);
if (ch !== 11) return;
var path = location.pathname || '';
if (path.indexOf('ch-missed') !== -1 || path.indexOf('ch-correct') !== -1) return;
var tabsEl = document.getElementById('ml-tabs');
var listEl = document.getElementById('ml-list');
if (!tabsEl || !listEl) return;

// ---- Transcribed Chapter 11 Skill Drills and Skill Evaluation Sheets ----
// (AAOS 12e, Chapter 11 — Airway Management.) Each skill has a Skill Drill
// and a Skill Evaluation Sheet. Where the evaluation steps differ from the
// drill, both are shown. Where they are the same, the drill steps are shown
// once and the evaluation sheet is noted as grading each step Pass/Fail.
// Each evaluation sheet also carries a Task line and First Test / Retest
// Pass-Fail columns with Evaluator/Candidate Comments lines.
var SKILL_SHEETS = [
  { id: '11-1', title: 'Performing Pulse Oximetry', task: 'Perform pulse oximetry.', drill: [
    "Clean the patient's finger and place the index or middle finger into the pulse oximeter probe. Turn on the pulse oximeter and note the LED reading of the SpO2.",
    "Palpate the radial pulse to ensure that it correlates with the LED display on the pulse oximeter."
  ], evalSteps: null },
  { id: '11-2', title: 'Positioning the Unconscious Patient', task: 'Position an unconscious patient.', drill: [
    "Support the head while your partner straightens the patient's legs.",
    "Have your partner place his or her hand on the patient's far shoulder and hip.",
    "Roll the patient as a unit with the EMT at the patient's head calling the count to begin the movement.",
    "Open and assess the patient's airway and breathing status."
  ], evalSteps: [
    "Support the head while your partner straightens the patient's legs.",
    "Have your partner place his or her hand on the patient's far shoulder and hip.",
    "Roll the patient as a unit with the person at the head calling the count to begin the movement.",
    "Open and assess the patient's airway and breathing status."
  ] },
  { id: '11-3', title: "Suctioning a Patient's Airway", task: "Suction a patient's airway.", drill: [
    "Make sure the suctioning unit is properly assembled and turn it on. Clamp the tubing, and make sure that the unit generates a vacuum of more than 300 mm Hg.",
    "Measure the catheter from the corner of the mouth to the earlobe or angle of the jaw.",
    "Turn the patient's head to the side (unless you suspect cervical spine injury), open the mouth using the cross-finger technique or tongue-jaw lift, and insert the catheter to the predetermined depth without suctioning.",
    "Apply suction in a circular motion as you withdraw the catheter."
  ], evalSteps: [
    "Turn on the suction unit and ensure that it is operating correctly.",
    "Measure the catheter from the corner of the mouth to the earlobe or angle of the jaw.",
    "Open the mouth and insert the catheter to the predetermined depth without applying suction.",
    "Apply suction in a circular motion as you withdraw the catheter."
  ] },
  { id: '11-4', title: 'Inserting an Oral Airway', task: 'Insert an oral airway.', drill: [
    "Size the airway by measuring from the patient's earlobe to the corner of the mouth.",
    "Open the patient's mouth with the cross-finger technique. Hold the airway upside down with your other hand. Insert the airway with the tip facing the roof of the mouth.",
    "Rotate the airway 180°. Insert the airway until the flange rests on the patient's lips and teeth. In this position, the airway will hold the tongue forward."
  ], evalSteps: [
    "Size the airway by measuring from the patient's earlobe to the corner of the mouth.",
    "Insert the airway with the tip facing the roof of the mouth.",
    "Rotate the airway 180° and insert until the flange rests on the patient's lips and teeth."
  ] },
  { id: '11-5', title: 'Inserting an Oral Airway With a 90° Rotation', task: 'Insert an oral airway with a 90° rotation.', drill: [
    "Depress the tongue so that it remains forward.",
    "Insert the oral airway sideways from the corner of the mouth, until the flange reaches the teeth.",
    "Rotate the oral airway at a 90° angle. Remove the bite stick as you exert gentle backward pressure on the airway."
  ], evalSteps: null },
  { id: '11-6', title: 'Inserting a Nasal Airway', task: 'Insert a nasal airway.', drill: [
    "Size the airway by measuring from the tip of the nose to the patient's earlobe. Coat the tip with a water-soluble lubricant.",
    "Insert the lubricated airway into the larger nostril with the curvature following the floor of the nose. If using the left nare, insert the airway with the tip of the airway pointing upward, which will allow the bevel to face the septum.",
    "Gently advance the airway. If using the left nare, insert the nasopharyngeal airway until resistance is met. Then rotate the airway 180°.",
    "Continue until the flange rests against the nostril. If you feel any resistance or obstruction, remove the airway and try the other nostril."
  ], evalSteps: [
    "Size the airway by measuring from the tip of the nose to the patient's earlobe. Coat the tip with a water-soluble lubricant.",
    "Insert the lubricated airway into the larger nostril with the curvature following the floor of the nose.",
    "Gently advance the airway. If using the left nare, insert the nasopharyngeal airway until resistance is met. Then rotate the airway 180°.",
    "Continue until the flange rests against the nostril. If you feel any resistance or obstruction, remove the airway and try the other nostril."
  ] },
  { id: '11-7', title: 'Placing an Oxygen Cylinder Into Service', task: 'Place an oxygen cylinder into service.', drill: [
    'Using an oxygen wrench, turn the valve counterclockwise to slowly "crack" the cylinder. Gently re-tighten the valve to stop the oxygen flow to allow the regulator to be attached.',
    "Attach the regulator/flowmeter to the valve stem using the two pin-indexing holes and make sure that the washer is in place over the larger hole.",
    "Align the regulator so that the pins fit snugly into the correct holes on the valve stem, and hand tighten the regulator.",
    "Attach the oxygen connective tubing to the flowmeter. Use the wrench to fully open the tank."
  ], evalSteps: [
    "Turn on the cylinder for 1 second and then turn it off. Check the flowmeter gauge to ensure that the tank contains enough oxygen.",
    "Attach the regulator/flowmeter to the valve stem. Make sure that the washer is in place over the larger hole.",
    "Open the cylinder by turning the valve counterclockwise. Check the pressure gauge reading to ensure the tank contains a sufficient amount of oxygen to complete the call. Check the cylinder for leaks by listening and feeling around the valve stem and pressure gauge. Attach the oxygen delivery device.",
    "Use the flowmeter to select the appropriate liter flow for the delivery device to be used."
  ] },
  { id: '11-8', title: 'Performing One-Rescuer Bag-Mask Ventilations', task: 'Perform one-rescuer bag-mask ventilations.', drill: [
    "Assemble your equipment and position yourself above the patient's head. Open the airway using the head tilt-chin lift or jaw-thrust maneuver.",
    "Open the patient's mouth and suction as necessary to clear secretions. Insert an oral or nasal airway.",
    "Select the appropriate mask and position it properly on the patient's face. Following the EC-clamp method, make a seal by holding your index finger over the lower part of the mask and your thumb over the upper part of the mask. Then use your remaining fingers to pull the lower jaw into the mask.",
    "Squeeze the bag with your other hand until you see adequate chest rise. For adults, squeeze once every 5 to 6 seconds. For infants and children, squeeze once every 3 to 5 seconds. In patients undergoing CPR and with an advanced airway in place, use a rate of 1 breath every 6 seconds (10 breaths/min)."
  ], evalSteps: null, note: 'A second rescuer will be needed for this skill evaluation.' },
  { id: '11-9', title: 'Using CPAP', task: 'Use CPAP.', drill: [
    "Take standard precautions. Assess the patient for indications and contraindications of CPAP. Check the patient's blood pressure.",
    "Connect the face mask to the circuit tubing.",
    "Connect the tubing to the oxygen tank.",
    "Place the patient in a high Fowler position to facilitate breathing, and coach the patient through the procedure.",
    "After the mask is placed on the face and the patient adjusts to it, use the strapping mechanism to secure it to the patient's head.",
    "Adjust the PEEP valve and the FIO2 according to the manufacturer's recommendations to maintain the patient's oxygen saturation at greater than 94% or as ordered by medical control."
  ], evalSteps: null }
];

// ---- State ----
var skillActive = false;
var skillSections = null;
var skillSectionsPromise = null;
var pendingReturn = null;
try { pendingReturn = sessionStorage.getItem('ch11-skill-return'); } catch (e) { pendingReturn = null; }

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
  try { st = JSON.parse(localStorage.getItem('nremt1-ch11')) || {}; } catch (e) { st = {}; }
  return st.entries || {};
}

function loadSections() {
  if (skillSectionsPromise) return skillSectionsPromise;
  skillSectionsPromise = fetch('nremt-ch11-cases.json')
    .then(function (r) { return r.json(); })
    .then(function (data) {
      var qs = Array.isArray(data) ? data : (data.questions || []);
      var entries = readStateEntries();
      var toShow = qs.filter(function (q, i) { return !entries['nremt-ch11-cases.json|' + i]; });
      skillSections = orderedSections(toShow);
      return skillSections;
    })
    .catch(function () { return []; });
  return skillSectionsPromise;
}

function buildSkillPane() {
  var pane = document.createElement('div');
  pane.className = 'tp-sec';
  pane.dataset.ch11SkillPane = '';
  var h = document.createElement('h2');
  h.textContent = 'Skill Sheets \u2014 Chapter 11';
  pane.appendChild(h);
  var intro = document.createElement('p');
  intro.className = 'tp-sec-intro';
  intro.textContent = 'Chapter 11 \u2014 Airway Management. Skill drills and skill evaluation sheets (AAOS 12e). Each step on an evaluation sheet is graded Pass/Fail. These sheets carry no point values, no totals, no time limits, and no critical criteria.';
  pane.appendChild(intro);
  SKILL_SHEETS.forEach(function (skill) {
    var card = document.createElement('div');
    card.className = 'tp-sec';
    card.dataset.ch11Skill = skill.id;
    var t = document.createElement('h3');
    t.textContent = skill.id + ' ' + skill.title;
    card.appendChild(t);
    var task = document.createElement('p');
    task.textContent = 'Task: ' + skill.task;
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

function showSkillPane() {
  ensureTabsForSkill();
  listEl.innerHTML = '';
  listEl.appendChild(buildSkillPane());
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

function makeSkillTab(selected) {
  var b = makeTab('Skill Sheets', selected, function () {
    if (skillActive) return;
    skillActive = true;
    showSkillPane();
  });
  b.setAttribute('data-ch11-skill', '1');
  return b;
}

function makeRealTab(label, selected) {
  var b = makeTab(label, selected, function () {
    if (listEl.querySelector('[data-ch11-skill-pane]')) {
      try { sessionStorage.setItem('ch11-skill-return', label); } catch (e) {}
      location.reload();
    }
  });
  b.setAttribute('data-ch11-real', '1');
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
    if (b.hasAttribute('data-ch11-skill') || b.hasAttribute('data-ch11-bound')) return;
    b.setAttribute('data-ch11-bound', '1');
    b.addEventListener('click', function () {
      skillActive = false;
      if (listEl.querySelector('[data-ch11-skill-pane]')) {
        // The shared script returns early because this section was
        // already active; render another section first, then this
        // one, so the questions come back without a reload.
        var others = [];
        tabsEl.querySelectorAll('.ml-tab').forEach(function (x) { if (x !== b && !x.hasAttribute('data-ch11-skill')) others.push(x); });
        if (others.length) { others[0].click(); b.click(); }
        else {
          try { sessionStorage.setItem('ch11-skill-return', b.textContent); } catch (e) {}
          location.reload();
        }
      }
    });
  });
}

function ensureTabsForSkill() {
  if (tabsEl.hidden) rebuildHiddenTabs();
  if (!tabsEl.querySelector('[data-ch11-skill]')) tabsEl.appendChild(makeSkillTab(true));
  tabsEl.querySelectorAll('.ml-tab').forEach(function (b) {
    b.setAttribute('aria-selected', b.hasAttribute('data-ch11-skill') ? 'true' : 'false');
  });
  bindRealTabs();
}

function sync() {
  if (skillActive) {
    ensureTabsForSkill();
    if (!listEl.querySelector('[data-ch11-skill-pane]')) {
      listEl.innerHTML = '';
      listEl.appendChild(buildSkillPane());
    }
    return;
  }
  bindRealTabs();
  if (tabsEl.hidden) {
    rebuildHiddenTabs();
  }
  if (skillSections === null) loadSections().then(function () { sync(); });
  else {
    if (!tabsEl.querySelector('[data-ch11-skill]')) tabsEl.appendChild(makeSkillTab(false));
    if (skillSections && skillSections.length) {
      var hasReal = false;
      tabsEl.querySelectorAll('.ml-tab').forEach(function (b) { if (!b.hasAttribute('data-ch11-skill')) hasReal = true; });
      if (!hasReal) rebuildHiddenTabs();
    }
  }
  if (pendingReturn) {
    var btns = tabsEl.querySelectorAll('.ml-tab');
    for (var i = 0; i < btns.length; i++) {
      if (btns[i].textContent === pendingReturn && !btns[i].hasAttribute('data-ch11-skill')) {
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
