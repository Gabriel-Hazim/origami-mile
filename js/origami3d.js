/* Motor 3D de Origami + Fondo Porcelana Washi (Canvas2D sin dependencias externas) */
window.MileOrigami3D = (function () {
  const MAX_PARTICLES = 220;
  const LEAF_COUNT = 14;

  // Fondo washi
  let bgCanvas = null;
  let bgCtx = null;
  let width = 1280;
  let height = 800;
  let dpr = 1;
  let paperPattern = null;
  let warmGrad = null;
  const leaves = [];
  const particles = [];

  // Motor 3D de origami
  let stageCanvas = null;
  let sCtx = null;
  let sW = 460;
  let sH = 380;
  let figureId = 'grulla';
  let targetFold = 1;
  let currentFold = 1;
  let rotX = -0.34;
  let rotY = 0.56;
  let autoSpin = true;
  let dragging = false;
  let dragStartX = 0;
  let dragStartY = 0;
  let dragRotX = 0;
  let dragRotY = 0;
  let animTimer = null;
  let lastFaceCount = 0;
  let lastVertexCount = 0;
  let onAutoSpinChange = null;
  let onAnimStateChange = null;

  let rafId = null;
  let paused = false;
  let reducedMotion = false;
  let initialized = false;
  let frameCount = 0;
  let time = 0;

  /* ---------- Utilidades vectoriales 3D ---------- */
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function add(a, b) { return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]; }
  function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function cross(a, b) {
    return [
      a[1] * b[2] - a[2] * b[1],
      a[2] * b[0] - a[0] * b[2],
      a[0] * b[1] - a[1] * b[0]
    ];
  }
  function norm(v) {
    const l = Math.hypot(v[0], v[1], v[2]) || 1;
    return [v[0] / l, v[1] / l, v[2] / l];
  }
  function rotateView(pt, rx, ry) {
    // Rotación Y luego X
    const cy = Math.cos(ry), sy = Math.sin(ry);
    const x1 = pt[0] * cy + pt[2] * sy;
    const z1 = -pt[0] * sy + pt[2] * cy;
    const cx = Math.cos(rx), sx = Math.sin(rx);
    const y2 = pt[1] * cx - z1 * sx;
    const z2 = pt[1] * sx + z1 * cx;
    return [x1, y2, z2];
  }
  function parseHex(hex) {
    const clean = (hex || '#FBF6EE').replace('#', '');
    return [
      parseInt(clean.slice(0, 2), 16) || 240,
      parseInt(clean.slice(2, 4), 16) || 230,
      parseInt(clean.slice(4, 6), 16) || 215
    ];
  }
  function shadeColor(hex, factor) {
    const [r, g, b] = parseHex(hex);
    const f = Math.max(0.55, Math.min(1.16, factor));
    return `rgb(${Math.min(255, Math.round(r * f))},${Math.min(255, Math.round(g * f))},${Math.min(255, Math.round(b * f))})`;
  }

  /* ---------- Fondo washi y partículas ---------- */
  function initPaperPattern() {
    const tile = document.createElement('canvas');
    tile.width = 160;
    tile.height = 160;
    const tx = tile.getContext('2d');
    tx.fillStyle = '#F9F4EC';
    tx.fillRect(0, 0, 160, 160);
    for (let i = 0; i < 60; i++) {
      tx.strokeStyle = i % 3 === 0 ? 'rgba(176,125,36,0.055)' : 'rgba(110,80,58,0.04)';
      tx.lineWidth = 0.8 + (i % 2) * 0.35;
      const x = (i * 37) % 160;
      const y = (i * 53) % 160;
      tx.beginPath();
      tx.moveTo(x, y);
      tx.lineTo(x + 12 + (i % 10), y + ((i % 7) - 3) * 1.8);
      tx.stroke();
    }
    if (bgCtx) paperPattern = bgCtx.createPattern(tile, 'repeat');
  }

  function seedLeaves() {
    leaves.length = 0;
    const colors = ['#B8593E', '#B07D24', '#D1A062', '#5B694D', '#8C3B2B'];
    for (let i = 0; i < LEAF_COUNT; i++) {
      leaves.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: 7 + Math.random() * 12,
        vy: 12 + Math.random() * 14,
        size: 6 + Math.random() * 7,
        angle: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.015,
        color: colors[i % colors.length],
        alpha: 0.16 + Math.random() * 0.18
      });
    }
  }

  function resizeAll() {
    dpr = Math.min(1.5, window.devicePixelRatio || 1);
    if (bgCanvas && bgCtx) {
      width = Math.max(320, window.innerWidth || 1280);
      height = Math.max(320, window.innerHeight || 800);
      bgCanvas.width = Math.floor(width * dpr);
      bgCanvas.height = Math.floor(height * dpr);
      bgCanvas.style.width = `${width}px`;
      bgCanvas.style.height = `${height}px`;
      bgCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      warmGrad = bgCtx.createRadialGradient(
        width * 0.5, height * 0.30, 30,
        width * 0.5, height * 0.5, Math.max(width, height) * 0.72
      );
      warmGrad.addColorStop(0, 'rgba(255,252,246,0.5)');
      warmGrad.addColorStop(0.65, 'rgba(241,230,213,0.34)');
      warmGrad.addColorStop(1, 'rgba(216,189,158,0.26)');
    }
    if (stageCanvas && sCtx) {
      const rect = stageCanvas.parentElement.getBoundingClientRect();
      if (rect.width > 0) {
        sW = Math.max(260, Math.floor(rect.width));
        sH = Math.max(280, Math.min(410, Math.floor(sW * 0.80)));
        stageCanvas.width = Math.floor(sW * dpr);
        stageCanvas.height = Math.floor(sH * dpr);
        stageCanvas.style.width = `${sW}px`;
        stageCanvas.style.height = `${sH}px`;
        sCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
    }
    if (reducedMotion && initialized) renderAll(true);
  }

  function burstAt(x, y, count) {
    const qty = Math.min(28, count || 18);
    const palette = ['#E0B462', '#B07D24', '#9E3E28', '#FBF6EE', '#5C1D28'];
    for (let i = 0; i < qty; i++) {
      const ang = (Math.PI * 2 * i) / qty + (Math.random() - 0.5) * 0.35;
      const spd = 0.7 + Math.random() * 2.5;
      particles.push({
        x, y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 0.4,
        size: 2.2 + Math.random() * 4,
        rot: Math.random() * Math.PI,
        life: 1.0,
        decay: 0.015 + Math.random() * 0.012,
        color: palette[i % palette.length]
      });
    }
    if (particles.length > MAX_PARTICLES) {
      particles.splice(0, particles.length - MAX_PARTICLES);
    }
  }

  function spawnPointerSpark(x, y) {
    if (particles.length >= MAX_PARTICLES) {
      particles.splice(0, particles.length - MAX_PARTICLES + 1);
    }
    particles.push({
      x, y,
      vx: (Math.random() - 0.5) * 0.9,
      vy: -0.35 - Math.random() * 0.8,
      size: 2 + Math.random() * 2.8,
      rot: Math.random() * Math.PI,
      life: 0.85,
      decay: 0.024,
      color: Math.random() > 0.35 ? '#E0B462' : '#9E3E28'
    });
  }

  function drawBgFrame(energy) {
    if (!bgCtx) return;
    bgCtx.fillStyle = paperPattern || '#F9F4EC';
    bgCtx.fillRect(0, 0, width, height);
    if (warmGrad) {
      bgCtx.fillStyle = warmGrad;
      bgCtx.fillRect(0, 0, width, height);
    }

    // Filigrana Kintsugi tenue en esquinas exteriores
    const alpha = 0.18 + energy * 0.34;
    bgCtx.save();
    bgCtx.strokeStyle = `rgba(176,125,36,${alpha})`;
    bgCtx.lineWidth = 1.6 + energy * 1.4;
    bgCtx.beginPath();
    bgCtx.moveTo(0, height * 0.12); bgCtx.lineTo(width * 0.08, height * 0.07); bgCtx.lineTo(width * 0.13, 0);
    bgCtx.moveTo(width, height * 0.12); bgCtx.lineTo(width * 0.92, height * 0.07); bgCtx.lineTo(width * 0.87, 0);
    bgCtx.moveTo(0, height * 0.88); bgCtx.lineTo(width * 0.09, height * 0.94); bgCtx.lineTo(width * 0.14, height);
    bgCtx.moveTo(width, height * 0.88); bgCtx.lineTo(width * 0.91, height * 0.94); bgCtx.lineTo(width * 0.86, height);
    bgCtx.stroke();
    bgCtx.restore();

    const boost = 1 + energy * 1.3;
    for (const lf of leaves) {
      if (!reducedMotion) {
        lf.x += (lf.vx * boost + Math.sin(time * 0.8 + lf.angle) * 5) * 0.016;
        lf.y += lf.vy * 0.016;
        lf.angle += lf.spin;
        if (lf.y > height + 26) { lf.y = -18; lf.x = Math.random() * width; }
        if (lf.x > width + 26) lf.x = -18;
      }
      bgCtx.save();
      bgCtx.translate(lf.x, lf.y);
      bgCtx.rotate(lf.angle);
      bgCtx.globalAlpha = lf.alpha;
      bgCtx.fillStyle = lf.color;
      bgCtx.beginPath();
      bgCtx.moveTo(0, -lf.size);
      bgCtx.lineTo(lf.size * 0.62, 0);
      bgCtx.lineTo(0, lf.size * 0.82);
      bgCtx.lineTo(-lf.size * 0.62, 0);
      bgCtx.closePath();
      bgCtx.fill();
      bgCtx.restore();
    }

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.02;
      p.rot += 0.04;
      p.life -= p.decay;
      if (p.life <= 0) { particles.splice(i, 1); continue; }
      bgCtx.save();
      bgCtx.translate(p.x, p.y);
      bgCtx.rotate(p.rot);
      bgCtx.globalAlpha = Math.max(0, p.life);
      bgCtx.fillStyle = p.color;
      bgCtx.beginPath();
      bgCtx.moveTo(0, -p.size);
      bgCtx.lineTo(p.size * 0.65, 0);
      bgCtx.lineTo(0, p.size);
      bgCtx.lineTo(-p.size * 0.65, 0);
      bgCtx.closePath();
      bgCtx.fill();
      bgCtx.restore();
    }
  }

  /* ---------- Renderizador 3D indexado hermético (0 caras flotantes) ---------- */
  function drawStage3D(energy) {
    if (!sCtx || !window.MileData) return;
    const fig = window.MileData.FIGURES.find((f) => f.id === figureId) || window.MileData.FIGURES[0];
    const mesh = fig.mesh3d || { stages: [], faces: [], creases: [] };
    const stages = mesh.stages || [];
    const faces = mesh.faces || [];
    const creases = mesh.creases || [];
    if (!stages.length || !faces.length) return;

    lastFaceCount = faces.length;
    lastVertexCount = stages[0].length;

    // Interpolar pliegue suavemente entre 1..5
    if (reducedMotion) currentFold = targetFold;
    else currentFold += (targetFold - currentFold) * 0.14;

    if (autoSpin && !dragging && !reducedMotion) {
      rotY += 0.0085 + energy * 0.01;
    }

    const cx = sW / 2;
    const cy = sH * 0.50;
    const scale = Math.min(sW, sH) * 0.41;
    const focal = 3.8;
    const lightKey = norm([0.45, 0.72, 0.54]);
    const lightFill = norm([-0.52, 0.25, -0.46]);

    // Interpolación smoothstep por vértice compartido entre etapas adyacentes
    const fClamped = Math.max(1, Math.min(stages.length, currentFold));
    const idx0 = Math.min(stages.length - 1, Math.floor(fClamped) - 1);
    const idx1 = Math.min(stages.length - 1, idx0 + 1);
    const rawT = fClamped - (idx0 + 1);
    const easeT = rawT * rawT * (3 - 2 * rawT);

    // Respiración sutil al completar pliegue 5 (mantiene aristas compartidas intactas)
    const breatheAmp = (!reducedMotion && currentFold > 4.2)
      ? ((currentFold - 4.2) / 0.8) * Math.sin(time * 2.0) * (0.042 + energy * 0.075)
      : 0;
    const s0 = stages[idx0];
    const s1 = stages[idx1];
    const worldVerts = [];
    const pts2d = [];

    for (let i = 0; i < s0.length; i++) {
      const a = s0[i];
      const b = s1[i];
      let vx = a[0] + (b[0] - a[0]) * easeT;
      let vy = a[1] + (b[1] - a[1]) * easeT;
      let vz = a[2] + (b[2] - a[2]) * easeT;

      if (breatheAmp !== 0) {
        if (mesh.breathMode === 'bloom') {
          const r = Math.hypot(vx, vz);
          if (r > 0.2) {
            vy += breatheAmp * (r - 0.16) * 0.7;
            const k = 1 + breatheAmp * 0.08 * r;
            vx *= k;
            vz *= k;
          }
        } else {
          // Suave movimiento de alas proporcional a la distancia del eje
          const span = Math.max(Math.abs(vx), Math.abs(vz));
          if (span > 0.24) {
            vy += breatheAmp * (span - 0.20) * (fig.id === 'mariposa' ? 1.15 : 0.95);
          }
        }
      }

      const rv = rotateView([vx, vy, vz], rotX, rotY);
      worldVerts.push(rv);
      const persp = focal / (focal - rv[2]);
      pts2d.push([cx + rv[0] * scale * persp, cy - rv[1] * scale * persp]);
    }

    sCtx.clearRect(0, 0, sW, sH);

    // Pedestal suave de porcelana y aros de taller
    const pedGrad = sCtx.createRadialGradient(cx, sH * 0.81, 12, cx, sH * 0.81, sW * 0.36);
    pedGrad.addColorStop(0, 'rgba(92,29,40,0.16)');
    pedGrad.addColorStop(1, 'rgba(92,29,40,0)');
    sCtx.fillStyle = pedGrad;
    sCtx.beginPath();
    sCtx.ellipse(cx, sH * 0.81, sW * 0.32, 22, 0, 0, Math.PI * 2);
    sCtx.fill();

    sCtx.save();
    sCtx.strokeStyle = 'rgba(176,125,36,0.28)';
    sCtx.lineWidth = 1;
    sCtx.beginPath();
    sCtx.arc(cx, cy, Math.min(sW, sH) * 0.42, 0, Math.PI * 2);
    sCtx.stroke();
    sCtx.setLineDash([4, 5]);
    sCtx.strokeStyle = 'rgba(158,62,40,0.24)';
    sCtx.beginPath();
    sCtx.arc(cx, cy, Math.min(sW, sH) * 0.37, 0, Math.PI * 2);
    sCtx.stroke();
    sCtx.setLineDash([]);
    sCtx.restore();

    const projected = [];
    for (const face of faces) {
      const [i0, i1, i2] = face.idx;
      const v0 = worldVerts[i0];
      const v1 = worldVerts[i1];
      const v2 = worldVerts[i2];
      const zAvg = (v0[2] + v1[2] + v2[2]) / 3;
      const faceN = norm(cross(sub(v1, v0), sub(v2, v0)));
      const facing = faceN[2];
      const keyDot = Math.abs(dot(faceN, lightKey));
      const fillDot = Math.abs(dot(faceN, lightFill));
      const brightness = Math.max(0.78, Math.min(1.14, 0.78 + keyDot * 0.28 + fillDot * 0.08));

      projected.push({
        tri: [pts2d[i0], pts2d[i1], pts2d[i2]],
        zAvg,
        color: shadeColor(facing >= 0 ? face.front : face.back, brightness),
        alpha: 0.98
      });
    }

    // Orden pintor (lejos → cerca)
    projected.sort((a, b) => a.zAvg - b.zAvg);

    for (const pf of projected) {
      sCtx.save();
      sCtx.globalAlpha = pf.alpha;
      sCtx.beginPath();
      sCtx.moveTo(pf.tri[0][0], pf.tri[0][1]);
      sCtx.lineTo(pf.tri[1][0], pf.tri[1][1]);
      sCtx.lineTo(pf.tri[2][0], pf.tri[2][1]);
      sCtx.closePath();
      sCtx.fillStyle = pf.color;
      sCtx.fill();
      sCtx.lineJoin = 'round';
      sCtx.strokeStyle = 'rgba(114,77,18,0.58)';
      sCtx.lineWidth = 1.05;
      sCtx.stroke();
      sCtx.restore();
    }

    // Líneas de pliegue Valle / Montaña activas y nodos dorados
    const activeStep = Math.round(fClamped);
    const activeCreases = creases.filter((c) => c.step === activeStep);
    if (activeCreases.length) {
      sCtx.save();
      sCtx.lineCap = 'round';
      for (const c of activeCreases) {
        const p0 = pts2d[c.edge[0]];
        const p1 = pts2d[c.edge[1]];
        if (!p0 || !p1) continue;
        sCtx.beginPath();
        sCtx.moveTo(p0[0], p0[1]);
        sCtx.lineTo(p1[0], p1[1]);
        sCtx.strokeStyle = c.type === 'valley' ? '#9E3E28' : '#B07D24';
        sCtx.lineWidth = 2.4;
        sCtx.setLineDash(c.type === 'valley' ? [7, 4] : [9, 3, 2, 3]);
        sCtx.stroke();
      }
      sCtx.setLineDash([]);
      for (const c of activeCreases) {
        for (const vi of c.edge) {
          const p = pts2d[vi];
          if (!p) continue;
          sCtx.beginPath();
          sCtx.arc(p[0], p[1], 3.4, 0, Math.PI * 2);
          sCtx.fillStyle = '#E0B462';
          sCtx.fill();
          sCtx.strokeStyle = '#5C1D28';
          sCtx.lineWidth = 1.15;
          sCtx.stroke();
        }
      }
      sCtx.restore();
    }
  }

  function renderAll(singleShot) {
    if (paused && !singleShot) return;
    frameCount += 1;
    time += 0.016;
    const energy = window.MileAudio ? window.MileAudio.getEnergy() : 0;
    drawBgFrame(energy);
    drawStage3D(energy);
    if (!singleShot && !reducedMotion && !paused) {
      rafId = window.requestAnimationFrame(() => renderAll(false));
    }
  }

  function startLoop() {
    paused = false;
    if (rafId !== null) window.cancelAnimationFrame(rafId);
    if (reducedMotion) {
      rafId = null;
      renderAll(true);
      return;
    }
    rafId = window.requestAnimationFrame(() => renderAll(false));
  }

  function setAutoSpin(val) {
    const next = Boolean(val);
    if (autoSpin !== next) {
      autoSpin = next;
      if (typeof onAutoSpinChange === 'function') onAutoSpinChange(autoSpin);
    }
    return autoSpin;
  }

  function stopAnimateFolding() {
    if (animTimer) {
      clearInterval(animTimer);
      animTimer = null;
      if (typeof onAnimStateChange === 'function') onAnimStateChange(false);
    }
  }

  function pauseLoop() {
    stopAnimateFolding();
    paused = true;
    if (rafId !== null) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  function resumeLoop() {
    if (paused) startLoop();
  }

  function setFigure(id) {
    figureId = id || 'grulla';
    if (reducedMotion && initialized) renderAll(true);
  }

  function setFold(step) {
    targetFold = Math.max(1, Math.min(5, Number(step) || 1));
    if (reducedMotion) {
      currentFold = targetFold;
      renderAll(true);
    }
  }

  function resetView() {
    stopAnimateFolding();
    rotX = -0.34;
    rotY = 0.56;
    setAutoSpin(true);
    if (reducedMotion && initialized) renderAll(true);
  }

  function toggleAutoSpin() {
    return setAutoSpin(!autoSpin);
  }

  function animateFolding(onStepChange) {
    stopAnimateFolding();
    let step = 1;
    setFold(1);
    if (typeof onAnimStateChange === 'function') onAnimStateChange(true);
    if (typeof onStepChange === 'function') onStepChange(1);
    animTimer = setInterval(() => {
      step += 1;
      if (step > 5) {
        stopAnimateFolding();
        return;
      }
      setFold(step);
      if (typeof onStepChange === 'function') onStepChange(step);
    }, 1050);
  }

  function bindStagePointer() {
    if (!stageCanvas) return;
    stageCanvas.addEventListener('pointerdown', (e) => {
      dragging = true;
      setAutoSpin(false);
      dragStartX = e.clientX;
      dragStartY = e.clientY;
      dragRotX = rotX;
      dragRotY = rotY;
      if (stageCanvas.setPointerCapture) {
        try { stageCanvas.setPointerCapture(e.pointerId); } catch (_err) {}
      }
    });
    stageCanvas.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const dx = e.clientX - dragStartX;
      const dy = e.clientY - dragStartY;
      rotY = dragRotY + dx * 0.012;
      rotX = Math.max(-1.25, Math.min(1.25, dragRotX + dy * 0.010));
      if (reducedMotion) renderAll(true);
    });
    const endDrag = () => { dragging = false; };
    stageCanvas.addEventListener('pointerup', endDrag);
    stageCanvas.addEventListener('pointercancel', endDrag);

    stageCanvas.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') { rotY -= 0.25; setAutoSpin(false); e.preventDefault(); }
      else if (e.key === 'ArrowRight') { rotY += 0.25; setAutoSpin(false); e.preventDefault(); }
      else if (e.key === 'ArrowUp') { rotX = Math.max(-1.2, rotX - 0.2); setAutoSpin(false); e.preventDefault(); }
      else if (e.key === 'ArrowDown') { rotX = Math.min(1.2, rotX + 0.2); setAutoSpin(false); e.preventDefault(); }
      else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        const r = stageCanvas.getBoundingClientRect();
        burstAt(r.left + r.width / 2, r.top + r.height / 2, 18);
        if (window.MileAudio) window.MileAudio.playTouchChime(Math.random());
      }
      if (reducedMotion) renderAll(true);
    });
  }

  function init(bgEl, stageEl) {
    bgCanvas = bgEl;
    stageCanvas = stageEl;
    bgCtx = bgCanvas ? bgCanvas.getContext('2d') : null;
    sCtx = stageCanvas ? stageCanvas.getContext('2d') : null;
    reducedMotion = Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    initPaperPattern();
    resizeAll();
    seedLeaves();
    bindStagePointer();
    window.addEventListener('resize', resizeAll);
    initialized = true;
    startLoop();
  }

  return {
    init,
    burstAt,
    spawnPointerSpark,
    pauseLoop,
    resumeLoop,
    setFigure,
    setFold,
    resetView,
    toggleAutoSpin,
    animateFolding,
    stopAnimateFolding,
    isAnimating: () => animTimer !== null,
    setCallbacks: (cbs) => {
      onAutoSpinChange = cbs && cbs.onAutoSpinChange;
      onAnimStateChange = cbs && cbs.onAnimStateChange;
    },
    getFrameCount: () => frameCount,
    getParticleCount: () => particles.length,
    get3dState: () => ({
      figureId,
      targetFold,
      currentFold: Number(currentFold.toFixed(2)),
      rotX: Number(rotX.toFixed(3)),
      rotY: Number(rotY.toFixed(3)),
      autoSpin,
      faceCount: lastFaceCount,
      vertexCount: lastVertexCount
    })
  };
})();
