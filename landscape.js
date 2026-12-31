// Shared reactive atmospheric backdrop & precision architectural astrolabe across SYNAPSE and ATLAS.
(() => {
  const city = !!document.getElementById('world');
  const layer = document.createElement('canvas');
  layer.id = 'landscape';
  layer.setAttribute('aria-hidden', 'true');
  document.body.prepend(layer);
  const c = layer.getContext('2d', { alpha: true });
  if (!c) return;

  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const { sin, cos, PI, min, max, hypot, exp } = Math;
  const TAU = PI * 2;
  const NS = 'http://www.w3.org/2000/svg';

  // Crisp inline SVG icons (zero Unicode font drift, CSP-safe).
  function makeIcon(kind) {
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 16 16');
    svg.setAttribute('width', '15');
    svg.setAttribute('height', '15');
    svg.setAttribute('aria-hidden', 'true');
    const p = document.createElementNS(NS, 'path');
    p.setAttribute('fill', 'currentColor');
    p.setAttribute('d', kind === 'play'
      ? 'M5 3.3 13 8 5 12.7Z'
      : 'M4.2 3.2h2.6v9.6H4.2Zm5 0h2.6v9.6H9.2Z');
    svg.append(p);
    return svg;
  }

  // Tiny pre-baked luminous core sprites (28x28 — <0.1% screen area, zero overdraw).
  function makeSprite(size, stops) {
    const el = document.createElement('canvas');
    el.width = el.height = size;
    const gctx = el.getContext('2d');
    const r = size * 0.5;
    const g = gctx.createRadialGradient(r, r, 0, r, r, r);
    for (const [offset, color] of stops) g.addColorStop(offset, color);
    gctx.fillStyle = g;
    gctx.fillRect(0, 0, size, size);
    return el;
  }

  const sprites = {
    sparkLime: makeSprite(28, [[0, '#ffffff'], [0.24, 'rgba(196,255,112,0.94)'], [0.58, 'rgba(140,255,130,0.22)'], [1, 'rgba(140,255,130,0)']]),
    sparkCyan: makeSprite(28, [[0, '#ffffff'], [0.25, 'rgba(128,242,255,0.9)'], [0.58, 'rgba(84,220,248,0.20)'], [1, 'rgba(84,220,248,0)']]),
    sparkWarm: makeSprite(28, [[0, '#fff7ef'], [0.25, 'rgba(237,76,34,0.92)'], [0.58, 'rgba(237,76,34,0.20)'], [1, 'rgba(237,76,34,0)']])
  };

  // Deterministic depth field: 210 ambient stars; first 32 serve as desktop synaptic anchors.
  let seed = 241;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const STAR_COUNT = 210;
  const ANCHOR_COUNT = 32;
  const stars = Array.from({ length: STAR_COUNT }, (_, i) => [
    random() - 0.5,
    random() - 0.5,
    i < ANCHOR_COUNT ? 0.14 + random() * 0.42 : random(),
    random()
  ]);
  const anchorX = new Float32Array(ANCHOR_COUNT);
  const anchorY = new Float32Array(ANCHOR_COUNT);
  const anchorA = new Float32Array(ANCHOR_COUNT);
  const nearIdx = new Int16Array(10);
  const nearDist = new Float32Array(10);

  let w = innerWidth, h = innerHeight, last = 0, clock = 0, raf = 0;
  let paused = false;
  try { paused = sessionStorage.getItem('atlas-sky-paused') === '1'; } catch {}
  let dx = 0, dy = 0, x = 0, y = 0;
  let ptrX = -9999, ptrY = -9999, ptrTargetX = -9999, ptrTargetY = -9999, ptrActive = 0, ptrTargetActive = 0;
  let scroll = 0, travel = 0, scrollVel = 0, scrollNorm = 0;

  // ATLAS choreography state synced from frame 0 via dataset.active & window.__atlasCamera.
  let selected = city ? Number(document.body.dataset.active ?? 1) : 1;
  let highlight = selected;
  let pulse = 0;
  let camT = 0, camSpin = 0, camZoom = 1;

  const portal = document.querySelector('#city-page');
  const toggle = document.createElement('button');
  toggle.className = 'sky-switch';
  toggle.type = 'button';

  function applyPauseState(next, broadcast = true) {
    paused = !!next;
    document.body.classList.toggle('sky-off', paused);
    try { sessionStorage.setItem('atlas-sky-paused', paused ? '1' : '0'); } catch {}
    label();
    if (broadcast) {
      window.dispatchEvent(new CustomEvent('sky-pause-change', { detail: paused }));
      if (parent !== window && location.protocol !== 'file:') {
        try { parent.postMessage({ skyPaused: paused }, location.origin); } catch {}
      }
    }
    restart();
  }

  function label() {
    toggle.replaceChildren(makeIcon(paused ? 'play' : 'pause'));
    toggle.title = paused ? 'Resume background motion' : 'Pause background motion';
    toggle.setAttribute('aria-label', toggle.title);
    toggle.setAttribute('aria-pressed', String(paused));
    toggle.hidden = reduced.matches;
  }

  if (city) {
    const lightBtn = document.querySelector('#light');
    if (lightBtn) lightBtn.before(toggle);
    else document.body.append(toggle);
  } else {
    document.body.append(toggle);
  }
  toggle.onclick = () => applyPauseState(!paused, true);
  if (paused) document.body.classList.add('sky-off');
  label();

  if (city && parent !== window) {
    window.addEventListener('message', e => {
      if (location.origin === 'null' || e.source !== parent || e.origin !== location.origin) return;
      if (typeof e.data?.skyPaused === 'boolean' && e.data.skyPaused !== paused) {
        applyPauseState(e.data.skyPaused, false);
      }
    });
  }
  window.addEventListener('sky-pause-sync', e => {
    if (typeof e.detail === 'boolean' && e.detail !== paused) applyPauseState(e.detail, false);
  });

  function curvePt(u, x0, y0, x1, y1, x2, y2, midX, midY, x4, y4, x5, y5, x6, y6) {
    const s = u < 0.5 ? u * 2 : (u - 0.5) * 2;
    const m = 1 - s, m2 = m * m, s2 = s * s;
    const ax = u < 0.5 ? x0 : midX, ay = u < 0.5 ? y0 : midY;
    const bx = u < 0.5 ? x1 : x4, by = u < 0.5 ? y1 : y4;
    const cx = u < 0.5 ? x2 : x5, cy = u < 0.5 ? y2 : y5;
    const dxp = u < 0.5 ? midX : x6, dyp = u < 0.5 ? midY : y6;
    return [
      m2 * m * ax + 3 * m2 * s * bx + 3 * m * s2 * cx + s2 * s * dxp,
      m2 * m * ay + 3 * m2 * s * by + 3 * m * s2 * cy + s2 * s * dyp
    ];
  }

  // Layer 1: Multi-depth parallax starfield + desktop interactive synaptic constellation.
  function starfield(time, night) {
    const starCol = night ? '#c6f1fc' : '#396573';
    const crossCol = night ? '#baff6d' : '#b4311e';
    const driftSpin = city ? camSpin * 95 : 0;
    const zoomFactor = city ? 0.92 + 0.08 * camZoom : 1;

    c.fillStyle = starCol;
    for (let i = 0; i < STAR_COUNT; i++) {
      const [sx, sy, z, phase] = stars[i];
      const depth = 0.36 + (((z + 10 - clock * 0.0055 - travel * 0.022) % 1) + 1) % 1;
      const px = w * 0.5 + (sx * w * 1.48 * zoomFactor + x * 22 + driftSpin) / depth;
      const py = h * 0.5 + (sy * h * 1.48 * zoomFactor + y * 15) / depth;
      if (px < -10 || px > w + 10 || py < -10 || py > h + 10) {
        if (i < ANCHOR_COUNT) anchorA[i] = 0;
        continue;
      }
      const edgeFade = min(1, (depth - 0.36) * 5.5, (1.36 - depth) * 5.5);
      const twinkle = 0.36 + 0.22 * sin(phase * 31 + time * 0.72);
      const alpha = twinkle * edgeFade;
      const r = (0.48 + phase * 1.02) / depth;

      if (i < ANCHOR_COUNT) {
        anchorX[i] = px;
        anchorY[i] = py;
        anchorA[i] = alpha;
      }

      c.globalAlpha = alpha;
      c.fillRect(px, py, r, r);

      if (i % 19 === 0) {
        c.fillStyle = i % 38 === 0 ? crossCol : starCol;
        c.globalAlpha = alpha * 0.85;
        c.fillRect(px - r * 1.8, py + r * 0.25, r * 4.6, 0.65);
        c.fillRect(px + r * 0.25, py - r * 1.8, 0.65, r * 4.6);
        c.fillStyle = starCol;
      }
    }

    // Desktop interactive synaptic constellation near cursor (O(32) check, max 8 nodes).
    if (ptrActive > 0.02 && w >= 740) {
      const reach = min(w, h) * 0.22;
      const reachSq = reach * reach;
      let count = 0;
      for (let i = 0; i < ANCHOR_COUNT; i++) {
        if (anchorA[i] <= 0.05) continue;
        const ex = anchorX[i] - ptrX;
        const ey = anchorY[i] - ptrY;
        const d2 = ex * ex + ey * ey;
        if (d2 < reachSq && count < 8) {
          nearIdx[count] = i;
          nearDist[count] = Math.sqrt(d2);
          count++;
        }
      }
      if (count > 0) {
        const lineCol = night ? '#8ff5e8' : '#2a6e7c';
        const spark = night ? sprites.sparkLime : sprites.sparkWarm;
        c.lineWidth = 0.75;
        c.strokeStyle = lineCol;
        for (let a = 0; a < count; a++) {
          const i = nearIdx[a];
          const falloff = (1 - nearDist[a] / reach) * ptrActive;
          c.globalAlpha = falloff * (night ? 0.24 : 0.16);
          c.beginPath();
          c.moveTo(ptrX, ptrY);
          c.lineTo(anchorX[i], anchorY[i]);
          c.stroke();
          for (let b = a + 1; b < count; b++) {
            const j = nearIdx[b];
            const dist = hypot(anchorX[i] - anchorX[j], anchorY[i] - anchorY[j]);
            if (dist < reach * 0.78) {
              c.globalAlpha = (1 - dist / (reach * 0.78)) * falloff * (night ? 0.28 : 0.18);
              c.beginPath();
              c.moveTo(anchorX[i], anchorY[i]);
              c.lineTo(anchorX[j], anchorY[j]);
              c.stroke();
            }
          }
          const sr = 5.5 + falloff * 5.5;
          c.globalAlpha = falloff * 0.78;
          c.drawImage(spark, anchorX[i] - sr, anchorY[i] - sr, sr * 2, sr * 2);
        }
      }
    }
    c.globalAlpha = 1;
  }

  // Layer 2: Flowing harmonic signal contours + analytical tapered comet packets (zero setLineDash!).
  function ribbons(time, night, focus) {
    const count = w < 680 ? 16 : 21;
    const span = w * 1.34;
    const rise = min(h * 0.34, w * 0.35);
    const swell = sin(time * 0.34);
    const drift = cos(time * 0.22);
    const spinShift = city ? camSpin * w * 0.18 : 0;
    const baseline = h * (city ? 0.605 : 0.625) - focus * h * 0.07;

    const accent = night
      ? (city ? '#baff6d' : (scrollNorm > 0.35 && scrollNorm < 0.72 ? '#8cf8e8' : '#d2ff7a'))
      : '#c23a1c';
    const thread = night
      ? (city ? '#71eafa' : (scrollNorm > 0.55 ? '#86d9f4' : '#94f4d4'))
      : '#2d6d7a';
    const sparkAccent = night ? sprites.sparkLime : sprites.sparkWarm;
    const sparkThread = night ? sprites.sparkCyan : sprites.sparkWarm;

    for (let row = 0; row < count; row++) {
      const f = row / (count - 1);
      const depth = f - 0.5;
      const angle = f * 3.85 + time * 0.23 + (city ? camSpin * 0.9 : 0);
      const z = 1 / (1.18 - f * 0.34);
      const top = baseline + depth * rise * 0.72 + y * 40 * z;
      const k = rise * z;
      const offset = x * 50 * z + drift * 14 + spinShift * z;
      const left = offset - w * 0.17;
      const end = left + span;

      let bend = 0;
      if (ptrActive > 0.02 && w >= 740) {
        const dyRow = top - ptrY;
        const prox = exp(-(dyRow * dyRow) / (h * h * 0.045));
        bend = prox * (ptrY < top ? 1 : -1) * 24 * z * ptrActive;
      }

      const x0 = left, y0 = top + k * (0.55 * cos(angle) - 0.22);
      const x1 = left + span * 0.25, y1 = top - k * (1.14 + 0.5 * sin(angle)) + bend;
      const midX = w * 0.48 + offset + span * 0.046 * swell;
      const midY = top + k * (0.3 + 0.13 * sin(angle + time * 0.16)) + bend * 0.85;
      const x2 = midX - span * 0.26, y2 = midY + k * (0.51 * cos(angle)) + bend * 0.5;
      const x4 = midX + span * 0.26, y4 = midY - k * (0.51 * cos(angle)) + bend * 0.5;
      const x5 = end - span * 0.23, y5 = top - k * (1.06 + 0.46 * cos(angle)) + bend;
      const x6 = end, y6 = top + k * (0.37 * sin(angle) - 0.42);

      c.beginPath();
      c.moveTo(x0, y0);
      c.bezierCurveTo(x1, y1, x2, y2, midX, midY);
      c.bezierCurveTo(x4, y4, x5, y5, x6, y6);

      const isAccent = row % 8 === 0;
      c.lineWidth = (isAccent ? 0.92 : 0.58) + 0.54 * f;
      c.globalAlpha = (city ? 0.29 : 0.32) * (0.44 + 0.56 * sin(f * PI));
      c.strokeStyle = isAccent ? accent : thread;
      c.stroke();

      // Analytical tapered comet streak + luminous head sprite (10x faster than dashed Bezier).
      if (row % 5 === 1) {
        const pace = time * 0.088 + row * 0.21;
        const u = ((pace % 1) + 1) % 1;
        const vis = sin(u * PI);
        if (vis > 0.05) {
          const tailSpan = 0.055;
          const tailStart = max(0, u - tailSpan);
          c.beginPath();
          for (let s = 0; s <= 5; s++) {
            const us = tailStart + (u - tailStart) * (s / 5);
            const pt = curvePt(us, x0, y0, x1, y1, x2, y2, midX, midY, x4, y4, x5, y5, x6, y6);
            if (s === 0) c.moveTo(pt[0], pt[1]);
            else c.lineTo(pt[0], pt[1]);
          }
          c.strokeStyle = isAccent ? thread : accent;
          c.lineWidth = 1.65;
          c.lineCap = 'round';
          c.globalAlpha = (night ? 0.78 : 0.66) * vis;
          c.stroke();
          c.lineCap = 'butt';

          const head = curvePt(u, x0, y0, x1, y1, x2, y2, midX, midY, x4, y4, x5, y5, x6, y6);
          const sr = 6.5 + 3.2 * f;
          c.globalAlpha = (night ? 0.94 : 0.78) * vis;
          c.drawImage(isAccent ? sparkThread : sparkAccent, head[0] - sr, head[1] - sr, sr * 2, sr * 2);
        }
      }
    }
    c.globalAlpha = 1;
  }

  // Layer 3: Precision Architectural Astrolabe (ATLAS only, locked 1:1 to Three.js camera, zero setLineDash).
  function orbits(ox, oy, scale, time, night, focus) {
    c.save();
    c.translate(ox, oy);
    const tilt = -0.095 + 0.025 * sin(time * 0.15) + x * 0.045 + camSpin * 0.22;
    c.rotate(tilt);

    const zoomMod = 0.88 + 0.12 * camZoom;
    const radius = scale * (0.445 + 0.055 * focus) * zoomMod;
    const ry = radius * (0.408 + 0.032 * cos(time * 0.22) + y * 0.035 + 0.055 * focus);
    const line = night ? '#83e9fb' : '#23667c';
    const accent = night ? '#bbff60' : '#ed4c22';
    const spark = night ? sprites.sparkLime : sprites.sparkWarm;

    // Counter-inclined secondary meridian ellipse.
    c.save();
    c.rotate(0.21 + camSpin * 0.35);
    c.beginPath();
    c.ellipse(0, 0, radius * 1.07, ry * 0.94, 0, 0, TAU);
    c.strokeStyle = line;
    c.lineWidth = 0.75;
    c.globalAlpha = night ? 0.18 : 0.15;
    c.stroke();
    c.restore();

    // Inner & main concentric orbital tracks.
    c.strokeStyle = line;
    c.beginPath();
    c.ellipse(0, 0, radius * 0.948, ry * 0.925, 0, 0, TAU);
    c.lineWidth = 0.8;
    c.globalAlpha = 0.22;
    c.stroke();

    c.beginPath();
    c.ellipse(0, 0, radius, ry, 0, 0, TAU);
    c.lineWidth = 1.45;
    c.globalAlpha = 0.44;
    c.stroke();

    // Batched outer dotted precision telemetry ring (72 dots in a single fill pass).
    const outerRx = radius * 1.052, outerRy = ry * 1.075;
    const dotRot = -time * 0.015 - camSpin * 0.35;
    c.fillStyle = line;
    c.globalAlpha = night ? 0.34 : 0.28;
    for (let k = 0; k < 72; k++) {
      const a = k * TAU / 72 + dotRot;
      c.fillRect(outerRx * cos(a) - 0.75, outerRy * sin(a) - 0.75, 1.5, 1.5);
    }

    // Batched architectural degree ticks along the main dial (36 ticks in one stroke).
    const baseRot = time * 0.025 + camSpin * 0.85 - 0.45;
    c.beginPath();
    for (let k = 0; k < 36; k++) {
      const a = k * TAU / 36 + baseRot * 0.35;
      const major = k % 3 === 0;
      const inner = major ? 0.968 : 0.985;
      const outer = major ? 1.032 : 1.014;
      const ca = cos(a), sa = sin(a);
      c.moveTo(radius * inner * ca, ry * inner * sa);
      c.lineTo(radius * outer * ca, ry * outer * sa);
    }
    c.strokeStyle = line;
    c.lineWidth = 0.85;
    c.globalAlpha = night ? 0.34 : 0.26;
    c.stroke();

    // 7 project orbital markers (batched inactive dots + rings).
    c.fillStyle = line;
    c.globalAlpha = 0.72;
    c.beginPath();
    for (let i = 0; i < 7; i++) {
      if (i === selected) continue;
      const a = i * TAU / 7 + baseRot;
      const sx = radius * cos(a), sy = ry * sin(a);
      c.moveTo(sx + 2.1, sy);
      c.arc(sx, sy, 2.1, 0, TAU);
    }
    c.fill();

    c.strokeStyle = line;
    c.lineWidth = 0.7;
    c.globalAlpha = 0.26;
    c.beginPath();
    for (let i = 0; i < 7; i++) {
      if (i === selected) continue;
      const a = i * TAU / 7 + baseRot;
      const sx = radius * cos(a), sy = ry * sin(a);
      c.moveTo(sx + 5.2, sy);
      c.arc(sx, sy, 5.2, 0, TAU);
    }
    c.stroke();

    // Active project marker + tapered comet arc + luminous beacon + reticle + selection pulse.
    const aSel = highlight * TAU / 7 + baseRot;
    const hx = radius * cos(aSel), hy = ry * sin(aSel);

    c.strokeStyle = accent;
    c.lineCap = 'round';
    c.globalAlpha = 0.32;
    c.lineWidth = 3.2;
    c.beginPath();
    c.ellipse(0, 0, radius, ry, 0, aSel - 0.34, aSel + 0.03);
    c.stroke();
    c.globalAlpha = 0.92;
    c.lineWidth = 1.65;
    c.beginPath();
    c.ellipse(0, 0, radius, ry, 0, aSel - 0.19, aSel + 0.055);
    c.stroke();
    c.lineCap = 'butt';

    const glowR = 14 + 2 * sin(time * 2.4);
    c.globalAlpha = night ? 0.9 : 0.7;
    c.drawImage(spark, hx - glowR, hy - glowR, glowR * 2, glowR * 2);

    c.fillStyle = accent;
    c.globalAlpha = 0.98;
    c.beginPath();
    c.arc(hx, hy, 3.6, 0, TAU);
    c.fill();

    c.strokeStyle = accent;
    c.lineWidth = 1.45;
    c.globalAlpha = 0.88;
    c.beginPath();
    c.arc(hx, hy, 8.5 + 1.2 * sin(time * 2.1), 0, TAU);
    c.stroke();

    if (pulse > 0.01) {
      const rp = 1 - pulse;
      c.strokeStyle = accent;
      c.lineWidth = 1.4 * pulse;
      c.globalAlpha = pulse * 0.72;
      c.beginPath();
      c.arc(hx, hy, 9 + rp * 34, 0, TAU);
      c.stroke();
    }

    c.restore();
  }

  function paint() {
    const night = !city || document.body.classList.contains('night');
    const still = paused || reduced.matches;
    const cam = city ? window.__atlasCamera : null;
    const targetFocus = city
      ? (cam ? cam.t : Number(document.body.dataset.view === 'case'))
      : 0;
    const progress = still ? targetFocus : camT;

    const scale = min(w, h * 1.5);
    const ox = w * (0.5 - (w > 739 ? 0.236 : 0) * progress) + x * 16 + (city ? camSpin * 26 : 0);
    const oy = h * ((city ? 0.56 : 0.53) - (w < 740 ? 0.24 : 0.035) * progress) + y * 10;
    const time = clock + travel * 0.88;

    c.clearRect(0, 0, w, h);
    starfield(time, night);
    ribbons(time, night, progress);
    if (city) orbits(ox, oy, scale, time, night, progress);
  }

  function tick(now) {
    if (document.hidden || portal?.open || document.body.hasAttribute('data-sleep')) return;
    const still = paused || reduced.matches;
    const dt = last ? min(64, now - last) : 16;
    last = now;

    if (!still) {
      clock += dt * (0.001 + min(0.0018, Math.abs(scrollVel) * 0.00055));
      pulse = max(0, pulse - dt * 0.0017);
    } else {
      pulse = 0;
    }

    const damp = still ? 1 : 1 - exp(-dt / 155);
    const fastDamp = still ? 1 : 1 - exp(-dt / 95);
    x += (dx - x) * damp;
    y += (dy - y) * damp;
    const prevTravel = travel;
    travel += (scroll - travel) * damp;
    scrollVel = (travel - prevTravel) * (1000 / max(8, dt));

    if (ptrTargetX > -9000) {
      if (ptrX < -9000) { ptrX = ptrTargetX; ptrY = ptrTargetY; }
      else { ptrX += (ptrTargetX - ptrX) * fastDamp; ptrY += (ptrTargetY - ptrY) * fastDamp; }
    }
    ptrActive += (ptrTargetActive - ptrActive) * damp;

    if (city) {
      const cam = window.__atlasCamera;
      if (cam) {
        camT += (cam.t - camT) * fastDamp;
        camSpin += (cam.spin - camSpin) * fastDamp;
        camZoom += (cam.zoom - camZoom) * fastDamp;
      }
      if (document.body.dataset.active != null) {
        const cur = Number(document.body.dataset.active);
        if (Number.isFinite(cur) && cur !== selected) {
          selected = cur;
          pulse = 1;
        }
      }
    }

    highlight += ((selected - highlight + 10.5) % 7 - 3.5) * damp;
    highlight = (highlight + 7) % 7;

    paint();
    if (!still) raf = requestAnimationFrame(tick);
  }

  addEventListener('atlas-select', e => {
    if (typeof e.detail === 'number' && e.detail !== selected) {
      selected = e.detail;
      pulse = 1;
    }
    if (paused || reduced.matches) restart();
  });
  addEventListener('atlas-camera', () => {
    if (paused || reduced.matches) restart();
  });

  function restart() {
    cancelAnimationFrame(raf);
    last = 0;
    raf = requestAnimationFrame(tick);
  }

  function resize() {
    w = innerWidth;
    h = innerHeight;
    const ratio = min(devicePixelRatio || 1, 1.25, Math.sqrt(880000 / max(1, w * h)));
    layer.width = Math.round(w * ratio);
    layer.height = Math.round(h * ratio);
    c.setTransform(ratio, 0, 0, ratio, 0, 0);
    updateScroll();
    restart();
  }

  function updateScroll() {
    const maxScroll = max(1, document.documentElement.scrollHeight - h);
    scrollNorm = min(1, max(0, scrollY / maxScroll));
    if (!paused && !reduced.matches) scroll = scrollY / max(h, 1);
  }

  addEventListener('pointermove', e => {
    if (paused || reduced.matches || e.pointerType === 'touch') return;
    dx = e.clientX / max(1, w) - 0.5;
    dy = e.clientY / max(1, h) - 0.5;
    ptrTargetX = e.clientX;
    ptrTargetY = e.clientY;
    ptrTargetActive = 1;
  }, { passive: true });

  document.documentElement.addEventListener('pointerleave', () => { ptrTargetActive = 0; }, { passive: true });
  addEventListener('blur', () => { ptrTargetActive = 0; }, { passive: true });
  addEventListener('scroll', updateScroll, { passive: true });
  reduced.addEventListener('change', () => { label(); restart(); });
  document.addEventListener('visibilitychange', restart);

  if (portal) new MutationObserver(restart).observe(portal, { attributes: true, attributeFilter: ['open'] });

  const study = document.querySelector('#case-view');
  if (study) {
    function place() {
      const host = study.open ? study : document.body;
      if (layer.parentNode !== host) {
        host.prepend(layer);
        host.append(toggle);
        restart();
      }
    }
    new MutationObserver(place).observe(study, { attributes: true, attributeFilter: ['open'], childList: true });
    place();
  }

  if (city) {
    new MutationObserver(restart).observe(document.body, {
      attributes: true,
      attributeFilter: ['class', 'data-view', 'data-sleep', 'data-active']
    });
  }

  addEventListener('resize', resize);
  resize();
})();
