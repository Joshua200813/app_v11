/* MECHAKX in-app tutorial
   - Interactive spotlight tour (first launch, "?" button, Settings, Tutorial page)
   - "Tutorial" page with a written guide for every laboratory
   Needs app.js first (uses $, $$, V, STEPS, go, toast). No libraries. */
(() => {
  'use strict';
  const KEY = 'mlp_tut';
  const seen = () => { try { return localStorage.getItem(KEY) } catch (e) { return null } };
  const mark = () => { try { localStorage.setItem(KEY, '1') } catch (e) {} };
  const curView = () => { const b = $('#nav button.on'); return b ? b.dataset.k : 'dash' };
  const calm = () => document.body.classList.contains('nomo') || matchMedia('(prefers-reduced-motion:reduce)').matches;

  /* ---------- Tour steps ----------
     k: view to open · sel: element(s) to highlight (selector or list) · live: user may click inside the highlight
     center: no highlight, message in the middle · top: scroll to top (fixed bars) */
  const TOUR = [
    { center: 1, t: 'Welcome to MECHAKX', b: 'This 2-minute tour shows you how to run a virtual lab test, save it, and turn it into a lab report. You can stop at any time and replay it later from the Tutorial tab.' },
    { k: 'dash', sel: '#nav', top: 1, t: 'Navigation bar', b: 'Move between the laboratories, your saved results, the formula library and settings here. Each icon is one page. The selected tab shows its name, and hovering or long-pressing an icon shows the name of the others. Every laboratory has its own color.' },
    { k: 'dash', sel: '.mods', t: 'Seven laboratories', b: 'Liquid Fuel, Viscosity, Flash & Fire Point, Cloud & Pour Point, Grease Drop Point, Grease Hardness and the Engine Test Bench. Open one with the button on its card or from the navigation bar. Each lab starts with a "What is this lab for?" guide.' },
    { k: 'fuel', sel: '#view .grid .card', live: 1, t: 'Fuel: enter your sample', b: 'Choose a fuel (or Custom), then type the mass, volume, temperature and viscosity. Try changing a number. The results update instantly.' },
    { k: 'fuel', sel: '.out', t: 'Fuel: read the results', b: 'Density = mass ÷ volume. Specific gravity compares that density with water. Kinematic viscosity ν = μ ÷ ρ. The charts below show how density and viscosity change with temperature.' },
    { k: 'fuel', sel: '#sv', t: 'Save your experiment', b: 'Press "Save experiment" to keep the result on this device. Saved tests appear in History, Graph Analysis and lab reports.' },
    { k: 'drop', sel: ['#go', '#st', '#rs', '#sv'], live: 1, t: 'Grease drop point', b: 'Set the heating rate and the model drop point, then press Start. Watch the thermometer and the graph. The test stops at the first drop. Press Save when it finishes. Go ahead and try Start now.' },
    { k: 'hard', sel: '#view .grid .card', live: 1, t: 'Grease hardness', b: 'Choose the grease and its condition (worked is the standard), then the temperature, penetration time and number of trials. Press Start and the cone sinks into the sample. The app averages your trials.' },
    { k: 'hard', sel: '#nt', t: 'NLGI grade table', b: 'After a test the matching NLGI row lights up. Higher penetration means softer grease. Lower penetration means harder grease.' },
    { k: 'graph', sel: ['#gq', '#gl'], t: 'Graph Analysis', b: 'Pick a graph type and tick two or more saved experiments to compare them on one chart. Then download the PNG or export the data as CSV.' },
    { k: 'hist', sel: '#view .card', t: 'History and lab reports', b: 'Every saved test is listed here. "Report PDF" opens a lab report with objective, theory, calculations and graphs, plus space for your discussion and conclusion. Use Print / Save as PDF. You can also export CSV and back up or restore your data.' },
    { k: 'form', sel: '#q', t: 'Formulas and unit converter', b: 'Search the Formula Library for density, viscosity and NLGI. The Unit Converter tab handles kg/m³, °C/°F, cP, cSt and more.' },
    { k: 'quiz', sel: '#view .card', t: 'Quiz, XP and badges', b: 'Test yourself with the lab quiz. Saving experiments, making a report, comparing graphs and answering correctly earn XP, raise your level and unlock badges shown on the Dashboard.' },
    { k: 'set', sel: '#md', t: 'Settings: guided mode and looks', b: 'Switch to "Student guided" to show a step-by-step procedure above every laboratory. Pick a style preset (Space, Blueprint, Cyberpunk or Industrial) and enter your name and course. They are filled in on your reports automatically.' },
    { k: 'dash', center: 1, t: "You're ready!", b: 'Run a test, save it, then make your report. For a refresher, open the Tutorial tab or tap the ? button at any time.' }
  ];

  let T = null; // active tour state

  const rectOf = sel => {
    const els = [].concat(sel).map(s => $(s)).filter(Boolean);
    let L = 1e9, Tp = 1e9, R = -1e9, B = -1e9;
    els.forEach(e => { const r = e.getBoundingClientRect(); if (r.width || r.height) { L = Math.min(L, r.left); Tp = Math.min(Tp, r.top); R = Math.max(R, r.right); B = Math.max(B, r.bottom) } });
    return R < L ? null : { l: L, t: Tp, r: R, b: B };
  };

  function build() {
    const r = document.createElement('div');
    r.id = 'tour';
    r.innerHTML = '<div class="tb" data-p="t"></div><div class="tb" data-p="b"></div><div class="tb" data-p="l"></div><div class="tb" data-p="r"></div><div class="tcatch"></div><div class="tsp"></div>' +
      '<div class="tcard" role="dialog" aria-modal="true" aria-labelledby="tt-h" aria-describedby="tt-b"><div class="tcount"></div><h3 id="tt-h"></h3><p id="tt-b"></p><div class="tdots"></div>' +
      '<div class="tbtn"><button type="button" class="btn g" data-a="skip">Skip tour</button><span><button type="button" class="btn g" data-a="back">Back</button><button type="button" class="btn" data-a="next">Next</button></span></div></div>';
    document.body.appendChild(r);
    return r;
  }

  const box = (e, l, t, w, h) => { e.style.left = l + 'px'; e.style.top = t + 'px'; e.style.width = Math.max(0, w) + 'px'; e.style.height = Math.max(0, h) + 'px' };

  function frame() {
    if (!T) return;
    const s = TOUR[T.i], vw = innerWidth, vh = innerHeight, q = n => $(n, T.root);
    const card = q('.tcard'), tsp = q('.tsp'), catcher = q('.tcatch');
    const bl = { t: q('[data-p=t]'), b: q('[data-p=b]'), l: q('[data-p=l]'), r: q('[data-p=r]') };
    const r = s.center ? null : rectOf(s.sel);
    const cw = card.offsetWidth, ch = card.offsetHeight;
    if (r) {
      const p = 8, l = Math.max(4, r.l - p), t = Math.max(4, r.t - p), rr = Math.min(vw - 4, r.r + p), bb = Math.min(vh - 4, r.b + p);
      box(bl.t, 0, 0, vw, t); box(bl.b, 0, bb, vw, vh - bb); box(bl.l, 0, t, l, bb - t); box(bl.r, rr, t, vw - rr, bb - t);
      box(tsp, l, t, rr - l, bb - t); tsp.style.display = '';
      box(catcher, l, t, rr - l, bb - t); catcher.style.display = s.live ? 'none' : '';
      let top, left = Math.min(Math.max(12, l), vw - cw - 12);
      if (vh - bb - 12 >= ch) top = bb + 12;
      else if (t - 12 >= ch) top = t - ch - 12;
      else if (vw - rr - 12 >= cw) { top = Math.min(Math.max(12, t), vh - ch - 12); left = rr + 12 }
      else if (l - 12 >= cw) { top = Math.min(Math.max(12, t), vh - ch - 12); left = l - cw - 12 }
      else top = vh - ch - 12;
      card.style.left = left + 'px'; card.style.top = Math.max(8, top) + 'px';
    } else {
      box(bl.t, 0, 0, vw, vh); box(bl.b, 0, 0, 0, 0); box(bl.l, 0, 0, 0, 0); box(bl.r, 0, 0, 0, 0);
      tsp.style.display = 'none'; catcher.style.display = 'none';
      card.style.left = Math.max(12, (vw - cw) / 2) + 'px'; card.style.top = Math.max(12, (vh - ch) / 2) + 'px';
    }
    T.raf = requestAnimationFrame(frame);
  }

  function reveal(s) {
    if (s.center) return;
    if (s.top) { scrollTo({ top: 0, behavior: calm() ? 'auto' : 'smooth' }); return }
    const r = rectOf(s.sel); if (!r) return;
    const vh = innerHeight;
    if (r.t < 90 || r.t > vh * 0.45 || r.b > vh * 0.7) scrollBy({ top: r.t - 110, behavior: calm() ? 'auto' : 'smooth' });
  }

  function show(i) {
    const s = TOUR[i]; T.i = i;
    if (s.k && curView() !== s.k) go(s.k);
    const q = n => $(n, T.root), last = i === TOUR.length - 1;
    q('.tcount').textContent = s.center && i === 0 ? 'Guided tour' : 'Step ' + i + ' of ' + (TOUR.length - 1);
    q('#tt-h').textContent = s.t; q('#tt-b').textContent = s.b;
    q('.tdots').innerHTML = TOUR.map((_, k) => '<i class="' + (k === i ? 'on' : k < i ? 'dn' : '') + '"></i>').join('');
    q('[data-a=back]').style.display = i === 0 ? 'none' : '';
    q('[data-a=skip]').style.display = last ? 'none' : '';
    q('[data-a=next]').textContent = i === 0 ? 'Start tour' : last ? 'Finish' : 'Next';
    setTimeout(() => { if (T && T.i === i) { reveal(s); q('[data-a=next]').focus({ preventScroll: true }) } }, 90);
  }

  const step = d => { const n = T.i + d; if (n < 0) return; if (n >= TOUR.length) { window.XT && XT.event('tour'); return end() } show(n) };

  function onKey(e) {
    if (!T) return;
    if (e.key === 'Escape') { e.preventDefault(); end() }
    else if (/^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)) return;
    else if (e.key === 'ArrowRight') { e.preventDefault(); step(1) }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1) }
  }

  function start(from) {
    if (T) return;
    if (document.body.classList.contains('boot')) return;
    mark();
    T = { i: 0, prev: from || curView(), root: build() };
    T.root.addEventListener('click', e => {
      const a = e.target.closest('[data-a]'); if (!a) return;
      a.dataset.a === 'next' ? step(1) : a.dataset.a === 'back' ? step(-1) : end();
    });
    document.addEventListener('keydown', onKey, true);
    addEventListener('resize', onResize);
    show(0); frame();
  }
  const onResize = () => { if (T) reveal(TOUR[T.i]) };

  function end() {
    if (!T) return;
    const prev = T.prev; cancelAnimationFrame(T.raf); T.root.remove(); T = null;
    document.removeEventListener('keydown', onKey, true); removeEventListener('resize', onResize);
    go(V[prev] ? prev : 'dash'); scrollTo(0, 0);
  }

  window.Tour = { start, end, seen };

  /* ---------- Floating help button ---------- */
  const hb = document.createElement('button');
  hb.id = 'hb'; hb.type = 'button'; hb.textContent = '?'; hb.title = 'Start the guided tour'; hb.setAttribute('aria-label', 'Start the guided tour');
  hb.onclick = () => start();
  document.body.appendChild(hb);

  /* ---------- Tutorial page ---------- */
  const li = a => '<ol>' + a.map(x => '<li>' + x + '</li>').join('') + '</ol>';
  const ul = a => '<ul>' + a.map(x => '<li>' + x + '</li>').join('') + '</ul>';
  const lab = (k, name, open, outs, tips) => '<details class="acc"' + (open ? ' open' : '') + '><summary>' + name + '</summary><div class="accb">' +
    (STEPS[k] ? '<h4>Steps</h4>' + li(STEPS[k]) : '') + (outs ? '<h4>What you get</h4>' + ul(outs) : '') + (tips ? '<h4>Tips</h4>' + ul(tips) : '') +
    (V[k] ? '<button type="button" class="btn g" data-go="' + k + '">Open ' + name + '</button>' : '') + '</div></details>';

  V.help = {
    t: 'Tutorial',
    h: () => `<section class="hero"><div><h2><span class="bl">How to use</span> MECHAKX</h2>
<p>MECHAKX is a virtual Mechanical Engineering laboratory. Run fuel and grease tests, change the conditions, save the results and print a lab report. Take the 2-minute interactive tour, or read the guide for each laboratory below.</p>
<div><button type="button" class="btn" id="tt-go">Start interactive tour</button><button type="button" class="btn g" data-go="fuel">Try the Fuel Lab</button></div></div></section>
<div class="grid">
<div class="card"><h3>Quick start</h3>${li(['Open a laboratory from the top bar: <b>Liquid Fuel Lab</b>, <b>Grease Drop Point</b> or <b>Grease Hardness</b>.', 'Adjust the inputs. Every value can be edited.', 'Read the results, instruments and graph.', 'Press <b>Save</b> to keep the experiment on this device.', 'Open <b>Experiment History</b> and press <b>Report PDF</b> to print or save your lab report.'])}</div>
<div class="card"><h3>Good to know</h3>${ul(['<b>Simulation only.</b> Results come from illustrative models with editable reference values. They are not measured data or certified ASTM tests.', '<b>Works offline.</b> After the first load the app runs without internet. In your browser, choose Install app or Add to Home screen.', '<b>Your data stays on this device.</b> Clearing browser data deletes it, so use Backup (JSON) now and then.', '<b>Reports.</b> Allow pop-ups for this site so the report window can open.'])}</div></div>
<h3 class="hh">Laboratory guides</h3>
${lab('fuel', 'Liquid Fuel Laboratory', 1, ['Density ρ = m / V in kg/m³', 'Specific gravity SG = ρ(sample) / ρ(water at the reference temperature)', 'Dynamic viscosity μ and kinematic viscosity ν = μ / ρ', 'Density and viscosity versus temperature charts'], ['Choosing a different fuel loads typical mass and viscosity values. You can overwrite them.', 'Viscosity units matter: cSt equals mm²/s (kinematic), while cP equals mPa·s (dynamic).', 'If an error message appears under the buttons, mass, volume and viscosity must all be greater than 0.'])}
${lab('drop', 'Grease Drop Point', 0, ['The temperature of the first drop, shown on the thermometer and marked on the graph', 'A temperature versus time curve'], ['The dropping point is not the maximum operating temperature of the grease.', 'If no drop appears, raise the maximum temperature or lower the model drop point.', 'Stop pauses the test and Reset clears the apparatus.'])}
${lab('hard', 'Grease Hardness', 0, ['Penetration of each trial and the average, in units of 0.1 mm', 'The NLGI grade, highlighted in the reference table', 'A penetration versus time graph of the last trial'], ['Worked grease (60 strokes) is the standard condition. Unworked grease reads slightly softer.', 'Higher penetration means softer grease and a lower NLGI number is softer.', 'Use 3 trials to see the natural small variation between trials.'])}
${lab('graph', 'Graph Analysis', 0, ['Overlay several saved experiments of the same type', 'Download the chart as PNG or the data as CSV'], ['Tick or untick experiments to compare. A graph type needs at least one saved experiment of that kind.'])}
${lab('hist', 'Experiment History and Reports', 0, ['Report PDF: objective, theory, apparatus, procedure, calculations, results, graphs, discussion, conclusion', 'Export CSV, Backup (JSON), Import backup and Delete'], ['In the report window press Print / Save as PDF. Click inside Discussion and Conclusion to type.', 'Enter your name and course in Settings so reports are pre-filled.', 'Importing a backup only adds experiments that are not already saved.'])}
${lab('form', 'Formula Library and Unit Converter', 0, ['Searchable formulas with variables, SI units and examples', 'Quick converters for density, temperature, viscosity, mass, volume and length'], null)}
${lab('quiz', 'Quiz, XP and badges', 0, ['Shuffled questions on fuel properties, grease testing, units and lab practice', 'XP, levels and 14 badges, shown on the Dashboard'], ['Press 1 to 4 to answer faster.', 'You earn XP for saving experiments, your first report, comparing graphs and correct quiz answers.', 'Progress is stored on this device only.'])}
${lab('set', 'Settings', 0, ['Theme, style preset (Space, Blueprint, Cyberpunk, Industrial), color per laboratory, accent color, content size, panel opacity and reduced animations', 'A background picture saved on this device', 'Student guided mode and your student profile', 'Backup, import, delete data and Update app'], ['Update app clears the offline cache and reloads. Do it with internet access when a new version is released.'])}
<h3 class="hh">Quick glossary</h3>
<div class="card"><table><tr><th>Term</th><th>Meaning</th></tr>
<tr><td>Density ρ</td><td>Mass per unit volume (kg/m³).</td></tr>
<tr><td>Specific gravity</td><td>Density relative to water, with no unit.</td></tr>
<tr><td>Dynamic viscosity μ</td><td>Resistance to flow (Pa·s). 1 cP = 1 mPa·s.</td></tr>
<tr><td>Kinematic viscosity ν</td><td>μ divided by ρ (mm²/s). 1 mm²/s = 1 cSt.</td></tr>
<tr><td>Dropping point</td><td>Temperature at which the first drop falls from heated grease.</td></tr>
<tr><td>Penetration</td><td>Depth the standard cone sinks into grease, in 0.1 mm.</td></tr>
<tr><td>NLGI grade</td><td>Grease consistency class from 000 (very soft) to 6 (very hard).</td></tr></table></div>
<div class="card" style="margin-top:16px"><h3>Need help starting over?</h3><p>Replay the tour any time with the <b>?</b> button or from here.</p><button type="button" class="btn o" id="tt-go2">Replay tour</button></div>`,
    i: () => {
      $$('[data-go]').forEach(b => b.onclick = () => go(b.dataset.go));
      ['#tt-go', '#tt-go2'].forEach(s => { const b = $(s); if (b) b.onclick = () => start('help') });
    }
  };

  /* ---------- First launch ---------- */
  if (!seen() && !H.get().length) {
    const w = setInterval(() => { if (!document.body.classList.contains('boot')) { clearInterval(w); setTimeout(() => start(), 700) } }, 200);
    setTimeout(() => clearInterval(w), 20000);
  }
})();
