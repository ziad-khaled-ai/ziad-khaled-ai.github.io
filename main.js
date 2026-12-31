'use strict';
(() => {
  const $ = s => document.querySelector(s);
  const $$ = s => Array.from(document.querySelectorAll(s));

  // ---------- 1. Wave 3 59-Case Interactive Benchmark Matrix ----------
  const grid = $('#grid');
  const cellDetail = $('#cell-detail');
  const categories = [
    [1, 18, 'Diacritic & Tatweel Stripping', 'Identical on sqlexpr and Spark 4.2 across profiled + adversarial inputs.'],
    [19, 36, 'Hamza, Alef & Teh-Marbuta Unification', 'Identical on sqlexpr and Spark 4.2 (0 mismatches across 2,068 holdout inputs).'],
    [37, 48, 'Digit Normalization & Whitespace Hygiene', 'Identical on sqlexpr and Spark 4.2 under strict AST allowlist.'],
    [49, 58, 'Chained Multi-Stage Arabic Pipelines', 'Identical on sqlexpr and Spark 4.2; Catalyst eliminates Python-JVM overhead.'],
  ];

  function describeCase(n) {
    if (n === 59) {
      return {
        head: 'Case #59 · udf_091_boundary_fstring',
        body: 'Divergence caught — Python coerces None to "[None]"; Spark SQL propagates NULL.'
      };
    }
    const found = categories.find(([a, b]) => n >= a && n <= b) || categories[0];
    return {
      head: `Case #${String(n).padStart(2, '0')} · ${found[2]}`,
      body: `Verified match — ${found[3]}`
    };
  }

  function renderCellDetail(n) {
    if (!cellDetail) return;
    const info = describeCase(n);
    cellDetail.textContent = '';
    const strong = document.createElement('strong');
    strong.textContent = info.head;
    const span = document.createElement('span');
    span.textContent = info.body;
    cellDetail.append(strong, span);
  }

  if (grid) {
    const cells = [];
    for (let i = 1; i <= 59; i++) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = i === 59 ? 'matrix-cell diverge' : 'matrix-cell';
      btn.setAttribute('aria-label', i === 59 ? 'Case 59: divergence' : `Case ${i}: match`);
      btn.setAttribute('aria-pressed', i === 59 ? 'true' : 'false');
      btn.onclick = () => {
        cells.forEach(c => c.setAttribute('aria-pressed', 'false'));
        btn.setAttribute('aria-pressed', 'true');
        renderCellDetail(i);
      };
      cells.push(btn);
      grid.append(btn);
    }
  }

  // ---------- 2. Workbench Tabs ----------
  const tabBtns = $$('[role="tab"][data-tab]');
  const tabPanels = $$('[role="tabpanel"]');

  function selectTab(name) {
    tabBtns.forEach(btn => {
      const on = btn.dataset.tab === name;
      btn.setAttribute('aria-selected', String(on));
    });
    tabPanels.forEach(panel => {
      panel.hidden = panel.id !== `panel-${name}`;
    });
  }

  tabBtns.forEach(btn => {
    btn.onclick = () => selectTab(btn.dataset.tab);
  });

  // ---------- 3. Tab 1: SparkWeave Arabic 3VL Compiler Lab ----------
  const presets = {
    missing: null,
    arabic: 'مَرْحَبًا بِكُمْ ١٢٣',
    hamza: 'إدارة مدرسة آمنة',
    empty: ''
  };
  const eastern = '٠١٢٣٤٥٦٧٨٩';

  function cleanArabic(s) {
    return s
      .replace(/[\u064B-\u065F\u0640]/g, '')
      .replace(/[أإآ]/g, 'ا')
      .replace(/ة/g, 'ه')
      .replace(/ى/g, 'ي')
      .replace(/[٠-٩]/g, ch => String(eastern.indexOf(ch)));
  }

  function evalSpark(x) {
    const pyNorm = x === null ? 'None' : cleanArabic(x);
    const python = JSON.stringify('[' + pyNorm + ']');
    const sql = x === null ? 'NULL' : JSON.stringify('[' + cleanArabic(x) + ']');
    return { python, sql, match: python === sql };
  }

  function updateSparkUI(x) {
    const out = evalSpark(x);
    const pyEl = $('#py'), sqlEl = $('#sql'), resEl = $('#result'), badgeEl = $('#spark-badge');
    if (pyEl) pyEl.textContent = out.python;
    if (sqlEl) sqlEl.textContent = out.sql;
    if (resEl) {
      resEl.textContent = out.match
        ? 'Equivalent — Both Python and Spark SQL normalized the input identically.'
        : 'Counterexample found — Python serialized missing input as "[None]", while Spark SQL propagated NULL.';
    }
    if (badgeEl) {
      badgeEl.textContent = out.match ? 'Equivalent' : '3VL Divergence';
      badgeEl.className = out.match ? 'verdict-pill pass' : 'verdict-pill warn';
    }
  }

  const sparkBtns = $$('[data-value]');
  const sparkCustom = $('#spark-custom');
  sparkBtns.forEach(btn => {
    btn.onclick = () => {
      sparkBtns.forEach(b => b.setAttribute('aria-pressed', 'false'));
      btn.setAttribute('aria-pressed', 'true');
      if (sparkCustom) sparkCustom.value = '';
      updateSparkUI(presets[btn.dataset.value]);
    };
  });
  if (sparkCustom) {
    sparkCustom.oninput = () => {
      sparkBtns.forEach(b => b.setAttribute('aria-pressed', 'false'));
      updateSparkUI(sparkCustom.value);
    };
  }

  // ---------- 4. Tab 2: Dual-Role TreeSHAP Explorer ----------
  const shapData = {
    fraud: {
      note: 'ULB Credit Card Fraud (577.9:1 imbalance) — Global |SHAP| guides feature pruning; signed error SHAP targets missed fraud boundary cases.',
      features: [
        { name: 'V14_anom', global: 0.94, local: -0.78 },
        { name: 'V17_drift', global: 0.86, local: +0.69 },
        { name: 'V12_vel', global: 0.72, local: -0.54 },
        { name: 'Amount_z', global: 0.58, local: +0.47 },
        { name: 'V10_dev', global: 0.36, local: -0.22 },
        { name: 'Time_mod', global: 0.14, local: +0.08 }
      ]
    },
    network: {
      note: 'NSL-KDD Intrusion Detection (647.5:1 imbalance) — Rare R2L/U2R misclassifications receive minority-priority local SHAP weighting.',
      features: [
        { name: 'src_bytes', global: 0.92, local: +0.81 },
        { name: 'dst_host_srv', global: 0.83, local: -0.66 },
        { name: 'serror_rate', global: 0.71, local: +0.58 },
        { name: 'same_srv_rate', global: 0.52, local: -0.41 },
        { name: 'logged_in', global: 0.31, local: +0.19 },
        { name: 'hot_count', global: 0.12, local: -0.07 }
      ]
    },
    healthcare: {
      note: 'UCI Diabetes 130-US (3-class, 4.8:1 imbalance) — Local SHAP extracts signed attributions for each misclassified sample’s true class.',
      features: [
        { name: 'inpatient_cnt', global: 0.90, local: +0.74 },
        { name: 'discharge_id', global: 0.79, local: -0.62 },
        { name: 'num_meds', global: 0.65, local: +0.48 },
        { name: 'time_in_hosp', global: 0.49, local: -0.35 },
        { name: 'a1c_result', global: 0.28, local: +0.21 },
        { name: 'payer_code', global: 0.11, local: -0.05 }
      ]
    }
  };

  let activeDs = 'fraud';
  const maskSlider = $('#mask-k');
  const maskVal = $('#mask-k-val');

  function renderShap() {
    const gBox = $('#shap-global'), lBox = $('#shap-local'), sum = $('#shap-summary');
    if (!gBox || !lBox) return;
    const k = maskSlider ? Number(maskSlider.value) : 4;
    if (maskVal) maskVal.textContent = `${k} / 6 features kept`;
    const entry = shapData[activeDs];
    gBox.textContent = '';
    lBox.textContent = '';

    entry.features.forEach((f, idx) => {
      const kept = idx < k;
      // Global bar
      const gRow = document.createElement('div');
      gRow.className = kept ? 'bar-row' : 'bar-row pruned';
      const gName = document.createElement('span');
      gName.className = 'bar-name';
      gName.textContent = f.name;
      const gTrack = document.createElement('div');
      gTrack.className = 'bar-track';
      const gFill = document.createElement('div');
      gFill.className = 'bar-fill';
      gFill.style.width = `${kept ? Math.round(f.global * 100) : 0}%`;
      gTrack.append(gFill);
      const gNum = document.createElement('span');
      gNum.className = 'bar-val';
      gNum.textContent = kept ? f.global.toFixed(2) : '0.00';
      gRow.append(gName, gTrack, gNum);
      gBox.append(gRow);

      // Local signed bar
      const lRow = document.createElement('div');
      lRow.className = kept ? 'bar-row' : 'bar-row pruned';
      const lName = document.createElement('span');
      lName.className = 'bar-name';
      lName.textContent = f.name;
      const lTrack = document.createElement('div');
      lTrack.className = 'bar-track';
      const lFill = document.createElement('div');
      lFill.className = f.local >= 0 ? 'bar-fill pos' : 'bar-fill neg';
      lFill.style.width = `${kept ? Math.round(Math.abs(f.local) * 100) : 0}%`;
      lTrack.append(lFill);
      const lNum = document.createElement('span');
      lNum.className = 'bar-val';
      lNum.textContent = kept ? (f.local >= 0 ? '+' : '') + f.local.toFixed(2) : '0.00';
      lRow.append(lName, lTrack, lNum);
      lBox.append(lRow);
    });

    if (sum) sum.textContent = `${entry.note} (${6 - k} pruned features zero-filled by alignment.py).`;
  }

  const dsBtns = $$('[data-ds]');
  dsBtns.forEach(btn => {
    btn.onclick = () => {
      dsBtns.forEach(b => b.setAttribute('aria-pressed', 'false'));
      btn.setAttribute('aria-pressed', 'true');
      activeDs = btn.dataset.ds;
      renderShap();
    };
  });
  if (maskSlider) maskSlider.oninput = renderShap;
  renderShap();

  // ---------- 5. Tab 3: MIZAN 0.24 Anti-Hallucination Gate ----------
  const mizanSlider = $('#mizan-score');
  const mizanScoreVal = $('#mizan-score-val');
  const mizanChunks = $('#mizan-chunks');
  const mizanGateLabel = $('#mizan-gate-label');
  const mizanOutTitle = $('#mizan-out-title');
  const mizanOutDesc = $('#mizan-out-desc');
  const mizanVerdict = $('#mizan-verdict');
  const mizanBadge = $('#mizan-badge');
  const mizanStages = $$('#mizan-stages li');
  let mizanComplex = false;

  function renderMizan(score) {
    const pass = score >= 0.24;
    const sStr = score.toFixed(2);
    if (mizanScoreVal) mizanScoreVal.textContent = sStr;
    if (mizanChunks) mizanChunks.textContent = mizanComplex ? 'Complex · 10 chunks' : 'Direct · 4 chunks';
    if (mizanGateLabel) mizanGateLabel.textContent = pass ? `Pass (${sStr} ≥ 0.24)` : `Blocked (${sStr} < 0.24)`;
    if (mizanOutTitle) mizanOutTitle.textContent = pass ? '6. SILMA-9B (4-bit)' : '6. Controlled Refusal';
    if (mizanOutDesc) {
      mizanOutDesc.textContent = pass
        ? 'Grounded statute answer with article citation'
        : 'Answer withheld — insufficient statutory evidence';
    }
    if (mizanVerdict) {
      mizanVerdict.textContent = pass
        ? `Evidence cleared the 0.24 cross-encoder gate (${sStr}) — SILMA-9B generates strictly from retrieved Egyptian statute excerpts.`
        : `Top BGE-M3 reranker score (${sStr}) fell below 0.24 — MIZAN blocks generation to prevent hallucinating fake laws.`;
    }
    if (mizanBadge) {
      mizanBadge.textContent = pass ? 'Grounded Answer' : 'Safe Refusal';
      mizanBadge.className = pass ? 'verdict-pill pass' : 'verdict-pill warn';
    }
    mizanStages.forEach((li, idx) => {
      li.className = idx >= 4 ? (pass ? 'active' : 'refused') : 'active';
    });
  }

  const mizanBtns = $$('[data-score]');
  mizanBtns.forEach(btn => {
    btn.onclick = () => {
      mizanBtns.forEach(b => b.setAttribute('aria-pressed', 'false'));
      btn.setAttribute('aria-pressed', 'true');
      const sc = Number(btn.dataset.score);
      mizanComplex = btn.dataset.complex === '1';
      if (mizanSlider) mizanSlider.value = String(Math.round(sc * 100));
      renderMizan(sc);
    };
  });
  if (mizanSlider) {
    mizanSlider.oninput = () => {
      mizanBtns.forEach(b => b.setAttribute('aria-pressed', 'false'));
      renderMizan(Number(mizanSlider.value) / 100);
    };
  }
  renderMizan(0.81);

  // ---------- 6. Systems Domain Filter ----------
  const filterBtns = $$('[data-filter]');
  const cards = $$('#gallery .project-card');
  filterBtns.forEach(btn => {
    btn.onclick = () => {
      filterBtns.forEach(b => b.setAttribute('aria-pressed', 'false'));
      btn.setAttribute('aria-pressed', 'true');
      const f = btn.dataset.filter;
      cards.forEach(c => {
        const cats = (c.dataset.cats || '').split(' ');
        c.hidden = f !== 'all' && !cats.includes(f);
      });
    };
  });

  // ---------- 7. Command Palette (Ctrl+K / Cmd+K) ----------
  const palette = $('#palette');
  const cmdOpen = $('#cmd-open');
  const cmdClose = $('#cmd-close');
  const cmdInput = $('#cmd-input');
  const cmdLinks = $$('#cmd-list a');

  function openPalette() {
    if (!palette) return;
    if (cmdInput) cmdInput.value = '';
    cmdLinks.forEach(a => { a.parentElement.hidden = false; });
    if (typeof palette.showModal === 'function') palette.showModal();
    else palette.setAttribute('open', '');
    if (cmdInput && typeof cmdInput.focus === 'function') cmdInput.focus();
  }

  function closePalette() {
    if (!palette) return;
    if (typeof palette.close === 'function') palette.close();
    else palette.removeAttribute('open');
  }

  if (cmdOpen) {
    cmdOpen.hidden = false;
    cmdOpen.onclick = openPalette;
  }
  if (cmdClose) cmdClose.onclick = closePalette;
  if (palette) {
    palette.onclick = e => { if (e.target === palette) closePalette(); };
  }
  if (cmdInput) {
    cmdInput.oninput = () => {
      const q = cmdInput.value.trim().toLowerCase();
      cmdLinks.forEach(a => {
        a.parentElement.hidden = q !== '' && !a.textContent.toLowerCase().includes(q);
      });
    };
  }
  cmdLinks.forEach(a => {
    a.onclick = () => {
      if (a.dataset.openTab) selectTab(a.dataset.openTab);
      closePalette();
    };
  });
  if (typeof document.addEventListener === 'function') {
    document.addEventListener('keydown', e => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        openPalette();
      } else if (e.key === 'Escape') {
        closePalette();
      }
    });
  }

  // ---------- 8. Interactive 3D Canvas (Proof Lattice + Torus Knot) ----------
  const canvas = $('#stage');
  if (!canvas || !canvas.getContext) return;
  const ctx = canvas.getContext('2d');
  const { sin, cos, PI, hypot } = Math;

  // Precompute Torus (2,3) knot rings
  function knotCenter(t) {
    const r = 2 + 0.87 * cos(3 * t);
    return [r * cos(2 * t), r * sin(2 * t), 1.17 * sin(3 * t)];
  }
  const unit = v => { const l = hypot(...v) || 1; return v.map(x => x / l); };
  const cross = ([x, y, z], [a, b, c]) => [y * c - z * b, z * a - x * c, x * b - y * a];
  const knotRings = Array.from({ length: 160 }, (_, i) => {
    const t = 2 * PI * i / 160, p = knotCenter(t), q = knotCenter(t + 0.001);
    const tangent = unit(q.map((x, k) => x - p[k]));
    const normal = unit(cross(tangent, [0, 0, 1]));
    const binormal = cross(tangent, normal);
    return Array.from({ length: 28 }, (_, j) => {
      const a = 2 * PI * j / 28;
      return p.map((x, k) => x + 0.43 * (normal[k] * cos(a) + binormal[k] * sin(a)));
    });
  });

  // Precompute 3D Dual-Stream Proof Lattice (Python stream vs SQL stream + equivalence rungs + core)
  const latticeSteps = 34;
  const streamA = [], streamB = [];
  for (let i = 0; i < latticeSteps; i++) {
    const u = (i / (latticeSteps - 1)) * 2 - 1; // -1 .. 1
    const theta = u * 2.55 * PI;
    const radius = 1.45 * (1 - 0.55 * u * u) + 0.25;
    const y = u * 2.25;
    streamA.push([radius * cos(theta), y, radius * sin(theta)]);
    streamB.push([radius * cos(theta + PI), y, radius * sin(theta + PI)]);
  }
  const orbitShell = Array.from({ length: 12 }, (_, k) => {
    const phi = Math.acos(1 - 2 * (k + 0.5) / 12);
    const th = PI * (1 + Math.sqrt(5)) * k;
    return [2.55 * sin(phi) * cos(th), 2.55 * cos(phi), 2.55 * sin(phi) * sin(th)];
  });

  let rotY = 0.32, rotX = 0.26, velY = 0, velX = 0;
  let mode = 'lattice';
  let dragging = false, lastX = 0, lastY = 0;

  function project([x, y, z]) {
    const cy = cos(rotY), sy = sin(rotY);
    const cx = cos(rotX), sx = sin(rotX);
    const x1 = x * cy - z * sy;
    const z1 = x * sy + z * cy;
    const y2 = y * cx - z1 * sx;
    const z2 = y * sx + z1 * cx;
    const scale = 680 / (4.9 - z2 * 0.45);
    return [480 + x1 * scale, 480 + y2 * scale, z2];
  }

  function drawLattice() {
    ctx.clearRect(0, 0, 960, 960);
    // Outer subtle icosahedral wireframe halo
    const shellP = orbitShell.map(project);
    ctx.lineWidth = 1;
    for (let i = 0; i < shellP.length; i++) {
      for (let j = i + 1; j < shellP.length; j++) {
        const d = hypot(
          orbitShell[i][0] - orbitShell[j][0],
          orbitShell[i][1] - orbitShell[j][1],
          orbitShell[i][2] - orbitShell[j][2]
        );
        if (d < 2.95) {
          ctx.strokeStyle = '#244566';
          ctx.globalAlpha = 0.24;
          ctx.beginPath();
          ctx.moveTo(shellP[i][0], shellP[i][1]);
          ctx.lineTo(shellP[j][0], shellP[j][1]);
          ctx.stroke();
        }
      }
    }

    const pA = streamA.map(project);
    const pB = streamB.map(project);

    // Equivalence rungs connecting Python & SQL streams
    for (let i = 0; i < latticeSteps; i++) {
      const depth = (pA[i][2] + pB[i][2]) * 0.5;
      const isDiverge = i === latticeSteps - 4;
      ctx.strokeStyle = isDiverge ? '#ff9f68' : '#45e6d6';
      ctx.globalAlpha = isDiverge ? 0.92 : Math.max(0.16, 0.34 + depth * 0.12);
      ctx.lineWidth = isDiverge ? 3.2 : 1.5;
      ctx.beginPath();
      ctx.moveTo(pA[i][0], pA[i][1]);
      ctx.lineTo(pB[i][0], pB[i][1]);
      ctx.stroke();
    }

    // Two primary continuous streams
    const drawStream = (pts, color) => {
      ctx.strokeStyle = color;
      ctx.lineWidth = 3.2;
      ctx.globalAlpha = 0.88;
      ctx.beginPath();
      pts.forEach(([x, y], i) => { if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y); });
      ctx.stroke();
      pts.forEach(([x, y, z], i) => {
        if (i % 2 !== 0) return;
        const r = Math.max(2.6, 5.2 + z * 1.1);
        ctx.fillStyle = i === latticeSteps - 4 ? '#ff9f68' : color;
        ctx.globalAlpha = Math.max(0.35, 0.72 + z * 0.14);
        ctx.beginPath();
        ctx.arc(x, y, r, 0, 2 * PI);
        ctx.fill();
      });
    };
    drawStream(pA, '#45e6d6');
    drawStream(pB, '#86a6ff');

    // Top & bottom convergence proof nodes
    for (const pole of [[0, -2.35, 0], [0, 2.35, 0]]) {
      const [px, py] = project(pole);
      ctx.globalAlpha = 0.95;
      ctx.fillStyle = '#050d18';
      ctx.strokeStyle = '#eef5fc';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(px, py, 14, 0, 2 * PI);
      ctx.fill();
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  function drawKnot() {
    ctx.clearRect(0, 0, 960, 960);
    const lines = knotRings.map((ring, i) => {
      const points = ring.map(project);
      return { points, i, z: points[0][2] };
    });
    const order = lines.slice().sort((a, b) => a.z - b.z);
    for (const { points, i, z } of order) {
      const next = lines[(i + 1) % lines.length].points;
      ctx.strokeStyle = i % 16 === 0 ? '#e4ffff' : z > 0 ? '#45e6d6' : '#86a6ff';
      ctx.globalAlpha = Math.max(0.22, Math.min(0.95, 0.52 + 0.15 * z));
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      points.forEach(([x, y], j) => {
        if (j === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        if (j % 2 === 0) { ctx.lineTo(next[j][0], next[j][1]); ctx.moveTo(x, y); }
      });
      ctx.lineTo(points[0][0], points[0][1]);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  function render3D() {
    if (mode === 'knot') drawKnot(); else drawLattice();
  }

  // Pointer drag-to-orbit
  const stageHint = $('#stage-hint');
  if (typeof canvas.addEventListener === 'function') {
    canvas.addEventListener('pointerdown', e => {
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      velX = velY = 0;
      if (stageHint) stageHint.hidden = true;
      if (canvas.setPointerCapture) canvas.setPointerCapture(e.pointerId);
    });
    canvas.addEventListener('pointermove', e => {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      velY = dx * 0.008;
      velX = dy * 0.008;
      rotY += velY;
      rotX = Math.max(-1.25, Math.min(1.25, rotX + velX));
      render3D();
    });
    const endDrag = () => { dragging = false; };
    canvas.addEventListener('pointerup', endDrag);
    canvas.addEventListener('pointercancel', endDrag);
  }

  const modeBtns = $$('[data-mode]');
  modeBtns.forEach(btn => {
    btn.onclick = () => {
      modeBtns.forEach(b => b.setAttribute('aria-pressed', 'false'));
      btn.setAttribute('aria-pressed', 'true');
      mode = btn.dataset.mode;
      render3D();
    };
  });

  let lastTime = 0, frame = 0;
  const motion = $('#motion');
  const preference = matchMedia('(prefers-reduced-motion: reduce)');

  function tick(time) {
    const dt = lastTime ? Math.min(60, time - lastTime) : 16;
    lastTime = time;
    if (!dragging) {
      rotY += 0.00028 * dt + velY;
      rotX = Math.max(-1.25, Math.min(1.25, rotX + velX));
      velY *= 0.92;
      velX *= 0.92;
      render3D();
    }
    frame = requestAnimationFrame(tick);
  }

  function animate(active) {
    cancelAnimationFrame(frame);
    if (motion) motion.textContent = active ? 'Pause' : 'Rotate';
    frame = active ? requestAnimationFrame(tick) : 0;
  }

  render3D();
  if (motion) {
    motion.hidden = false;
    motion.onclick = () => animate(!frame);
  }
  preference.onchange = () => animate(!preference.matches);
  animate(!preference.matches);
})();
