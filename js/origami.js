/* Lienzo de Porcelana Kintsugi + Esculturas SVG de Origami (Grulla, Loto, Mariposa) */
window.MileOrigami = (function () {
  const MAX_PARTICLES = 220;
  const LEAF_COUNT = 16;

  let canvas = null;
  let c2d = null;
  let width = 1280;
  let height = 800;
  let dpr = 1;
  let rafId = null;
  let paused = false;
  let frameCount = 0;
  let time = 0;
  let paperTile = null;
  let paperPattern = null;
  let warmGrad = null;
  let reducedMotion = false;

  const leaves = [];
  const particles = [];

  function initPaperTile() {
    const tile = document.createElement('canvas');
    tile.width = 160;
    tile.height = 160;
    const tx = tile.getContext('2d');
    tx.fillStyle = '#FBF6EE';
    tx.fillRect(0, 0, 160, 160);
    // Fibras washi sutiles
    for (let i = 0; i < 65; i++) {
      tx.strokeStyle = i % 3 === 0 ? 'rgba(198,146,58,0.06)' : 'rgba(120,88,64,0.045)';
      tx.lineWidth = 0.8 + (i % 2) * 0.4;
      const x = (i * 37) % 160;
      const y = (i * 53) % 160;
      tx.beginPath();
      tx.moveTo(x, y);
      tx.lineTo(x + 14 + (i % 10), y + ((i % 7) - 3) * 2);
      tx.stroke();
    }
    paperTile = tile;
    if (c2d) paperPattern = c2d.createPattern(paperTile, 'repeat');
  }

  function seedLeaves() {
    leaves.length = 0;
    const colors = ['#C8664B', '#C6923A', '#D8A26A', '#6D7B5E', '#A84B37'];
    for (let i = 0; i < LEAF_COUNT; i++) {
      leaves.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: 8 + Math.random() * 14,
        vy: 14 + Math.random() * 16,
        size: 7 + Math.random() * 8,
        angle: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.018,
        color: colors[i % colors.length],
        alpha: 0.22 + Math.random() * 0.24
      });
    }
  }

  function resize() {
    if (!canvas) return;
    dpr = Math.min(1.5, window.devicePixelRatio || 1);
    width = Math.max(320, window.innerWidth || 1280);
    height = Math.max(320, window.innerHeight || 800);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    if (c2d) {
      c2d.setTransform(dpr, 0, 0, dpr, 0, 0);
      warmGrad = c2d.createRadialGradient(
        width * 0.5, height * 0.35, 30,
        width * 0.5, height * 0.5, Math.max(width, height) * 0.72
      );
      warmGrad.addColorStop(0, 'rgba(255,252,246,0.45)');
      warmGrad.addColorStop(0.65, 'rgba(243,233,218,0.32)');
      warmGrad.addColorStop(1, 'rgba(216,183,150,0.28)');
    }
    if (reducedMotion && c2d) renderFrame(true);
  }

  function burstAt(x, y, count) {
    const qty = Math.min(28, count || 18);
    const palette = ['#E0B462', '#C6923A', '#B85038', '#FBF6EE', '#7B2D38'];
    for (let i = 0; i < qty; i++) {
      const ang = (Math.PI * 2 * i) / qty + (Math.random() - 0.5) * 0.35;
      const spd = 0.7 + Math.random() * 2.6;
      particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 0.4,
        size: 2.5 + Math.random() * 4.5,
        rot: Math.random() * Math.PI,
        life: 1.0,
        decay: 0.014 + Math.random() * 0.012,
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
      x,
      y,
      vx: (Math.random() - 0.5) * 0.9,
      vy: -0.4 - Math.random() * 0.9,
      size: 2 + Math.random() * 3,
      rot: Math.random() * Math.PI,
      life: 0.85,
      decay: 0.022,
      color: Math.random() > 0.35 ? '#E0B462' : '#C8664B'
    });
  }

  function drawKintsugiVeins(energy) {
    const glowAlpha = 0.24 + energy * 0.38;
    const lw = 1.6 + energy * 1.6;
    c2d.save();
    c2d.lineCap = 'round';
    c2d.lineJoin = 'round';

    const veins = [
      [[0, height * 0.22], [width * 0.16, height * 0.30], [width * 0.29, height * 0.24], [width * 0.41, height * 0.38]],
      [[width, height * 0.18], [width * 0.84, height * 0.26], [width * 0.72, height * 0.41], [width * 0.88, height * 0.58]],
      [[width * 0.08, height], [width * 0.22, height * 0.82], [width * 0.36, height * 0.86], [width * 0.54, height * 0.72]],
      [[width * 0.92, height], [width * 0.79, height * 0.86], [width * 0.65, height * 0.79]]
    ];

    for (const v of veins) {
      c2d.beginPath();
      v.forEach((pt, idx) => {
        if (idx === 0) c2d.moveTo(pt[0], pt[1]);
        else c2d.lineTo(pt[0], pt[1]);
      });
      c2d.strokeStyle = `rgba(198,146,58,${glowAlpha * 0.55})`;
      c2d.lineWidth = lw * 2.3;
      c2d.stroke();

      c2d.strokeStyle = `rgba(224,180,98,${Math.min(0.85, glowAlpha + 0.18)})`;
      c2d.lineWidth = lw * 0.85;
      c2d.stroke();
    }
    c2d.restore();
  }

  function drawLeaves(energy) {
    const breezeBoost = 1 + energy * 1.4;
    for (const lf of leaves) {
      lf.x += (lf.vx * breezeBoost + Math.sin(time * 0.9 + lf.angle) * 6) * 0.016;
      lf.y += lf.vy * 0.016;
      lf.angle += lf.spin;
      if (lf.y > height + 30) {
        lf.y = -20;
        lf.x = Math.random() * width;
      }
      if (lf.x > width + 30) lf.x = -20;

      c2d.save();
      c2d.translate(lf.x, lf.y);
      c2d.rotate(lf.angle);
      c2d.globalAlpha = lf.alpha;
      c2d.fillStyle = lf.color;
      // Hoja geométrica de origami (diamante facetado)
      c2d.beginPath();
      c2d.moveTo(0, -lf.size);
      c2d.lineTo(lf.size * 0.65, 0);
      c2d.lineTo(0, lf.size * 0.85);
      c2d.lineTo(-lf.size * 0.65, 0);
      c2d.closePath();
      c2d.fill();
      c2d.strokeStyle = 'rgba(255,250,240,0.55)';
      c2d.lineWidth = 0.8;
      c2d.beginPath();
      c2d.moveTo(0, -lf.size);
      c2d.lineTo(0, lf.size * 0.85);
      c2d.stroke();
      c2d.restore();
    }
  }

  function drawParticles() {
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.02;
      p.rot += 0.04;
      p.life -= p.decay;
      if (p.life <= 0) {
        particles.splice(i, 1);
        continue;
      }
      c2d.save();
      c2d.translate(p.x, p.y);
      c2d.rotate(p.rot);
      c2d.globalAlpha = Math.max(0, p.life);
      c2d.fillStyle = p.color;
      c2d.beginPath();
      c2d.moveTo(0, -p.size);
      c2d.lineTo(p.size * 0.65, 0);
      c2d.lineTo(0, p.size);
      c2d.lineTo(-p.size * 0.65, 0);
      c2d.closePath();
      c2d.fill();
      c2d.restore();
    }
  }

  function renderFrame(singleShot) {
    if (!c2d || (paused && !singleShot)) return;
    frameCount += 1;
    time += 0.016;
    const energy = window.MileAudio ? window.MileAudio.getEnergy() : 0;

    c2d.fillStyle = paperPattern || '#FBF6EE';
    c2d.fillRect(0, 0, width, height);

    if (warmGrad) {
      c2d.fillStyle = warmGrad;
      c2d.fillRect(0, 0, width, height);
    }

    drawKintsugiVeins(energy);
    drawLeaves(energy);
    drawParticles();

    if (!singleShot && !reducedMotion && !paused) {
      rafId = window.requestAnimationFrame(() => renderFrame(false));
    }
  }

  function startLoop() {
    paused = false;
    if (rafId !== null) window.cancelAnimationFrame(rafId);
    if (reducedMotion) {
      rafId = null;
      renderFrame(true);
      return;
    }
    rafId = window.requestAnimationFrame(() => renderFrame(false));
  }

  function pauseLoop() {
    paused = true;
    if (rafId !== null) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  function resumeLoop() {
    if (paused) startLoop();
  }

  function init(canvasEl) {
    canvas = canvasEl;
    if (!canvas) return;
    c2d = canvas.getContext('2d');
    if (!c2d) return;
    reducedMotion = Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    initPaperTile();
    resize();
    seedLeaves();
    window.addEventListener('resize', resize);
    startLoop();
  }

  /* Renderizador SVG limpio con createElementNS para Grulla, Loto y Mariposa */
  function renderFigureSvg(host, figureId, foldStep) {
    if (!host || !window.MileData) return;
    const NS = 'http://www.w3.org/2000/svg';
    const fig = window.MileData.FIGURES.find((f) => f.id === figureId) || window.MileData.FIGURES[0];
    const step = Math.max(1, Math.min(5, Number(foldStep) || 1));

    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 100 100');
    svg.setAttribute('class', 'origami-svg');
    svg.setAttribute('aria-hidden', 'true');

    // Halo de porcelana y aro dorado de costura
    const ringOuter = document.createElementNS(NS, 'circle');
    ringOuter.setAttribute('cx', '50');
    ringOuter.setAttribute('cy', '50');
    ringOuter.setAttribute('r', '45');
    ringOuter.setAttribute('fill', 'rgba(255,252,246,0.52)');
    ringOuter.setAttribute('stroke', 'rgba(198,146,58,0.34)');
    ringOuter.setAttribute('stroke-width', '0.7');
    svg.appendChild(ringOuter);

    const ringStitch = document.createElementNS(NS, 'circle');
    ringStitch.setAttribute('cx', '50');
    ringStitch.setAttribute('cy', '50');
    ringStitch.setAttribute('r', '41');
    ringStitch.setAttribute('fill', 'none');
    ringStitch.setAttribute('stroke', 'rgba(184,80,56,0.30)');
    ringStitch.setAttribute('stroke-width', '0.6');
    ringStitch.setAttribute('stroke-dasharray', '1.8 2.2');
    svg.appendChild(ringStitch);

    // Facetas de papel
    for (const f of fig.facets) {
      const poly = document.createElementNS(NS, 'polygon');
      poly.setAttribute('points', f.pts.map((p) => `${p[0]},${p[1]}`).join(' '));
      poly.setAttribute('fill', f.fill);
      poly.setAttribute('stroke', f.stroke);
      poly.setAttribute('stroke-width', '0.75');
      poly.setAttribute('stroke-linejoin', 'round');
      poly.setAttribute('class', f.foldAt <= step ? 'origami-facet is-open' : 'origami-facet is-folded');
      svg.appendChild(poly);
    }

    // Hilos dorados Kintsugi / puntada de costura acoplados al pliegue activo
    for (const st of fig.stitches) {
      const pts = Array.isArray(st) ? st : st.pts;
      const foldAt = Array.isArray(st) ? 1 : (st.foldAt || 1);
      const pl = document.createElementNS(NS, 'polyline');
      pl.setAttribute('points', pts.map((p) => `${p[0]},${p[1]}`).join(' '));
      pl.setAttribute('fill', 'none');
      pl.setAttribute('stroke', '#C6923A');
      pl.setAttribute('stroke-width', '0.9');
      pl.setAttribute('stroke-linecap', 'round');
      pl.setAttribute('class', foldAt <= step ? 'origami-stitch is-open' : 'origami-stitch is-folded');
      svg.appendChild(pl);
    }

    // Nodos dorados acoplados al pliegue activo
    for (const ndObj of fig.goldNodes) {
      const nd = Array.isArray(ndObj) ? ndObj : ndObj.pt;
      const foldAt = Array.isArray(ndObj) ? 1 : (ndObj.foldAt || 1);
      const c = document.createElementNS(NS, 'circle');
      c.setAttribute('cx', String(nd[0]));
      c.setAttribute('cy', String(nd[1]));
      c.setAttribute('r', '1.5');
      c.setAttribute('fill', '#E0B462');
      c.setAttribute('stroke', '#7B4E24');
      c.setAttribute('stroke-width', '0.45');
      c.setAttribute('class', foldAt <= step ? 'origami-node is-open' : 'origami-node is-folded');
      svg.appendChild(c);
    }

    host.replaceChildren(svg);
    host.dataset.figure = fig.id;
    host.dataset.fold = String(step);
    host.classList.remove('is-unfolding');
    void host.offsetWidth;
    host.classList.add('is-unfolding');
  }

  return {
    init,
    burstAt,
    spawnPointerSpark,
    pauseLoop,
    resumeLoop,
    renderFigureSvg,
    getFrameCount: () => frameCount,
    getParticleCount: () => particles.length
  };
})();
