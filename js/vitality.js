/* Motor Interactivo Bio-Luminoso con Palabras de Motivación al Clic — JAMILE NOVA */
window.MileVitality = (function () {
  const TAU = Math.PI * 2;
  const MAX_PARTICLES = 180;
  const MAX_FLOATING = 4;

  const MODES = [
    { id: 'bio_aurora', label: 'Vitalidad Bio', desc: 'Ondas esmeralda y respiración celular' },
    { id: 'neural_ia', label: 'Red IA Viva', desc: 'Nodos inteligentes conectados a tu toque' },
    { id: 'cosmos_astral', label: 'Cosmos Astral', desc: 'Órbitas zodiacales y estrellas cálidas' },
    { id: 'energia_solar', label: 'Brisa Solar', desc: 'Rayos matutinos y chispas de impulso' }
  ];

  let bgCanvas = null;
  let bgCtx = null;
  let stageCanvas = null;
  let stageCtx = null;
  let width = 640;
  let height = 260;
  let bgW = 1280;
  let bgH = 800;
  let dpr = 1;

  let currentMode = 'bio_aurora';
  let touchSoundEnabled = true;
  let reducedMotion = false;
  let rafId = null;
  let lastTime = 0;
  let elapsed = 0;
  let renderCount = 0;
  let lastSparkIndex = -1;

  let pointer = { x: 0.5, y: 0.5, active: false };
  let ritualPulse = { active: false, phase: 'idle', label: '', scale: 1.0, progress: 0 };

  let particles = [];
  let ripples = [];
  let floatingWords = [];
  let neuralNodes = [];
  let astralStars = [];
  let onPhraseCallback = null;

  function seedProceduralElements() {
    neuralNodes = [];
    for (let i = 0; i < 24; i++) {
      neuralNodes.push({
        x: Math.random(),
        y: Math.random(),
        vx: (Math.random() - 0.5) * 0.045,
        vy: (Math.random() - 0.5) * 0.045,
        r: 2.2 + Math.random() * 2.4,
        phase: Math.random() * TAU
      });
    }
    astralStars = [];
    for (let i = 0; i < 42; i++) {
      astralStars.push({
        x: Math.random(),
        y: Math.random(),
        r: 0.8 + Math.random() * 1.9,
        phase: Math.random() * TAU,
        speed: 0.6 + Math.random() * 1.4
      });
    }
  }

  function resizeAll() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (bgCanvas) {
      bgW = window.innerWidth || 1280;
      bgH = window.innerHeight || 800;
      bgCanvas.width = Math.max(1, Math.floor(bgW * dpr));
      bgCanvas.height = Math.max(1, Math.floor(bgH * dpr));
      if (bgCtx) bgCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    if (stageCanvas) {
      const rect = stageCanvas.getBoundingClientRect();
      if (rect.width > 10 && rect.height > 10) {
        width = Math.round(rect.width);
        height = Math.round(rect.height);
        stageCanvas.width = Math.max(1, Math.floor(width * dpr));
        stageCanvas.height = Math.max(1, Math.floor(height * dpr));
        if (stageCtx) stageCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
    }
    // Recortar frases excedentes si pasamos a lienzo compacto móvil (<160px)
    const maxW = height < 160 ? 2 : MAX_FLOATING;
    if (floatingWords.length > maxW) {
      floatingWords = floatingWords.slice(-maxW);
    }
    drawBackgroundAmbient();
    // Siempre pintar un frame inmediato tras resize (evita buffer en blanco, DEF-02)
    renderSingleFrame();
  }

  function drawBackgroundAmbient() {
    if (!bgCtx) return;
    bgCtx.clearRect(0, 0, bgW, bgH);
    const g1 = bgCtx.createRadialGradient(bgW * 0.14, bgH * 0.12, 20, bgW * 0.14, bgH * 0.12, Math.max(bgW, bgH) * 0.55);
    g1.addColorStop(0, 'rgba(26, 178, 146, 0.13)');
    g1.addColorStop(1, 'rgba(239, 248, 245, 0)');
    bgCtx.fillStyle = g1;
    bgCtx.fillRect(0, 0, bgW, bgH);

    const g2 = bgCtx.createRadialGradient(bgW * 0.88, bgH * 0.25, 20, bgW * 0.88, bgH * 0.25, Math.max(bgW, bgH) * 0.50);
    g2.addColorStop(0, 'rgba(232, 128, 72, 0.10)');
    g2.addColorStop(1, 'rgba(239, 248, 245, 0)');
    bgCtx.fillStyle = g2;
    bgCtx.fillRect(0, 0, bgW, bgH);
  }

  function pickNextSparkPhrase() {
    const list = (window.MileData && window.MileData.CLICK_SPARKS) || [
      'Tu energía hoy vale oro',
      'Mente despierta, futuro abierto',
      'Respira calma y sigue brillando'
    ];
    if (list.length <= 1) return list[0];
    let idx = Math.floor(Math.random() * list.length);
    if (idx === lastSparkIndex) idx = (idx + 1) % list.length;
    lastSparkIndex = idx;
    return list[idx];
  }

  function ensureRunningOrDraw() {
    if (reducedMotion || document.hidden) {
      renderSingleFrame();
      return;
    }
    if (!rafId) {
      renderSingleFrame();
      startLoop();
    }
  }

  function triggerAt(nx, ny, customPhrase) {
    const isCompact = height < 160;
    const cx = Math.max(24, Math.min(width - 24, nx * width));
    const cy = Math.max(22, Math.min(height - 22, ny * height));
    const phrase = customPhrase || pickNextSparkPhrase();

    if (stageCanvas && stageCanvas.parentElement) {
      stageCanvas.parentElement.classList.add('has-interacted');
    }

    ripples.push({ x: cx, y: cy, r: 8, maxR: Math.min(width, height) * 0.45, alpha: 0.92 });
    ripples.push({ x: cx, y: cy, r: 2, maxR: Math.min(width, height) * 0.28, alpha: 0.65 });

    const palette = ['#7BF3D3', '#FFD08A', '#FF9F7A', '#8AE5FF', '#FFFFFF'];
    for (let i = 0; i < 18; i++) {
      const ang = (i / 18) * TAU + Math.random() * 0.35;
      const spd = 42 + Math.random() * 115;
      particles.push({
        x: cx,
        y: cy,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 14,
        r: 2.0 + Math.random() * 2.8,
        life: 0.85 + Math.random() * 0.95,
        maxLife: 1.8,
        color: palette[i % palette.length]
      });
    }
    if (particles.length > MAX_PARTICLES) {
      particles = particles.slice(-MAX_PARTICLES);
    }

    const maxWords = isCompact ? 2 : MAX_FLOATING;
    const stepY = isCompact ? 34 : 38;
    const safeX = isCompact ? width * 0.5 : Math.max(135, Math.min(width - 135, cx));
    const safeY = isCompact
      ? Math.max(38, Math.min(height - 24, height * 0.66))
      : Math.max(54, Math.min(height - 38, cy - 10));

    let cursorY = safeY;
    for (let i = floatingWords.length - 1; i >= 0; i--) {
      if (Math.abs(floatingWords[i].y - cursorY) < stepY || floatingWords[i].y > cursorY - stepY) {
        floatingWords[i].y = Math.max(18, cursorY - stepY);
      }
      cursorY = floatingWords[i].y;
    }

    floatingWords.push({
      text: phrase,
      x: safeX,
      y: safeY,
      life: 2.8,
      maxLife: 2.8
    });
    if (floatingWords.length > maxWords) {
      floatingWords = floatingWords.slice(-maxWords);
    }

    if (touchSoundEnabled && window.MileAudio) {
      window.MileAudio.playTouchChime(Math.max(0.05, Math.min(0.95, nx)));
    }
    if (typeof onPhraseCallback === 'function') {
      onPhraseCallback(phrase);
    }

    ensureRunningOrDraw();
    return phrase;
  }

  function triggerCenter(customPhrase) {
    return triggerAt(0.5, 0.52, customPhrase);
  }

  function drawModeBioAurora(ctx, audioEnergy) {
    const cx = width * 0.5;
    const cy = height * 0.52;
    const pulse = ritualPulse.active ? ritualPulse.scale : (1 + Math.sin(elapsed * 1.35) * 0.06 + audioEnergy * 0.14);

    const bg = ctx.createLinearGradient(0, 0, width, height);
    bg.addColorStop(0, '#0A2F2A');
    bg.addColorStop(0.55, '#0C4959');
    bg.addColorStop(1, '#14584C');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);

    for (let w = 0; w < 3; w++) {
      ctx.beginPath();
      for (let x = 0; x <= width; x += 14) {
        const t = x / Math.max(1, width);
        const y = cy + Math.sin(t * 5.2 + elapsed * (0.9 + w * 0.3) + w * 1.8) * (14 + w * 7)
          + Math.cos(t * 3.0 - elapsed * 0.7) * 8;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = w === 0 ? 'rgba(123, 243, 211, 0.38)' : (w === 1 ? 'rgba(255, 208, 138, 0.28)' : 'rgba(138, 229, 255, 0.24)');
      ctx.lineWidth = 2.2 - w * 0.35;
      ctx.stroke();
    }

    const baseR = Math.min(width, height) * 0.26 * pulse;
    const aura = ctx.createRadialGradient(cx, cy, baseR * 0.12, cx, cy, baseR * 2.1);
    aura.addColorStop(0, 'rgba(123, 243, 211, 0.45)');
    aura.addColorStop(0.45, 'rgba(26, 178, 146, 0.22)');
    aura.addColorStop(1, 'rgba(10, 47, 42, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(cx, cy, baseR * 2.1, 0, TAU);
    ctx.fill();

    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.arc(cx, cy, baseR * (0.72 + i * 0.32), 0, TAU);
      ctx.strokeStyle = i === 1 ? 'rgba(255, 208, 138, 0.50)' : 'rgba(164, 248, 226, 0.45)';
      ctx.lineWidth = i === 0 ? 2.2 : 1.3;
      ctx.stroke();
    }
  }

  function drawModeNeuralIA(ctx, dt, audioEnergy) {
    const bg = ctx.createLinearGradient(0, 0, width, height);
    bg.addColorStop(0, '#092338');
    bg.addColorStop(0.55, '#0D3E52');
    bg.addColorStop(1, '#0F4D47');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);

    const px = pointer.x * width;
    const py = pointer.y * height;

    for (let i = 0; i < neuralNodes.length; i++) {
      const n = neuralNodes[i];
      if (!reducedMotion && dt > 0) {
        n.x += n.vx * dt;
        n.y += n.vy * dt;
        if (n.x < 0.04 || n.x > 0.96) n.vx *= -1;
        if (n.y < 0.08 || n.y > 0.92) n.vy *= -1;
      }
      n.sx = n.x * width;
      n.sy = n.y * height;
    }

    const maxDist = Math.min(width, height) * 0.42;
    for (let i = 0; i < neuralNodes.length; i++) {
      const a = neuralNodes[i];
      for (let j = i + 1; j < neuralNodes.length; j++) {
        const b = neuralNodes[j];
        const d = Math.hypot(a.sx - b.sx, a.sy - b.sy);
        if (d < maxDist) {
          const alpha = (1 - d / maxDist) * (0.42 + audioEnergy * 0.25);
          ctx.strokeStyle = `rgba(138, 229, 255, ${alpha.toFixed(3)})`;
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(a.sx, a.sy);
          ctx.lineTo(b.sx, b.sy);
          ctx.stroke();
        }
      }
      if (pointer.active) {
        const dp = Math.hypot(a.sx - px, a.sy - py);
        if (dp < maxDist * 1.1) {
          const alpha = (1 - dp / (maxDist * 1.1)) * 0.65;
          ctx.strokeStyle = `rgba(255, 208, 138, ${alpha.toFixed(3)})`;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(a.sx, a.sy);
          ctx.lineTo(px, py);
          ctx.stroke();
        }
      }
    }

    for (let i = 0; i < neuralNodes.length; i++) {
      const n = neuralNodes[i];
      const glow = 0.6 + 0.4 * Math.sin(elapsed * 2.2 + n.phase);
      ctx.fillStyle = i % 4 === 0 ? `rgba(255, 208, 138, ${glow.toFixed(2)})` : `rgba(123, 243, 211, ${glow.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(n.sx, n.sy, n.r + audioEnergy * 2.4, 0, TAU);
      ctx.fill();
    }
  }

  function drawModeCosmosAstral(ctx, audioEnergy) {
    const cx = width * 0.5;
    const cy = height * 0.52;
    const bg = ctx.createRadialGradient(cx, cy, 12, cx, cy, Math.max(width, height) * 0.72);
    bg.addColorStop(0, '#16465C');
    bg.addColorStop(0.55, '#0F2E46');
    bg.addColorStop(1, '#091B2C');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);

    for (let i = 0; i < astralStars.length; i++) {
      const s = astralStars[i];
      const a = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(elapsed * s.speed + s.phase));
      ctx.fillStyle = i % 3 === 0 ? `rgba(255, 214, 146, ${a.toFixed(2)})` : `rgba(220, 248, 255, ${(a * 0.8).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(s.x * width, s.y * height, s.r, 0, TAU);
      ctx.fill();
    }

    const rx = Math.min(width * 0.34, 190);
    const ry = Math.min(height * 0.32, 78);
    ctx.save();
    ctx.translate(cx, cy);
    for (let k = 0; k < 3; k++) {
      ctx.save();
      ctx.rotate(-0.28 + k * 0.32 + elapsed * (0.08 * (k === 1 ? -1 : 1)));
      ctx.strokeStyle = k === 1 ? 'rgba(255, 208, 138, 0.50)' : 'rgba(138, 229, 255, 0.36)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(0, 0, rx * (0.72 + k * 0.16), ry * (0.70 + k * 0.14), 0, 0, TAU);
      ctx.stroke();

      const orbA = elapsed * (0.65 + k * 0.22) + k * 2.1;
      const ox = Math.cos(orbA) * rx * (0.72 + k * 0.16);
      const oy = Math.sin(orbA) * ry * (0.70 + k * 0.14);
      ctx.fillStyle = k === 1 ? '#FFD08A' : '#7BF3D3';
      ctx.beginPath();
      ctx.arc(ox, oy, 4.2 + audioEnergy * 2.5, 0, TAU);
      ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = '#FFE4B0';
    ctx.beginPath();
    ctx.arc(0, 0, 9 + audioEnergy * 5, 0, TAU);
    ctx.fill();
    ctx.restore();
  }

  function drawModeEnergiaSolar(ctx, audioEnergy) {
    const cx = width * 0.5;
    const cy = height * 0.60;
    const bg = ctx.createLinearGradient(0, 0, width, height);
    bg.addColorStop(0, '#1B4A4A');
    bg.addColorStop(0.55, '#683D28');
    bg.addColorStop(1, '#203E3A');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);

    const sunR = Math.min(width, height) * 0.28 * (1 + Math.sin(elapsed * 1.4) * 0.05 + audioEnergy * 0.12);
    const glow = ctx.createRadialGradient(cx, cy, 8, cx, cy, sunR * 2.4);
    glow.addColorStop(0, 'rgba(255, 224, 152, 0.72)');
    glow.addColorStop(0.45, 'rgba(242, 138, 76, 0.32)');
    glow.addColorStop(1, 'rgba(32, 62, 58, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, cy, sunR * 2.4, 0, TAU);
    ctx.fill();

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(elapsed * 0.12);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU;
      ctx.strokeStyle = i % 2 === 0 ? 'rgba(255, 224, 152, 0.36)' : 'rgba(123, 243, 211, 0.28)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * sunR * 0.55, Math.sin(a) * sunR * 0.55);
      ctx.lineTo(Math.cos(a) * sunR * 1.55, Math.sin(a) * sunR * 1.55);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawInteractiveOverlays(ctx, dt) {
    for (let i = ripples.length - 1; i >= 0; i--) {
      const rp = ripples[i];
      if (!reducedMotion && dt > 0) {
        rp.r += dt * 135;
        rp.alpha -= dt * 0.85;
      }
      if (rp.alpha <= 0 || rp.r > rp.maxR) {
        ripples.splice(i, 1);
        continue;
      }
      ctx.strokeStyle = `rgba(123, 243, 211, ${(rp.alpha * 0.72).toFixed(3)})`;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(rp.x, rp.y, rp.r, 0, TAU);
      ctx.stroke();
    }

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      if (!reducedMotion && dt > 0) {
        p.life -= dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vx *= 0.97;
        p.vy *= 0.97;
      }
      if (p.life <= 0) {
        particles.splice(i, 1);
        continue;
      }
      const alpha = Math.max(0, Math.min(1, p.life / p.maxLife));
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r * (0.45 + alpha * 0.55), 0, TAU);
      ctx.fill();
      ctx.restore();
    }

    // Palabras motivadoras flotantes con entrada rápida 0.65->1.0 y alto contraste (DEF-04, DEF-10)
    const isCompact = height < 160;
    const fontSize = isCompact ? 13 : 15;
    const boxH = isCompact ? 28 : 32;
    ctx.save();
    ctx.font = `700 ${fontSize}px "Plus Jakarta Sans", "Segoe UI", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (let i = floatingWords.length - 1; i >= 0; i--) {
      const fw = floatingWords[i];
      if (!reducedMotion && dt > 0) {
        fw.life -= dt;
        fw.y -= dt * (isCompact ? 14 : 22);
      }
      if (fw.life <= 0) {
        floatingWords.splice(i, 1);
        continue;
      }
      const progress = 1 - fw.life / fw.maxLife;
      const alpha = reducedMotion
        ? 0.98
        : (progress < 0.08 ? 0.65 + (progress / 0.08) * 0.35 : Math.max(0, 1 - Math.max(0, progress - 0.62) / 0.38));

      const padX = isCompact ? 12 : 14;
      const tw = Math.min(width - 24, ctx.measureText(fw.text).width + padX * 2);
      const bx = Math.max(10, Math.min(width - tw - 10, fw.x - tw / 2));
      const by = Math.max(8, Math.min(height - boxH - 8, fw.y - boxH / 2));

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = 'rgba(7, 29, 26, 0.94)';
      ctx.strokeStyle = 'rgba(123, 243, 211, 0.85)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(bx, by, tw, boxH, boxH / 2);
      else ctx.rect(bx, by, tw, boxH);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#FFFFFF';
      ctx.fillText(fw.text, bx + tw / 2, by + boxH / 2 + 0.5, tw - 14);
      ctx.restore();
    }
    ctx.restore();

    if (ritualPulse.active && ritualPulse.label) {
      ctx.save();
      ctx.font = '700 15px "Outfit", "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText(ritualPulse.label, width * 0.5, height * 0.52);
      ctx.restore();
    }
  }

  function renderFrame(dt) {
    if (!stageCtx) return;
    renderCount += 1;
    const energy = window.MileAudio ? window.MileAudio.getEnergy() : 0;

    if (currentMode === 'neural_ia') {
      drawModeNeuralIA(stageCtx, dt, energy);
    } else if (currentMode === 'cosmos_astral') {
      drawModeCosmosAstral(stageCtx, energy);
    } else if (currentMode === 'energia_solar') {
      drawModeEnergiaSolar(stageCtx, energy);
    } else {
      drawModeBioAurora(stageCtx, energy);
    }
    drawInteractiveOverlays(stageCtx, dt);
  }

  function renderSingleFrame() {
    renderFrame(0);
  }

  function loop(ts) {
    if (reducedMotion) {
      rafId = null;
      return;
    }
    rafId = window.requestAnimationFrame(loop);
    if (document.hidden) {
      lastTime = ts;
      return;
    }
    const dt = lastTime ? Math.min(0.05, (ts - lastTime) / 1000) : 0.016;
    lastTime = ts;
    elapsed += dt;
    renderFrame(dt);
  }

  function startLoop() {
    if (reducedMotion || rafId) return;
    lastTime = 0;
    rafId = window.requestAnimationFrame(loop);
  }

  function stopLoop() {
    if (rafId) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  function init(opts) {
    bgCanvas = opts && opts.bgCanvas;
    stageCanvas = opts && opts.stageCanvas;
    onPhraseCallback = opts && opts.onPhrase;
    bgCtx = bgCanvas ? bgCanvas.getContext('2d') : null;
    stageCtx = stageCanvas ? stageCanvas.getContext('2d') : null;

    const mq = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)');
    reducedMotion = Boolean(mq && mq.matches);
    if (mq && mq.addEventListener) {
      mq.addEventListener('change', (ev) => {
        reducedMotion = Boolean(ev.matches);
        if (reducedMotion) {
          stopLoop();
          renderSingleFrame();
        } else {
          startLoop();
        }
      });
    }

    seedProceduralElements();
    resizeAll();

    if (stageCanvas) {
      stageCanvas.addEventListener('pointerdown', (ev) => {
        const rect = stageCanvas.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const nx = (ev.clientX - rect.left) / rect.width;
        const ny = (ev.clientY - rect.top) / rect.height;
        pointer.x = nx;
        pointer.y = ny;
        pointer.active = true;
        triggerAt(nx, ny);
      });
      stageCanvas.addEventListener('pointermove', (ev) => {
        const rect = stageCanvas.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        pointer.x = (ev.clientX - rect.left) / rect.width;
        pointer.y = (ev.clientY - rect.top) / rect.height;
        pointer.active = true;
      });
      stageCanvas.addEventListener('pointerleave', () => {
        pointer.active = false;
      });
      stageCanvas.addEventListener('keydown', (ev) => {
        if (ev.key === 'Enter' || ev.key === ' ') {
          ev.preventDefault();
          triggerCenter();
        }
      });
    }

    window.addEventListener('resize', resizeAll);
    // Solo pausar loop cuando la página entra realmente en bfcache (ev.persisted === true, DEF-02)
    window.addEventListener('pagehide', (ev) => {
      if (ev && ev.persisted) stopLoop();
    });
    window.addEventListener('pageshow', () => {
      if (!reducedMotion && !document.hidden) startLoop();
      else renderSingleFrame();
    });
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && !reducedMotion) startLoop();
    });

    if (reducedMotion) {
      renderSingleFrame();
    } else {
      startLoop();
    }
  }

  return {
    MODES,
    init,
    setMode: (id) => {
      if (MODES.some((m) => m.id === id)) {
        currentMode = id;
        ensureRunningOrDraw();
      }
    },
    getMode: () => currentMode,
    setTouchSound: (on) => { touchSoundEnabled = Boolean(on); },
    isTouchSound: () => touchSoundEnabled,
    setRitualPulse: (st) => {
      ritualPulse = Object.assign({ active: false, phase: 'idle', label: '', scale: 1.0, progress: 0 }, st || {});
      ensureRunningOrDraw();
    },
    triggerAt,
    triggerCenter,
    getFloatingCount: () => floatingWords.length,
    getParticleCount: () => particles.length,
    getRenderCount: () => renderCount,
    isReducedMotion: () => reducedMotion,
    exportSnapshotCanvas: () => stageCanvas
  };
})();
