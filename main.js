'use strict';
(() => {
  const $ = s => document.querySelector(s);
  const $$ = s => Array.from(document.querySelectorAll(s));

  // ---------- 1. Wave 3 59-Case Interactive Benchmark Matrix ----------
  const grid = $('#grid');
  const cellDetail = $('#cell-detail');
  // Verified Wave 3 single-column text-domain UDFs (outputs/wave3_gate_coverage.json):
  // [udf_id, newly_accepted_in_wave3 (0|1), defined_input_cases]
  const wave3Cases = [
    ['udf_01_strip_lower', 0, 20], ['udf_021_remove_all_english', 0, 20], ['udf_022_remove_digits', 0, 20],
    ['udf_023_remove_english_chars', 0, 20], ['udf_024_remove_repeated_chars', 0, 20], ['udf_025_remove_diacritics', 1, 19],
    ['udf_027_remove_links', 1, 19], ['udf_028_remove_extra_spaces', 1, 19], ['udf_02_tashkeel_hamza', 0, 20],
    ['udf_030_normalize_alef', 0, 20], ['udf_031_normalize_teh_marbuta', 0, 20], ['udf_032_normalize_alef_maqsura', 0, 20],
    ['udf_033_remove_tatweel', 0, 20], ['udf_034_digits_to_western', 0, 20], ['udf_035_digits_to_arabic', 0, 20],
    ['udf_037_clean_basic', 0, 20], ['udf_038_remove_urls', 0, 20], ['udf_039_normalize_whitespace', 0, 20],
    ['udf_03_elif_chain', 0, 20], ['udf_048_remove_html', 0, 20], ['udf_049_keep_arabic', 0, 20],
    ['udf_04_membership', 0, 20], ['udf_050_remove_emoji', 0, 20], ['udf_052_definite_article', 0, 20],
    ['udf_053_remove_single_chars', 0, 20], ['udf_055_truncate', 0, 20], ['udf_057_normalize_quotes', 0, 20],
    ['udf_05_slice_strip', 0, 20], ['udf_062_remove_invisible', 0, 20], ['udf_063_normalize_comma', 0, 20],
    ['udf_064_remove_brackets', 0, 20], ['udf_066_is_blank', 1, 20], ['udf_067_remove_hashtags', 0, 20],
    ['udf_068_spaces_to_underscores', 0, 20], ['udf_069_extract_year', 0, 20], ['udf_070_remove_control', 0, 20],
    ['udf_071_capitalize_first', 0, 20], ['udf_077_boundary_chained_cmp', 1, 19], ['udf_079_normalize_exclamation', 0, 20],
    ['udf_081_flatten_newlines', 0, 20], ['udf_083_is_question', 0, 20], ['udf_084_remove_asterisks', 0, 20],
    ['udf_087_normalize_ellipsis', 0, 20], ['udf_090_boundary_plain_def', 0, 19], ['udf_092_boundary_annotations', 0, 19],
    ['udf_093_remove_currency', 0, 20], ['udf_095_remove_percent', 0, 20], ['udf_097_remove_placeholders', 0, 20],
    ['udf_098_normalize_semicolon', 0, 20], ['udf_099_collapse_punctuation', 0, 20], ['udf_10_to_lower_none_guard', 0, 20],
    ['udf_12_clean_name', 0, 20], ['udf_13_upper_case', 0, 20], ['udf_15_normalize_city', 0, 20],
    ['udf_16_normalize_diacritics', 0, 20], ['udf_17_trim_sides', 0, 20], ['udf_18_normalize_punctuation', 0, 20],
    ['udf_19_unify_hamza', 0, 20], ['udf_091_boundary_fstring', 1, 20]
  ];

  function describeCase(n) {
    const [udfId, isWave3New, nInputs] = wave3Cases[n - 1] || wave3Cases[0];
    if (n === 59) {
      return {
        head: `Case #59 · ${udfId}`,
        body: `Divergence caught (Wave 3 new, ${nInputs} probe inputs) — Python evaluates f"Hello {None}!" to "'Hello None!'"; Spark SQL propagates NULL.`
      };
    }
    const cohort = isWave3New ? 'Wave 3 expanded grammar' : 'Pre-Wave-3 baseline grammar';
    return {
      head: `Case #${String(n).padStart(2, '0')} · ${udfId}`,
      body: `Verified match (${cohort}) — identical on Python sqlexpr and live Spark 4.2 across ${nInputs} probe inputs.`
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
  const tabPanels = $$('#lab [role="tabpanel"]');

  function selectTab(name, focusTab = false) {
    tabBtns.forEach(btn => {
      const on = btn.dataset.tab === name;
      btn.setAttribute('aria-selected', String(on));
      btn.tabIndex = on ? 0 : -1;
      if (on && focusTab && typeof btn.focus === 'function') btn.focus();
    });
    tabPanels.forEach(panel => {
      panel.hidden = panel.id !== `panel-${name}`;
    });
  }

  tabBtns.forEach((btn, idx) => {
    btn.tabIndex = idx === 0 ? 0 : -1;
    btn.onclick = () => selectTab(btn.dataset.tab);
    btn.onkeydown = e => {
      if (!tabBtns.length) return;
      let next = -1;
      if (e.key === 'ArrowRight') next = (idx + 1) % tabBtns.length;
      else if (e.key === 'ArrowLeft') next = (idx - 1 + tabBtns.length) % tabBtns.length;
      else if (e.key === 'Home') next = 0;
      else if (e.key === 'End') next = tabBtns.length - 1;
      if (next >= 0) {
        if (typeof e.preventDefault === 'function') e.preventDefault();
        selectTab(tabBtns[next].dataset.tab, true);
      }
    };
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
    if (palette.open) {
      closePalette();
      return;
    }
    if (cmdInput) cmdInput.value = '';
    cmdLinks.forEach(a => { a.parentElement.hidden = false; });
    if (typeof palette.showModal === 'function') palette.showModal();
    else palette.setAttribute('open', '');
    if (cmdInput && typeof cmdInput.focus === 'function') cmdInput.focus();
  }

  function closePalette() {
    if (!palette || !palette.open) return;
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
    cmdInput.onkeydown = e => {
      const visibleLinks = cmdLinks.filter(a => !a.parentElement.hidden);
      if (!visibleLinks.length) return;
      if (e.key === 'ArrowDown') {
        if (typeof e.preventDefault === 'function') e.preventDefault();
        if (typeof visibleLinks[0].focus === 'function') visibleLinks[0].focus();
      } else if (e.key === 'Enter') {
        if (typeof e.preventDefault === 'function') e.preventDefault();
        if (typeof visibleLinks[0].click === 'function') visibleLinks[0].click();
        else if (typeof visibleLinks[0].onclick === 'function') visibleLinks[0].onclick();
      }
    };
  }
  cmdLinks.forEach(a => {
    a.onclick = () => {
      if (a.dataset.openTab) selectTab(a.dataset.openTab);
      closePalette();
    };
    a.onkeydown = e => {
      const visibleLinks = cmdLinks.filter(link => !link.parentElement.hidden);
      const pos = visibleLinks.indexOf(a);
      if (pos < 0) return;
      if (e.key === 'ArrowDown') {
        if (typeof e.preventDefault === 'function') e.preventDefault();
        const next = visibleLinks[(pos + 1) % visibleLinks.length];
        if (typeof next.focus === 'function') next.focus();
      } else if (e.key === 'ArrowUp') {
        if (typeof e.preventDefault === 'function') e.preventDefault();
        if (pos === 0 && cmdInput && typeof cmdInput.focus === 'function') cmdInput.focus();
        else {
          const prev = visibleLinks[(pos - 1 + visibleLinks.length) % visibleLinks.length];
          if (typeof prev.focus === 'function') prev.focus();
        }
      }
    };
  });
  if (typeof document.addEventListener === 'function') {
    document.addEventListener('keydown', e => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        openPalette();
      } else if (e.key === 'Escape' && palette?.open) {
        if (typeof e.preventDefault === 'function') e.preventDefault();
        closePalette();
      }
    });
  }

})();
