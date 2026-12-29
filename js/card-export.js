/* Exportador nativo de Postales WhatsApp (1080×1920 y 1080×1080) */
window.MileCardExport = (function () {
  let renderToken = 0;

  function loadImage(src) {
    return new Promise((resolve) => {
      if (!src) return resolve(null);
      const img = new Image();
      if (/^https?:/i.test(src)) {
        img.crossOrigin = 'anonymous';
      }
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = src;
    });
  }

  function wrapLines(ctx, text, maxWidth) {
    const words = String(text || '').split(/\s+/).filter(Boolean);
    const lines = [];
    let current = '';
    for (const word of words) {
      const test = current ? `${current} ${word}` : word;
      if (ctx.measureText(test).width > maxWidth && current) {
        lines.push(current);
        current = word;
      } else {
        current = test;
      }
    }
    if (current) lines.push(current);
    return lines;
  }

  function drawOrigamiVector(ctx, figure, cx, cy, size) {
    const half = size / 2;
    const tx = (px) => cx - half + (px / 100) * size;
    const ty = (py) => cy - half + (py / 100) * size;

    ctx.save();
    ctx.shadowColor = 'rgba(43,27,23,0.12)';
    ctx.shadowBlur = size * 0.06;
    ctx.shadowOffsetY = size * 0.03;

    // Halo de porcelana
    ctx.beginPath();
    ctx.arc(cx, cy, size * 0.48, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,252,246,0.72)';
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;
    ctx.strokeStyle = 'rgba(198,146,58,0.42)';
    ctx.lineWidth = Math.max(2, size * 0.008);
    ctx.stroke();

    // Facetas
    for (const f of figure.facets) {
      ctx.beginPath();
      f.pts.forEach((p, i) => {
        if (i === 0) ctx.moveTo(tx(p[0]), ty(p[1]));
        else ctx.lineTo(tx(p[0]), ty(p[1]));
      });
      ctx.closePath();
      ctx.fillStyle = f.fill;
      ctx.fill();
      ctx.strokeStyle = f.stroke;
      ctx.lineWidth = Math.max(1.5, size * 0.006);
      ctx.lineJoin = 'round';
      ctx.stroke();
    }

    // Hilos dorados
    ctx.setLineDash([size * 0.022, size * 0.018]);
    ctx.strokeStyle = '#C6923A';
    ctx.lineWidth = Math.max(2, size * 0.008);
    for (const st of figure.stitches) {
      const sPts = Array.isArray(st) ? st : st.pts;
      ctx.beginPath();
      sPts.forEach((p, i) => {
        if (i === 0) ctx.moveTo(tx(p[0]), ty(p[1]));
        else ctx.lineTo(tx(p[0]), ty(p[1]));
      });
      ctx.stroke();
    }
    ctx.setLineDash([]);

    // Nodos
    for (const ndObj of figure.goldNodes) {
      const nd = Array.isArray(ndObj) ? ndObj : ndObj.pt;
      ctx.beginPath();
      ctx.arc(tx(nd[0]), ty(nd[1]), size * 0.018, 0, Math.PI * 2);
      ctx.fillStyle = '#E0B462';
      ctx.fill();
      ctx.strokeStyle = '#7B4E24';
      ctx.lineWidth = 1.8;
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawFrame(ctx, w, h, frameStyle) {
    const pad = 42;
    ctx.save();
    if (frameStyle === 'costura') {
      ctx.strokeStyle = '#9E3E28';
      ctx.lineWidth = 3;
      ctx.strokeRect(pad, pad, w - pad * 2, h - pad * 2);
      ctx.setLineDash([16, 12]);
      ctx.strokeStyle = '#C6923A';
      ctx.lineWidth = 4;
      ctx.strokeRect(pad + 18, pad + 18, w - (pad + 18) * 2, h - (pad + 18) * 2);
      ctx.setLineDash([]);
    } else if (frameStyle === 'loto') {
      ctx.strokeStyle = 'rgba(198,146,58,0.85)';
      ctx.lineWidth = 4;
      ctx.strokeRect(pad, pad, w - pad * 2, h - pad * 2);
      const r = 30;
      const corners = [[pad, pad], [w - pad, pad], [pad, h - pad], [w - pad, h - pad]];
      for (const [x, y] of corners) {
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fillStyle = '#FBF6EE';
        ctx.fill();
        ctx.strokeStyle = '#732732';
        ctx.lineWidth = 3;
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(x, y - 10);
        ctx.lineTo(x + 8, y);
        ctx.lineTo(x, y + 10);
        ctx.lineTo(x - 8, y);
        ctx.closePath();
        ctx.fillStyle = '#C6923A';
        ctx.fill();
      }
    } else {
      // Oro Kintsugi
      ctx.strokeStyle = '#C6923A';
      ctx.lineWidth = 5;
      ctx.strokeRect(pad, pad, w - pad * 2, h - pad * 2);
      ctx.strokeStyle = 'rgba(123,45,56,0.48)';
      ctx.lineWidth = 2;
      ctx.strokeRect(pad + 14, pad + 14, w - (pad + 14) * 2, h - (pad + 14) * 2);
    }
    ctx.restore();
  }

  function drawKintsugiCardVeins(ctx, w, h) {
    // Filigrana dorada contenida estrictamente en el margen exterior (nunca cruza el marco ni el texto)
    ctx.save();
    ctx.strokeStyle = 'rgba(182,130,46,0.55)';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 26); ctx.lineTo(36, 14);
    ctx.moveTo(w, 26); ctx.lineTo(w - 36, 14);
    ctx.moveTo(0, h - 26); ctx.lineTo(36, h - 14);
    ctx.moveTo(w, h - 26); ctx.lineTo(w - 36, h - 14);
    ctx.stroke();
    ctx.restore();
  }

  async function renderCard(canvas, opts) {
    if (!canvas || !window.MileData) return false;
    const token = ++renderToken;
    const isSquare = opts.format === '1x1';
    const w = 1080;
    const h = isSquare ? 1080 : 1920;
    const fig = window.MileData.FIGURES.find((f) => f.id === opts.figureId) || window.MileData.FIGURES[0];
    const photoImg = opts.includePhoto && opts.photoSrc ? await loadImage(opts.photoSrc) : null;
    if (token !== renderToken) return false;

    canvas.width = w;
    canvas.height = h;
    canvas.style.aspectRatio = isSquare ? '1 / 1' : '9 / 16';
    canvas.style.width = isSquare ? 'min(100%, 340px)' : 'min(100%, 230px)';
    canvas.style.height = 'auto';
    const ctx = canvas.getContext('2d');

    // Fondo porcelana cálida
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#FFFDF8');
    grad.addColorStop(0.52, '#F5EBDC');
    grad.addColorStop(1, '#EBDAC3');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    drawKintsugiCardVeins(ctx, w, h);
    drawFrame(ctx, w, h, opts.frameStyle || 'oro');

    // Cabecera
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillStyle = '#724D12';
    ctx.font = '700 28px "Plus Jakarta Sans", "Segoe UI", sans-serif';
    ctx.fillText('ORIGAMI DE PORCELANA Y ORO', w / 2, isSquare ? 88 : 140);

    ctx.fillStyle = '#2B1B17';
    ctx.font = `600 ${isSquare ? 78 : 104}px "Cormorant Garamond", "Georgia", serif`;
    ctx.fillText('JAMILE', w / 2, isSquare ? 132 : 196);

    ctx.fillStyle = '#732732';
    ctx.font = `italic 600 ${isSquare ? 36 : 44}px "Cormorant Garamond", "Georgia", serif`;
    ctx.fillText('Mi hermanita Mile · Fuerza Callada, Manos de Oro', w / 2, isSquare ? 216 : 312);

    // Escultura de origami o medallón con foto
    const centerY = isSquare ? 445 : 700;
    if (photoImg) {
      const r = isSquare ? 138 : 196;
      ctx.save();
      ctx.beginPath();
      ctx.arc(w / 2, centerY, r + 14, 0, Math.PI * 2);
      ctx.fillStyle = '#C6923A';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(w / 2, centerY, r, 0, Math.PI * 2);
      ctx.clip();
      const aspect = photoImg.width / photoImg.height;
      let dw = r * 2;
      let dh = r * 2;
      if (aspect > 1) dw = dh * aspect;
      else dh = dw / aspect;
      ctx.drawImage(photoImg, w / 2 - dw / 2, centerY - dh / 2, dw, dh);
      ctx.restore();

      // Pequeña figura de origami debajo/esquina del medallón
      drawOrigamiVector(ctx, fig, w / 2 + r * 0.72, centerY + r * 0.68, isSquare ? 116 : 154);
    } else {
      drawOrigamiVector(ctx, fig, w / 2, centerY, isSquare ? 320 : 470);
    }

    // Frase dinámica ajustada para jamás tocar el pie
    const footY = isSquare ? h - 135 : h - 220;
    const textTopY = isSquare ? 650 : 1030;
    const maxTextH = Math.max(120, footY - textTopY - 40);
    const quoteText = `“${String(opts.quoteText || '').trim()}”`;
    let fontSize = isSquare ? 42 : 54;
    let lines = [];
    let lineH = 0;

    while (fontSize >= 24) {
      ctx.font = `italic 600 ${fontSize}px "Cormorant Garamond", "Georgia", serif`;
      lines = wrapLines(ctx, quoteText, w - 180);
      lineH = fontSize * 1.28;
      if (lines.length * lineH <= maxTextH) break;
      fontSize -= 2;
    }

    const totalH = lines.length * lineH;
    let y = textTopY + Math.max(0, (maxTextH - totalH) / 2);
    ctx.fillStyle = '#2B1B17';
    for (const line of lines) {
      ctx.fillText(line, w / 2, y);
      y += lineH;
    }

    // Línea dorada + firma
    ctx.strokeStyle = 'rgba(198,146,58,0.65)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(w * 0.30, footY - 18);
    ctx.lineTo(w * 0.70, footY - 18);
    ctx.stroke();

    ctx.fillStyle = '#732732';
    ctx.font = `600 ${isSquare ? 26 : 32}px "Plus Jakarta Sans", "Segoe UI", sans-serif`;
    ctx.fillText('Con todo mi cariño · Tu hermano Raed', w / 2, footY);

    ctx.fillStyle = '#724D12';
    ctx.font = `600 ${isSquare ? 20 : 24}px "Plus Jakarta Sans", "Segoe UI", sans-serif`;
    ctx.fillText(`${fig.name} · Origami de Porcelana y Oro`, w / 2, footY + (isSquare ? 36 : 46));
    return true;
  }

  function downloadCanvas(canvas, filename) {
    if (!canvas) return;
    canvas.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename || 'Postal_Jamile_Mile.png';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1500);
    }, 'image/png');
  }

  async function shareOrDownload(canvas, filename) {
    if (!canvas) return { ok: false };
    const blob = await new Promise((res) => canvas.toBlob(res, 'image/png'));
    if (!blob) return { ok: false };
    const file = new File([blob], filename || 'Postal_Jamile_Mile.png', { type: 'image/png' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({
          title: 'Para Jamile (mi hermanita Mile)',
          text: 'Postal de porcelana y origami de tu hermano Raed.',
          files: [file]
        });
        return { ok: true, mode: 'share' };
      } catch (err) {
        if (err && err.name === 'AbortError') {
          return { ok: false, mode: 'cancel' };
        }
        downloadCanvas(canvas, filename);
        return { ok: true, mode: 'download' };
      }
    }
    downloadCanvas(canvas, filename);
    return { ok: true, mode: 'download' };
  }

  return {
    renderCard,
    downloadCanvas,
    shareOrDownload
  };
})();
