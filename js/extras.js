/* MECHAKX extras
   - Semantic result colors (green / amber / red) in the Fuel and Hardness labs
   - XP, levels and badges (Dashboard card)
   - Lab knowledge Quiz page
   Needs app.js first. No libraries. Progress is stored on this device only (mlp_x). */
(() => {
  'use strict';
  const XK = 'mlp_x';

  /* ---------- Semantic result colors ---------- */
  const mark = (el, st) => {
    if (!el) return; const p = el.parentElement;
    p.classList.remove('s-ok', 's-warn', 's-bad'); p.removeAttribute('title');
    if (st) { p.classList.add('s-' + st[0]); p.title = st[1] }
  };
  const lv3 = (d, a, b) => d <= a ? 'ok' : d <= b ? 'warn' : 'bad';

  function fuel(R, name) {
    const ids = ['o1', 'o4', 'o6'];
    if (!R || !R.rho || !FUELS[name] || name === 'Custom') {
      ids.forEach(i => mark($('#' + i))); const l = $('#sem'); if (l) l.remove(); return;
    }
    const [pr, vr] = FUELS[name], sd = lv3(Math.abs(R.rho - pr) / pr, .03, .08), sv = lv3(Math.abs(R.nu - vr) / vr, .3, .7);
    const tx = { ok: 'close to', warn: 'somewhat different from', bad: 'far from' };
    mark($('#o1'), [sd, 'Density is ' + tx[sd] + ' the typical ' + name + ' value (' + pr + ' kg/m³)']);
    mark($('#o4'), [sd, 'Specific gravity follows density: ' + tx[sd] + ' the typical ' + name + ' value']);
    mark($('#o6'), [sv, 'Viscosity is ' + tx[sv] + ' the typical ' + name + ' value (' + vr + ' mm²/s)']);
    if (!$('#sem')) {
      const o = $('.out');
      if (o) o.insertAdjacentHTML('afterend', '<p class="legend" id="sem"><i class="s-ok"></i>close to typical<i class="s-warn"></i>somewhat different<i class="s-bad"></i>far from typical for the selected fuel. These are reference values for learning, not a pass or fail test.</p>');
    }
  }

  function hard(ps, av, gr) {
    if (!ps) { ['av', 'ng'].forEach(i => mark($('#' + i))); return }
    const g = /^NLGI /.test(gr) ? 'ok' : /^Between/.test(gr) ? 'warn' : 'bad';
    mark($('#ng'), [g, g === 'ok' ? 'Inside a standard NLGI range' : g === 'warn' ? 'In the gap between two NLGI ranges' : 'Outside the NLGI 000 to 6 table']);
    if (ps.length > 1) {
      const sp = (Math.max(...ps) - Math.min(...ps)) / av;
      mark($('#av'), [lv3(sp, .03, .06), 'Spread between trials: ' + (sp * 100).toFixed(1) + '% of the average']);
    }
  }

  /* ---------- XP, levels, badges ---------- */
  const X = {
    get() {
      const d = jp(XK, {});
      return { xp: +d.xp || 0, b: d.b && typeof d.b === 'object' ? d.b : {}, n: { fuel: 0, drop: 0, hard: 0, ...(d.n || {}) }, q: { played: 0, best: 0, perfect: 0, ...(d.q || {}) }, ev: d.ev || {} };
    },
    put(x) { try { localStorage.setItem(XK, JSON.stringify(x)) } catch (e) {} }
  };
  const LN = ['Lab Rookie', 'Technician', 'Analyst', 'Engineer', 'Senior Engineer', 'Lab Master'];
  const lv = xp => Math.floor(Math.sqrt(xp / 40)) + 1, lname = l => LN[Math.min(l - 1, LN.length - 1)];
  const STAR = '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>';
  const TARGET = '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>';
  const BOLT = '<path d="M13 3L5 14h6l-1 7 8-11h-6z"/>';
  const BD = [
    ['fuel1', 'Fuel Starter', 'Save your first fuel experiment', IC.fuel],
    ['drop1', 'First Drop!', 'Save your first drop point test', IC.drop],
    ['hard1', 'Cone Commander', 'Save your first hardness test', IC.hard],
    ['all3', 'Triple Threat', 'Save all three kinds of test', STAR],
    ['precise', 'Precision Pro', 'Save a hardness test with 3+ trials within 2% of each other', TARGET],
    ['nlgi2', 'NLGI 2 Standard', 'Save a hardness test that lands on NLGI 2', IC.hard],
    ['hot', 'Hot Stuff', 'Save a drop point of 250 °C or higher', IC.drop],
    ['ten', 'Lab Regular', 'Keep 10 saved experiments', IC.hist],
    ['reporter', 'Report Writer', 'Open your first lab report', IC.form],
    ['compare', 'Side by Side', 'Compare saved experiments in Graph Analysis', IC.graph],
    ['tour', 'Guided', 'Finish the tutorial tour', IC.help],
    ['quiz1', 'Quiz Taker', 'Finish a quiz', IC.quiz],
    ['ace', 'Quiz Ace', 'Score 100% on a quiz of 5+ questions', STAR],
    ['fire', 'On Fire', 'Answer 5 quiz questions correctly in a row', BOLT]
  ];
  const bdInfo = id => BD.find(b => b[0] === id);
  const ico = p => '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + '</svg>';

  let pops = [], busy = 0;
  function popNext() {
    if (busy || !pops.length) return; busy = 1;
    const p = pops.shift(); let e = $('#bdp');
    if (!e) { e = document.createElement('div'); e.id = 'bdp'; e.setAttribute('role', 'status'); e.setAttribute('aria-live', 'polite'); document.body.appendChild(e) }
    e.innerHTML = '<span class="bpi">' + ico(p.ic) + '</span><div><small>' + p.k + '</small><b>' + p.t + '</b><em>' + p.d + '</em></div>';
    requestAnimationFrame(() => e.classList.add('on'));
    setTimeout(() => { e.classList.remove('on'); setTimeout(() => { busy = 0; popNext() }, 450) }, 3400);
  }

  function commit(x, gain, ids) {
    const before = lv(x.xp), fresh = [];
    ids.forEach(id => { if (!x.b[id]) { x.b[id] = Date.now(); fresh.push(id) } });
    x.xp += gain; const after = lv(x.xp); X.put(x);
    fresh.forEach(id => { const b = bdInfo(id); pops.push({ k: 'Badge unlocked', t: b[1], d: b[2], ic: b[3] }) });
    if (after > before) pops.push({ k: 'Level up', t: 'Level ' + after + ': ' + lname(after), d: x.xp + ' XP in total', ic: STAR });
    popNext();
    if ($('#view .xp')) { const c = $('#view .xp'); c.outerHTML = card().trim(); const d = $$('[data-go]'); d.forEach(b => b.onclick = () => go(b.dataset.go)) }
  }

  function saved(r) {
    const x = X.get(), t = r.type; x.n[t] = (x.n[t] || 0) + 1;
    const gain = x.n[t] <= 5 ? 20 : 5, ids = [];
    ({ fuel: 'fuel1', drop: 'drop1', hard: 'hard1' })[t] && ids.push(({ fuel: 'fuel1', drop: 'drop1', hard: 'hard1' })[t]);
    if (x.n.fuel && x.n.drop && x.n.hard) ids.push('all3');
    if (H.get().length >= 10) ids.push('ten');
    const d = r.data || {};
    if (t === 'drop' && d.drop && d.drop.T >= 250) ids.push('hot');
    if (t === 'hard' && Array.isArray(d.ps)) {
      if (d.ps.length >= 3 && (Math.max(...d.ps) - Math.min(...d.ps)) / d.av <= .02) ids.push('precise');
      if (d.gr === 'NLGI 2') ids.push('nlgi2');
    }
    toast('Experiment saved · +' + gain + ' XP');
    commit(x, gain, ids);
  }

  function event(name) {
    const x = X.get(); if (x.ev[name]) return;
    const m = { report: ['reporter', 30], compare: ['compare', 15], tour: ['tour', 25] }[name]; if (!m) return;
    x.ev[name] = 1; commit(x, m[1], [m[0]]);
  }

  function card() {
    const x = X.get(), l = lv(x.xp), lo = 40 * (l - 1) * (l - 1), hi = 40 * l * l, pc = Math.round((x.xp - lo) / (hi - lo) * 100), got = Object.keys(x.b).filter(k => bdInfo(k)).length;
    return `<div class="card xp" style="margin-top:16px"><h3>Lab level and badges</h3>
<div class="xph"><div class="xpl" aria-label="Level ${l}">LV ${l}</div><div class="xpi"><b>${lname(l)}</b><small>${x.xp} XP · ${hi - x.xp} XP to level ${l + 1}</small></div><button type="button" class="btn" data-go="quiz">Take a quiz</button></div>
<div class="xpb" role="progressbar" aria-valuenow="${pc}" aria-valuemin="0" aria-valuemax="100"><i style="width:${pc}%"></i></div>
<div class="bdg">${BD.map(([id, n, d, ic]) => `<div class="bd ${x.b[id] ? 'on' : 'off'}" title="${n}: ${d}">${ico(ic)}<small>${n}</small><em>${x.b[id] ? 'Unlocked' : d}</em></div>`).join('')}</div>
<p class="note">${got} of ${BD.length} badges unlocked. You earn XP by saving experiments (20 XP each for the first five of every kind), opening your first report, comparing graphs and answering quiz questions. Progress is stored on this device only.</p></div>`;
  }

  { const oh = V.dash.h; V.dash.h = () => { const h = oh(), m = '<div class="card" style="margin-top:16px"><h3>Recent experiments', k = h.indexOf(m); return k < 0 ? h + card() : h.slice(0, k) + card() + h.slice(k) } }

  /* ---------- Quiz ---------- */
  const CAT = { f: 'Fuel properties', g: 'Grease testing', u: 'Units and conversions', l: 'Lab practice' };
  const QB = [
    ['f', 'Which formula gives the density of a liquid sample?', ['ρ = m / V', 'ρ = V / m', 'ρ = m × V', 'ρ = m / V²'], 0, 'Density is mass per unit volume, ρ = m / V.'],
    ['f', 'A fuel has a density of 800 kg/m³ and water at the same temperature is 1000 kg/m³. What is its specific gravity?', ['0.20', '0.80', '1.25', '800'], 1, 'SG = 800 / 1000 = 0.80.'],
    ['f', 'What are the units of specific gravity?', ['kg/m³', 'g/mL', 'No units (dimensionless)', 'Pa·s'], 2, 'It is a ratio of two densities, so the units cancel.'],
    ['f', 'Which relation links kinematic and dynamic viscosity?', ['ν = μ × ρ', 'ν = μ / ρ', 'ν = ρ / μ', 'ν = μ + ρ'], 1, 'Kinematic viscosity is dynamic viscosity divided by density.'],
    ['f', '1 cSt (centistokes) is equal to:', ['1 mm²/s', '1 m²/s', '1 Pa·s', '1 mPa·s'], 0, '1 cSt = 1 mm²/s. It is a kinematic unit.'],
    ['f', '1 cP (centipoise) is equal to:', ['1 Pa·s', '1 mPa·s', '1 mm²/s', '10 Pa·s'], 1, '1 cP = 1 mPa·s = 0.001 Pa·s. It is a dynamic unit.'],
    ['f', 'When a liquid fuel is heated, its viscosity usually:', ['Increases', 'Decreases', 'Stays the same', 'Becomes zero'], 1, 'Liquids flow more easily when warm, so viscosity drops.'],
    ['f', 'When a liquid fuel is heated, its density usually:', ['Decreases slightly', 'Increases a lot', 'Stays exactly the same', 'Doubles'], 0, 'Thermal expansion makes the same mass occupy more volume.'],
    ['f', 'In the app, which reference fuel is thicker (higher viscosity)?', ['Gasoline', 'Diesel', 'They are identical', 'Neither has viscosity'], 1, 'Diesel is about 3 mm²/s and gasoline about 0.6 mm²/s in the reference values.'],
    ['f', 'A 50 mL sample has a mass of 41.6 g. What is its density?', ['832 kg/m³', '416 kg/m³', '0.832 kg/m³', '83.2 kg/m³'], 0, '41.6 g / 50 mL = 0.832 g/mL = 832 kg/m³.'],
    ['f', 'What is the SI unit of dynamic viscosity?', ['Pa·s', 'm²/s', 'N/m', 'kg/m³'], 0, 'Dynamic viscosity is measured in pascal-seconds.'],
    ['f', 'Why do we note the water temperature when finding specific gravity?', ['Water density changes with temperature', 'Water always has the same density', 'The balance must be warmed up', 'It makes the sample heavier'], 0, 'Specific gravity compares the sample with water at a stated temperature.'],
    ['f', 'Which ASTM method is used for kinematic viscosity of liquids?', ['D445', 'D217', 'D566', 'D1298'], 0, 'D445 is kinematic viscosity. D217 is grease penetration, D566 is dropping point and D1298 is density by hydrometer.'],
    ['f', 'Which instrument measures liquid density by flotation?', ['Hydrometer', 'Thermocouple', 'Penetrometer', 'Micrometer'], 0, 'A hydrometer floats at a depth that depends on the liquid density.'],
    ['g', 'What does the dropping point of a grease measure?', ['Temperature where the first drop falls from heated grease', 'Temperature where grease freezes', 'Maximum safe working temperature', 'Temperature where grease ignites'], 0, 'It is the temperature of the first drop. It is not the maximum operating temperature of the grease.'],
    ['g', 'Cone penetration of grease is reported in units of:', ['0.1 mm', '1 cm', '1 mm²/s', '°C'], 0, 'Penetration is measured in tenths of a millimetre (ASTM D217).'],
    ['g', 'A higher penetration number means the grease is:', ['Harder', 'Softer', 'Hotter', 'Denser'], 1, 'The cone sinks deeper into a softer grease.'],
    ['g', 'A worked penetration of 280 (0.1 mm) corresponds to which NLGI grade?', ['NLGI 1', 'NLGI 2', 'NLGI 3', 'NLGI 4'], 1, 'NLGI 2 covers 265 to 295.'],
    ['g', 'Which NLGI grade is the most common general-purpose grease?', ['NLGI 000', 'NLGI 2', 'NLGI 6', 'NLGI 00'], 1, 'NLGI 2 is widely used for bearings and chassis points.'],
    ['g', 'Which grease is softer?', ['NLGI 1', 'NLGI 3', 'They are the same', 'It cannot be compared'], 0, 'Lower NLGI numbers mean softer grease (higher penetration).'],
    ['g', 'At what temperature is grease penetration normally measured?', ['25 °C', '0 °C', '100 °C', '40 °C'], 0, 'The standard test temperature is 25 °C.'],
    ['g', 'Which ASTM method covers cone penetration of lubricating grease?', ['D217', 'D445', 'D1298', 'D93'], 0, 'D217. D445 is viscosity, D1298 is density and D93 is flash point.'],
    ['g', 'What are the main parts of a lubricating grease?', ['Base oil, thickener and additives', 'Water, salt and sand', 'Gasoline and wax', 'Only metal powder'], 0, 'The thickener holds the oil in a semi-solid structure.'],
    ['g', 'Which is a common grease thickener?', ['Lithium soap', 'Table salt', 'Gasoline', 'Water'], 0, 'Lithium soap greases are among the most widely used.'],
    ['g', 'What does "worked" grease mean in a penetration test?', ['The sample was worked (60 strokes) before testing', 'The sample was heated to 100 °C', 'The sample was frozen first', 'The sample was mixed with water'], 0, 'Working the grease first gives a more repeatable reading.'],
    ['u', 'Convert 25 °C to °F.', ['77 °F', '45 °F', '57 °F', '98 °F'], 0, '25 × 9/5 + 32 = 77.'],
    ['u', 'Convert 100 °C to °F.', ['180 °F', '212 °F', '100 °F', '373 °F'], 1, '100 × 9/5 + 32 = 212.'],
    ['u', '1 g/mL equals how many kg/m³?', ['1', '10', '100', '1000'], 3, 'Multiply g/mL by 1000 to get kg/m³.'],
    ['u', '0.85 g/cm³ equals:', ['85 kg/m³', '850 kg/m³', '8.5 kg/m³', '8500 kg/m³'], 1, '0.85 × 1000 = 850 kg/m³.'],
    ['u', '50 cP equals how many Pa·s?', ['0.05', '5', '50', '0.5'], 0, '1 cP = 0.001 Pa·s, so 50 cP = 0.05 Pa·s.'],
    ['u', '25.4 mm equals:', ['1 inch', '1 cm', '10 inches', '2.54 inches'], 0, '1 inch is exactly 25.4 mm.'],
    ['u', '2500 mL equals how many litres?', ['0.25 L', '2.5 L', '25 L', '250 L'], 1, '1000 mL = 1 L.'],
    ['l', 'Why repeat a test several times and average the results?', ['To reduce the effect of random variation', 'To use up more grease', 'Because one trial is not allowed', 'To make the graph longer'], 0, 'Averaging smooths out small random differences between trials.'],
    ['l', 'MECHAKX results are:', ['Certified ASTM test results', 'Simulated with illustrative models', 'Measured from real samples', 'Guaranteed for design use'], 1, 'The app is a learning simulator, not a certified ASTM test.'],
    ['l', 'Which practice improves measurement precision in a real lab?', ['Using calibrated instruments at a controlled temperature', 'Guessing the readings', 'Skipping the thermometer', 'Testing only once'], 0, 'Calibration and temperature control reduce systematic and random error.'],
    ['l', 'Before weighing a sample on a balance you should:', ['Tare the container', 'Heat the balance', 'Add water', 'Press the sample down'], 0, 'Taring removes the container mass from the reading.']
  ];
  const sh = a => a.map(x => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map(x => x[1]);

  V.quiz = {
    t: 'Quiz',
    h: () => '<div id="qz"></div>',
    i: () => {
      const root = $('#qz');
      const home = () => {
        const x = X.get();
        root.innerHTML = `<div class="grid"><div class="card"><h3>Lab knowledge quiz</h3><p>Test what you learned in the laboratories. Questions are shuffled every time.</p>
<label for="qc">Topic</label><select id="qc"><option value="*">All topics (${QB.length} questions)</option>${Object.entries(CAT).map(([k, v]) => `<option value="${k}">${v} (${QB.filter(q => q[0] === k).length})</option>`).join('')}</select>
<label for="qn">Number of questions</label><select id="qn"><option>5</option><option selected>10</option></select>
<button type="button" class="btn" id="qs">Start quiz</button></div>
<div class="card"><h3>Your quiz stats</h3>${out([['Quizzes played', x.q.played], ['Best score', x.q.best ? x.q.best + '%' : '—'], ['Perfect runs', x.q.perfect], ['Total XP', x.xp]])}
<p class="note">+10 XP for each correct answer and +20 XP bonus for a perfect score. Press 1 to 4 on your keyboard to answer.</p></div></div>`;
        $('#qs').onclick = () => play($('#qc').value, +$('#qn').value);
      };
      const play = (cat, n) => {
        const pool = QB.filter(q => cat === '*' || q[0] === cat);
        const qs = sh(pool).slice(0, Math.min(n, pool.length)).map(q => { const o = sh(q[2].map((t, k) => [t, k === q[3]])); return { q: q[1], o, a: o.findIndex(z => z[1]), e: q[4] } });
        let i = 0, ok = 0, st = 0, best = 0; const miss = [];
        const ask = () => {
          const q = qs[i];
          root.innerHTML = `<div class="card qcard"><div class="qtop"><span>Question ${i + 1} of ${qs.length}</span><span>Streak <b>${st}</b></span></div><div class="qbar"><i style="width:${i / qs.length * 100}%"></i></div>
<h3 class="qq">${q.q}</h3><div class="qopts">${q.o.map((o, k) => `<button type="button" class="qo" data-k="${k}"><kbd>${k + 1}</kbd><span>${o[0]}</span></button>`).join('')}</div><div id="qf" aria-live="polite"></div></div>`;
          $$('.qo').forEach(b => b.onclick = () => pick(+b.dataset.k));
        };
        const pick = k => {
          const q = qs[i], good = k === q.a;
          $$('.qo').forEach((b, j) => { b.disabled = true; if (j === q.a) b.classList.add('right'); else if (j === k) b.classList.add('wrong') });
          if (good) { ok++; st++; best = Math.max(best, st) } else { st = 0; miss.push(q) }
          $('#qf').innerHTML = `<p class="qe ${good ? 'ok' : 'bad'}"><b>${good ? 'Correct!' : 'Not quite.'}</b> ${q.e}</p><button type="button" class="btn" id="qx">${i === qs.length - 1 ? 'See results' : 'Next question'}</button>`;
          $('#qx').onclick = () => { i++; i < qs.length ? ask() : done() }; $('#qx').focus();
        };
        const done = () => {
          const n2 = qs.length, pct = Math.round(ok / n2 * 100), x = X.get(), perfect = ok === n2 && n2 >= 5, gain = ok * 10 + (perfect ? 20 : 0), ids = ['quiz1'];
          x.q.played++; x.q.best = Math.max(x.q.best, pct); if (perfect) { x.q.perfect++; ids.push('ace') } if (best >= 5) ids.push('fire');
          commit(x, gain, ids);
          const msg = pct >= 90 ? 'Outstanding!' : pct >= 70 ? 'Great job!' : pct >= 50 ? 'Good start. Review the answers below.' : 'Keep practicing. The Tutorial and Formula Library can help.';
          root.innerHTML = `<div class="card qres"><h3>Quiz complete</h3><div class="qscore">${ok} / ${n2}</div><p><b>${msg}</b> ${pct}% correct · best streak ${best} · +${gain} XP</p>
<button type="button" class="btn" id="qa">Play again</button><button type="button" class="btn g" id="qh">Change topic</button><button type="button" class="btn g" id="qd">Dashboard</button>
${miss.length ? '<h4 class="qrh">Review</h4>' + miss.map(q => `<div class="rv"><b>${q.q}</b><span>Answer: ${q.o[q.a][0]}</span><small>${q.e}</small></div>`).join('') : ''}</div>`;
          $('#qa').onclick = () => play(cat, n); $('#qh').onclick = home; $('#qd').onclick = () => go('dash');
        };
        ask();
      };
      home();
    }
  };
  document.addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey || /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)) return;
    const k = '1234'.indexOf(e.key); if (k < 0) return;
    const b = $$('#qz .qo:not(:disabled)')[k]; if (b) b.click();
  });

  window.XT = { fuel, hard, saved, event };

  /* the first dashboard render happened before this file loaded */
  if (document.body.dataset.lab === 'dash') go('dash');
})();
