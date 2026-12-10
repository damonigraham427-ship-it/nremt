// ch8-skills.js — Chapter 8 Skill Sheets, Chapter 8 ONLY (ch=8, main mode).
// Loaded by ch-mainline.html after ch-mainline.js. The shared script is
// untouched, so every other chapter renders exactly as before. This file
// adds one 'Skill Sheets' tab after the section tabs, showing the
// transcribed Chapter 8 Skill Evaluation Sheets (each with its Task,
// Performance Observations and Directive lines, plus notes where the
// Skill Drill slides' wording differs from the evaluation sheets), a
// link to the Chapter 8 slides, and a 15-question MCQ. The MCQ keeps its answers in its own
// sessionStorage key ('ch8-skills-mcq'): it never writes to the
// 'nremt1-ch8' chapter state, the chapter header count, or the
// Missed/Correct pages.
(function () {
  'use strict';
  var params = new URLSearchParams(location.search);
  var ch = parseInt(params.get('ch') || '1', 10);
  if (ch !== 8) return;
  var path = location.pathname || '';
  if (path.indexOf('ch-missed') !== -1 || path.indexOf('ch-correct') !== -1) return;
  var tabsEl = document.getElementById('ml-tabs');
  var listEl = document.getElementById('ml-list');
  if (!tabsEl || !listEl) return;

  var SLIDES_URL = 'https://docs.google.com/presentation/d/1vBokoBgUBp1mKpAkvEdwCT98fvOLdoQ_/edit?slide=id.p11#slide=id.p11';

  // ---- Transcribed Chapter 8 Skill Evaluation Sheets (AAOS 12e) ----
  var SKILL_SHEETS = [
    { n: '8-1', title: 'Performing the Power Lift', task: 'Perform the power lift.', po: 'The candidate shall be able to correctly perform the power lift.', directive: 'Properly perform the power lift.', steps: [
      'Lock your back in a slight curve. Spread and bend your legs. Grasp the backboard, palms up and just in front of you. Balance and center the weight between your arms.',
      'Position your feet, straddle the object, and distribute your weight evenly. Lift by straightening your legs, keeping your back locked in.'
    ]},
    { n: '8-2', title: 'Performing the Diamond Carry', task: 'Perform the diamond carry.', po: 'The candidate shall be able to correctly perform the diamond carry.', directive: 'Properly perform the diamond carry.', steps: [
      'Position yourselves facing the patient.',
      'The providers at each side turn the head-end hand palm down and release the other hand.',
      'The providers at each side turn toward the foot end. The provider at the foot end turns to face forward.'
    ]},
    { n: '8-3', title: 'Performing the One-Handed Carry', task: 'Perform the one-handed carry.', po: 'The candidate shall be able to correctly perform the one-handed carry.', directive: 'Properly perform the one-handed carry.', steps: [
      'Face each other and use both hands.',
      'Lift the backboard to carrying height.',
      'Turn in the direction you will walk, and switch to using one hand.'
    ]},
    { n: '8-4', title: 'Using a Stair Chair', task: 'Use a stair chair.', po: 'The candidate shall be able to correctly use a stair chair.', directive: 'Properly use a stair chair.', steps: [
      'Position and secure the patient on the chair with straps. Take your places at the head and foot of the chair.',
      'Lower the chair to roll on landings and for transfer to the stretcher.'
    ]},
    { n: '8-5', title: 'Carrying a Patient on Stairs', task: 'Carry a patient on stairs.', po: 'The candidate shall be able to correctly carry a patient on stairs.', directive: 'Properly carry a patient on stairs.', note: 'Drill vs. evaluation sheet: the steps above follow the evaluation sheet. Eval step 1 adds "(without restricting breathing)" after "upper torso" and "(an alternative is to place a strap under the feet securing the strap to the handles)" after "under the arms," neither of which the drill step 1 has. Drill step 2 adds a sentence the eval sheet omits: "Unless the patient is completely conscious and cooperative, hands need to be secured for safety and to prevent the patient from grabbing onto the railing of the stairs or the patient\'s hands from falling off the side of the board." (The drill also writes "down stairs" as two words.)', steps: [
      'Strap the patient securely. Make sure one strap is tight across the upper torso (without restricting breathing), under the arms (an alternative is to place a strap under the feet securing the strap to the handles), and secured to the handles to prevent the patient from sliding.',
      'Carry a patient downstairs with the foot end first, always keeping the head elevated.'
    ]},
    { n: '8-6', title: 'Loading a Stretcher Into an Ambulance', task: 'Load a stretcher into an ambulance.', po: 'The candidate shall be able to correctly load a stretcher into an ambulance.', directive: 'Properly load a stretcher into an ambulance.', note: 'Drill vs. evaluation sheet: eval step 2\'s second sentence reads "If this is a power lift unit, the second EMT should stand next to the patient for stabilization, if needed." where the drill reads "Some newer powered stretchers lift the undercarriage with the push of a button." Steps 1, 3-4 are identical.', steps: [
      'Lift the stretcher into the load position, and place it into the patient compartment with the wheels on the floor and the safety bar latched on the hook.',
      'The second EMT on the side of the stretcher releases the undercarriage lock and lifts the undercarriage. If this is a power lift unit, the second EMT should stand next to the patient for stabilization, if needed.',
      'Roll the stretcher into the back of the ambulance.',
      'Secure the stretcher to the clamps mounted in the ambulance.'
    ]},
    { n: '8-7', title: 'Performing the Rapid Extrication Technique', task: 'Perform the rapid extrication technique.', po: 'The candidate shall be able to correctly perform the rapid extrication technique.', directive: 'Properly perform the rapid extrication technique.', steps: [
      'The first provider provides in-line manual support of the head and cervical spine.',
      'The second provider gives commands, applies a cervical collar, and performs the primary assessment.',
      "The second provider supports the torso. The third provider frees the patient's legs from the pedals and moves the legs together, without moving the pelvis or spine.",
      'The second provider and the third provider rotate the patient as a unit in several short, coordinated moves. The first provider (relieved by the fourth provider as needed) supports the patient\'s head and neck during rotation (and later steps).',
      "The first (or fourth) provider places the backboard on the seat against the patient's buttocks. (Use of a backboard may depend on local protocols.)",
      "The third provider moves to an effective position for sliding the patient. The second and third providers slide the patient along the backboard in coordinated 8- to 12-inch (20- to 30-cm) moves until the patient's hips rest on the backboard.",
      'The third provider exits the vehicle, moves to the backboard opposite the second provider, and they continue to slide the patient until the patient is fully on the backboard.',
      'The first (or fourth) provider continues to stabilize the head and neck while the second and third providers carry the patient away from the vehicle and onto the prepared stretcher.'
    ]},
    { n: '8-8', title: 'Performing the Direct Ground Lift', task: 'Perform the direct ground lift.', po: 'The candidate shall be able to correctly perform the direct ground lift.', directive: 'Properly perform the direct ground lift.', note: 'Drill vs. evaluation sheet: drill step 1 adds a sentence the eval sheet omits: "Place a soft stretcher underneath the patient." Steps 2-3 are identical.', steps: [
      "Line up on one side of the patient, with one provider at the head, one at the waist, and one at the patient's knees. All providers should be kneeling. Place the patient's arms on his or her chest, if possible.",
      'On command, lift the patient to knee level.',
      'On command, roll the patient toward your chest, and then stand and carry the patient to the stretcher.'
    ]},
    { n: '8-9', title: 'Performing the Extremity Lift', task: 'Perform the extremity lift.', po: 'The candidate shall be able to correctly perform the extremity lift.', directive: 'Properly perform the extremity lift.', steps: [
      "The patient's hands are crossed over the chest. Grasp the patient's wrists or forearms and pull the patient to a sitting position.",
      "Your partner moves to a position between the patient's legs, facing in the same direction as the patient, and places his or her hands under the knees.",
      'Rise to a crouching position. On command, lift and begin to move.'
    ]},
    { n: '8-10', title: 'Performing the Direct Carry', task: 'Perform a direct carry.', po: 'The candidate shall be able to correctly perform a direct carry.', directive: 'Properly perform a direct carry.', steps: [
      "Position the stretcher parallel to the bed. Secure the stretcher to prevent movement. Face the patient while standing between the bed and the stretcher. Position your arms under the patient's neck and shoulders. Your partner should position his hands under the patient's knees.",
      'Lift the patient from the bed in a smooth, coordinated fashion.',
      'Slowly carry the patient to the stretcher.',
      'Gently lower the patient onto the stretcher and secure with straps.'
    ]},
    { n: '8-11', title: 'Using a Scoop Stretcher', task: 'Use a scoop stretcher.', po: 'The candidate shall be able to correctly use a scoop stretcher.', directive: 'Properly use a scoop stretcher.', note: 'Drill vs. evaluation sheet: eval step 2 reads as the step above, where drill step 2 reads instead: "Lift the patient slightly and slide the stretcher into place, one side at a time." Steps 1, 3-4 are identical.', steps: [
      'Adjust the length of the stretcher.',
      'Slide the stretcher into place under the patient\'s sides, one side at a time. Slight movement of the patient may be needed to get the scoop stretcher under the patient.',
      'Lock the stretcher ends together, and avoid pinching both the patient and your fingers!',
      'Secure the patient to the scoop stretcher, and transfer it to the stretcher.'
    ]},
    { n: '8-12', title: 'Logrolling a Patient on the Ground', task: 'Perform logrolling a patient on the ground.', po: 'The candidate shall be able to correctly logroll a patient on the ground.', directive: 'Properly logroll a patient on the ground using a blanket.', note: 'The evaluation sheet heads this skill "Evaluator Instructions: Perform logrolling a patient on the ground." in place of a Task line. Drill vs. evaluation sheet: the same material is split differently: drill step 3 runs on to include "Lift the blanket and transfer the patient to the stretcher." and drill step 4 reads "Roll the patient back onto his or her back and roll up the ends of the blanket for lifting." where eval step 4 begins "Logroll the patient back onto his or her back" and ends with the lift-and-transfer sentence.', steps: [
      'Prepare the blanket by rolling it up by half.',
      'Logroll the patient.',
      'Position the blanket that has been rolled up halfway underneath the patient. Logroll the patient back onto the blanket and then in the opposite direction to unroll the blanket.',
      'Logroll the patient back onto his or her back, and roll up the ends of the blanket for lifting. Lift the blanket and transfer the patient to the stretcher.'
    ]}
  ];

  // ---- MCQ: Chapter 8 Skill Sheets (answer = index into choices) ----
  var SKILL_MCQ = [
    { q: 'During the power lift, how do you generate the lifting force?', choices: ['By straightening your back from a bent position', 'By straightening your legs while your back stays locked in a slight curve', 'By pulling up with your arms, palms down', 'By rocking the weight up with your shoulders'], answer: 1, point: 'The legs do the work; the back stays locked in, palms up, weight centered between your arms.' },
    { q: 'In the diamond carry, what do the two side providers do after the board is lifted?', choices: ['Both turn to face the head end', 'Each turns the head-end hand palm down, releases the other hand, and turns toward the foot end', 'Each switches to one hand immediately', 'The foot-end provider turns to face the patient'], answer: 1, point: 'The hand change is what converts four facing-in carriers into a diamond all walking the same way.' },
    { q: 'In the one-handed carry, when do you switch from two hands to one?', choices: ['Before the lift begins', 'While the board is still on the ground', 'After the board is at carrying height and you have turned in the direction you will walk', 'Only when going through a doorway'], answer: 2, point: 'Two hands for the lift, one hand only after you are up and turned toward travel.' },
    { q: 'Carrying a patient downstairs on a backboard, which end goes first and what stays elevated?', choices: ['Head end first, head elevated', 'Foot end first, head elevated', 'Foot end first, feet elevated', 'Whichever end is lighter'], answer: 1, point: 'Down stairs: feet lead, head stays up, and a strap across the upper torso stops the patient sliding.' },
    { q: 'When loading a stretcher into the ambulance, what must happen before the undercarriage is released and lifted?', choices: ['The stretcher is rolled fully inside', 'The stretcher is secured to the floor clamps', 'The stretcher is in the load position with the wheels on the floor and the safety bar latched on the hook', 'The patient is unstrapped for the transfer'], answer: 2, point: 'The safety bar on the hook is what holds the stretcher while the second EMT frees the undercarriage.' },
    { q: 'In rapid extrication, who gives the commands?', choices: ['The first provider, who holds the head', 'The second provider, who also applies the collar and does the primary assessment', 'The third provider, who frees the legs', 'The fourth provider'], answer: 1, point: 'One voice runs the move: the second provider commands while the first never lets go of the head and C-spine.' },
    { q: 'During rapid extrication, the patient is slid along the backboard in what size moves?', choices: ['One continuous pull', '2- to 4-inch moves', '8- to 12-inch coordinated moves', 'Whatever distance the strongest provider can manage'], answer: 2, point: 'Short, coordinated slides (8-12 inches) keep the spine in line; one big pull does not.' },
    { q: 'In the direct ground lift, where do the three providers position themselves?', choices: ['Two at the head, one at the feet, standing', "All on one side, kneeling: one at the head, one at the waist, one at the knees", 'One on each side and one at the head, standing', "All behind the patient's head"], answer: 1, point: 'One side, all kneeling, head-waist-knees; then lift to knee level on command before rolling the patient to your chests.' },
    { q: 'In the extremity lift, how does the move begin?', choices: ['The patient is rolled onto a blanket', "You grasp the patient's wrists or forearms, with the patient's hands crossed over the chest, and pull the patient to a sitting position", 'Your partner lifts the legs first', 'The patient stands with assistance'], answer: 1, point: 'Arms crossed, wrists/forearms gripped, patient pulled to sitting; then your partner takes the knees and you lift on command.' },
    { q: 'Before a direct carry from a bed, how is the stretcher set up?', choices: ['At the foot of the bed, unstrapped', 'Parallel to the bed and secured so it cannot move', 'Perpendicular to the bed', 'Lowered to the floor'], answer: 1, point: 'Parallel and locked down first; a stretcher that rolls during the carry drops the patient.' },
    { q: 'What is the first step in using a scoop stretcher?', choices: ['Lock the two ends together', 'Secure the patient with straps', 'Adjust the length of the stretcher', 'Slide both halves under the patient at once'], answer: 2, point: 'Length first, then one side at a time under the patient, then lock the ends without pinching patient or fingers.' },
    { q: 'When logrolling a patient onto a blanket, how is the blanket prepared?', choices: ['Folded into quarters', 'Rolled up by half', 'Placed flat under the stretcher', 'Wet down to reduce friction'], answer: 1, point: 'Half-rolled: roll the patient, tuck the rolled half under, roll back across to unroll it, then lift by the rolled ends.' },
    { q: 'On the stair chair, after the patient is positioned, what do you do before moving?', choices: ['Lower the chair onto its wheels', 'Secure the patient on the chair with straps, then take your places at the head and foot', 'Remove the footrest', 'Carry the chair sideways'], answer: 1, point: 'Straps first, providers at head and foot; the chair lowers to roll only on landings and for the stretcher transfer.' },
    { q: "In rapid extrication, the third provider frees the patient's legs from the pedals. What must not move while doing it?", choices: ["The patient's arms", 'The pelvis or spine', 'The backboard', 'The cervical collar'], answer: 1, point: 'Legs move together, pelvis and spine do not; the whole rotation that follows is done as one unit.' },
    { q: 'In the power lift, how are your hands placed on the backboard?', choices: ['Palms down, behind you', 'Palms up, just in front of you', 'One up, one down', 'Fingers only, for a quicker release'], answer: 1, point: 'Palms up, in front, weight balanced and centered between your arms before your legs drive the lift.' }
  ];

  // ---- State: MCQ answers live in their own sessionStorage key ----
  var skillActive = false;
  var skillMcqAnswered = {};
  try {
    var savedMcq = JSON.parse(sessionStorage.getItem('ch8-skills-mcq'));
    if (savedMcq && typeof savedMcq === 'object') skillMcqAnswered = savedMcq;
  } catch (e) {}
  function saveMcq() {
    try { sessionStorage.setItem('ch8-skills-mcq', JSON.stringify(skillMcqAnswered)); } catch (e) {}
  }
  var skillSections = null;
  var skillSectionsPromise = null;
  var pendingReturn = null;
  try {
    pendingReturn = sessionStorage.getItem('ch8-skill-return');
    if (pendingReturn) sessionStorage.removeItem('ch8-skill-return');
  } catch (e) {}

  // Section labels, copied from ch-mainline.js so a tab rebuilt here
  // matches the shared script's own labels and order.
  function sectionLabel(q){var s=(q.source||'').trim();if(!s)return 'Questions';var m=s.match(/^(.*?) \u2014 (?:Chapter \d+|Set \d+)$/);var base=m?m[1]:s;if(base==='Case Study'||base==='Case Studies')return base;if(base==='Assessment in Action')return base;if(base==='Flashcards'||base==='Flashcard Slides'||base==='Flashcard Case Studies')return base;if(base==='Quiz-Style Slides')return base;return 'Questions';}
  function sectionRank(l){if(l==='Case Study'||l==='Case Studies')return 0;if(l==='Assessment in Action')return 1;if(l==='Flashcards'||l==='Flashcard Slides'||l==='Flashcard Case Studies')return 2;if(l==='Quiz-Style Slides')return 3;if(l==='Questions')return 4;return 5;}
  function orderedSections(list){var out=[];list.forEach(function(q){var l=sectionLabel(q);if(out.indexOf(l)===-1)out.push(l);});out.sort(function(a,b){return sectionRank(a)-sectionRank(b);});return out;}
  function readStateEntries() {
    try {
      var st = JSON.parse(localStorage.getItem('nremt1-ch8'));
      if (st && st.entries && typeof st.entries === 'object') return st.entries;
    } catch (e) {}
    return {};
  }
  function loadSections() {
    if (skillSectionsPromise) return skillSectionsPromise;
    skillSectionsPromise = fetch('nremt-ch8-cases.json').then(function (r) { return r.json(); }).then(function (data) {
      var qs = Array.isArray(data) ? data : (data.questions || []);
      var entries = readStateEntries();
      var toShow = [];
      qs.forEach(function (q, i) { if (!entries['nremt-ch8-cases.json|' + i]) toShow.push(q); });
      skillSections = orderedSections(toShow);
      return skillSections;
    }).catch(function () { skillSections = []; return skillSections; });
    return skillSectionsPromise;
  }

  // ---- Skill Sheets pane ----
  function buildSkillPane() {
    var pane = document.createElement('div');
    pane.setAttribute('data-ch8-skill-pane', '1');
    SKILL_SHEETS.forEach(function (d) {
      var card = document.createElement('div');
      card.className = 'tp-sec';
      var h = document.createElement('h3');
      h.className = 'ml-stem';
      h.textContent = d.n + ' ' + d.title;
      card.appendChild(h);
      var task = document.createElement('p');
      task.textContent = 'Task: ' + d.task;
      card.appendChild(task);
      if (d.po) {
        var po = document.createElement('p');
        po.textContent = 'Performance Observations: ' + d.po;
        card.appendChild(po);
      }
      if (d.directive) {
        var dir = document.createElement('p');
        dir.textContent = 'Directive: ' + d.directive;
        card.appendChild(dir);
      }
      var ol = document.createElement('ol');
      d.steps.forEach(function (s) { var li = document.createElement('li'); li.textContent = s; ol.appendChild(li); });
      card.appendChild(ol);
      if (d.note) {
        var note = document.createElement('p');
        note.textContent = d.note;
        card.appendChild(note);
      }
      pane.appendChild(card);
    });
    var linkP = document.createElement('p');
    var link = document.createElement('a');
    link.href = SLIDES_URL;
    link.target = '_blank';
    link.rel = 'noopener';
    link.textContent = 'Slides \u2014 Chapter 8';
    linkP.appendChild(link);
    pane.appendChild(linkP);
    var h2 = document.createElement('h2');
    h2.textContent = 'MCQ \u2014 Chapter 8 Skill Sheets';
    pane.appendChild(h2);
    var counter = document.createElement('p');
    counter.textContent = 'Answered: ' + Object.keys(skillMcqAnswered).length + ' of ' + SKILL_MCQ.length;
    pane.appendChild(counter);
    SKILL_MCQ.forEach(function (mcq, qi) {
      var card = document.createElement('div');
      card.className = 'tp-sec';
      var stem = document.createElement('h3');
      stem.className = 'ml-stem';
      stem.textContent = mcq.q;
      card.appendChild(stem);
      var choices = document.createElement('div');
      mcq.choices.forEach(function (choiceText, ci) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'choice';
        btn.textContent = choiceText;
        btn.addEventListener('click', function () {
          if (skillMcqAnswered[qi] !== undefined) return;
          skillMcqAnswered[qi] = ci;
          saveMcq();
          judgeMcq(choices, point, mcq, ci);
          counter.textContent = 'Answered: ' + Object.keys(skillMcqAnswered).length + ' of ' + SKILL_MCQ.length;
        });
        choices.appendChild(btn);
      });
      card.appendChild(choices);
      var point = document.createElement('p');
      point.className = 'ml-expl';
      point.hidden = true;
      var b = document.createElement('b');
      b.textContent = 'Point: ';
      point.appendChild(b);
      point.appendChild(document.createTextNode(mcq.point));
      card.appendChild(point);
      if (skillMcqAnswered[qi] !== undefined) judgeMcq(choices, point, mcq, skillMcqAnswered[qi]);
      pane.appendChild(card);
    });
    return pane;
  }
  function judgeMcq(choices, point, mcq, picked) {
    choices.querySelectorAll('button').forEach(function (btn, i) {
      btn.disabled = true;
      if (i === mcq.answer) btn.classList.add('correct');
      else if (i === picked) btn.classList.add('wrong');
    });
    point.hidden = false;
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
    b.setAttribute('data-ch8-skill', '1');
    return b;
  }
  function makeRealTab(label, selected) {
    var b = makeTab(label, selected, function () {
      if (listEl.querySelector('[data-ch8-skill-pane]')) {
        try { sessionStorage.setItem('ch8-skill-return', label); } catch (e) {}
        location.reload();
      }
    });
    b.setAttribute('data-ch8-real', '1');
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
      if (b.hasAttribute('data-ch8-skill') || b.hasAttribute('data-ch8-bound')) return;
      b.setAttribute('data-ch8-bound', '1');
      b.addEventListener('click', function () {
        skillActive = false;
        if (listEl.querySelector('[data-ch8-skill-pane]')) {
          // The shared script returned early because this section was
          // already active: render another section first, then this
          // one, so the questions come back without a reload.
          var others = [];
          tabsEl.querySelectorAll('.ml-tab').forEach(function (x) { if (x !== b && !x.hasAttribute('data-ch8-skill')) others.push(x); });
          if (others.length) { others[0].click(); b.click(); }
          else {
            try { sessionStorage.setItem('ch8-skill-return', b.textContent); } catch (e) {}
            location.reload();
          }
        }
      });
    });
  }
  function ensureTabsForSkill() {
    if (tabsEl.hidden) rebuildHiddenTabs();
    if (!tabsEl.querySelector('[data-ch8-skill]')) tabsEl.appendChild(makeSkillTab(true));
    tabsEl.querySelectorAll('.ml-tab').forEach(function (b) {
      b.setAttribute('aria-selected', b.hasAttribute('data-ch8-skill') ? 'true' : 'false');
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
      if (!listEl.querySelector('[data-ch8-skill-pane]')) {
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
      if (!tabsEl.querySelector('[data-ch8-skill]')) tabsEl.appendChild(makeSkillTab(false));
      if (skillSections && skillSections.length) {
        var hasReal = false;
        tabsEl.querySelectorAll('.ml-tab').forEach(function (b) { if (!b.hasAttribute('data-ch8-skill')) hasReal = true; });
        if (!hasReal) rebuildHiddenTabs();
      }
    }
    if (pendingReturn) {
      var btns = tabsEl.querySelectorAll('.ml-tab');
      for (var i = 0; i < btns.length; i++) {
        if (btns[i].textContent === pendingReturn && !btns[i].hasAttribute('data-ch8-skill')) {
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
