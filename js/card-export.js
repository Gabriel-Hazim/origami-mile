/* Exportador nativo de Postales Modernas HD (1080×1920 y 1080×1080) — JAMILE NOVA */
window.MileCardExport = (function () {
  let renderToken = 0;

  function loadImage(src) {
    return new Promise((resolve) => {
      if (!src) return resolve(null);
      const img = new Image();
      if (/^https?:/i.test(src)) img.crossOrigin = 'anonymous';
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

  function drawBioEmblem(ctx, cx, cy, r, style) {
    ctx.save();
    const glow = ctx.createRadialGradient(cx, cy, r * 0.1, cx, cy, r * 1.45);
    if (style === 'solar') {
      glow.addColorStop(0, 'rgba(224, 122, 72, 0.36)');
      glow.addColorStop(0.55, 'rgba(240, 184, 96, 0.18)');
      glow.addColorStop(1, 'rgba(255, 255, 255, 0)');
    } else {
      glow.addColorStop(0, 'rgba(10, 140, 115, 0.34)');
      glow.addColorStop(0.55, 'rgba(10, 118, 150, 0.16)');
      glow.addColorStop(1, 'rgba(255, 255, 255, 0)');
    }
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, cy, r * 1.45, 0, Math.PI * 2);
    ctx.fill();

    // Anillos orbitales modernos
    ctx.strokeStyle = style === 'solar' ? 'rgba(194, 83, 34, 0.55)' : 'rgba(10, 110, 92, 0.55)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();

    ctx.setLineDash([14, 12]);
    ctx.strokeStyle = style === 'solar' ? 'rgba(140, 94, 16, 0.60)' : 'rgba(10, 94, 122, 0.52)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.78, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Estrella bio-luminosa de 8 puntas
    ctx.fillStyle = style === 'solar' ? '#C25322' : '#0A6E5C';
    ctx.beginPath();
    for (let i = 0; i < 16; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 8;
      const rad = i % 2 === 0 ? r * 0.48 : r * 0.19;
      const px = cx + Math.cos(a) * rad;
      const py = cy + Math.sin(a) * rad;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.14, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawFrame(ctx, w, h, style) {
    const pad = 42;
    ctx.save();
    if (style === 'solar') {
      ctx.strokeStyle = '#C25322';
      ctx.lineWidth = 5;
      if (ctx.roundRect) {
        ctx.beginPath();
        ctx.roundRect(pad, pad, w - pad * 2, h - pad * 2, 42);
        ctx.stroke();
      } else {
        ctx.strokeRect(pad, pad, w - pad * 2, h - pad * 2);
      }
      ctx.strokeStyle = 'rgba(140, 94, 16, 0.48)';
      ctx.lineWidth = 2;
      ctx.strokeRect(pad + 18, pad + 18, w - (pad + 18) * 2, h - (pad + 18) * 2);
    } else if (style === 'cristal') {
      ctx.strokeStyle = 'rgba(10, 94, 122, 0.65)';
      ctx.lineWidth = 4;
      if (ctx.roundRect) {
        ctx.beginPath();
        ctx.roundRect(pad, pad, w - pad * 2, h - pad * 2, 54);
        ctx.stroke();
      } else {
        ctx.strokeRect(pad, pad, w - pad * 2, h - pad * 2);
      }
    } else {
      ctx.strokeStyle = '#0A6E5C';
      ctx.lineWidth = 5;
      if (ctx.roundRect) {
        ctx.beginPath();
        ctx.roundRect(pad, pad, w - pad * 2, h - pad * 2, 42);
        ctx.stroke();
      } else {
        ctx.strokeRect(pad, pad, w - pad * 2, h - pad * 2);
      }
      ctx.strokeStyle = 'rgba(10, 94, 122, 0.35)';
      ctx.lineWidth = 2;
      if (ctx.roundRect) {
        ctx.beginPath();
        ctx.roundRect(pad + 16, pad + 16, w - (pad + 16) * 2, h - (pad + 16) * 2, 30);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  async function renderCard(canvas, opts) {
    if (!canvas) return false;
    const token = ++renderToken;
    const isSquare = opts.format === '1x1';
    const style = opts.frameStyle || 'esmeralda';
    const w = 1080;
    const h = isSquare ? 1080 : 1920;
    const photoImg = opts.includePhoto && opts.photoSrc ? await loadImage(opts.photoSrc) : null;
    if (token !== renderToken) return false;

    canvas.width = w;
    canvas.height = h;
    canvas.style.aspectRatio = isSquare ? '1 / 1' : '9 / 16';
    canvas.style.width = isSquare ? 'min(100%, 340px)' : 'min(100%, 230px)';
    canvas.style.height = 'auto';
    const ctx = canvas.getContext('2d');

    // Fondo luminoso Bio-Esmeralda / Solar / Cristal
    const grad = ctx.createLinearGradient(0, 0, w, h);
    if (style === 'solar') {
      grad.addColorStop(0, '#FFFDF9');
      grad.addColorStop(0.55, '#FCF1E6');
      grad.addColorStop(1, '#EFF8F5');
    } else if (style === 'cristal') {
      grad.addColorStop(0, '#FFFFFF');
      grad.addColorStop(0.55, '#EAF5FA');
      grad.addColorStop(1, '#E8F6F1');
    } else {
      grad.addColorStop(0, '#F7FCFA');
      grad.addColorStop(0.55, '#E4F5EE');
      grad.addColorStop(1, '#F9F3EA');
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    drawFrame(ctx, w, h, style);

    // Cabecera moderna
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillStyle = style === 'solar' ? '#A84316' : '#0A6E5C';
    ctx.font = '800 26px "Plus Jakarta Sans", "Segoe UI", sans-serif';
    ctx.fillText('SALUD  ·  IA  ·  HORIZONTE 2027', w / 2, isSquare ? 88 : 140);

    ctx.fillStyle = '#0D2623';
    ctx.font = `800 ${isSquare ? 74 : 96}px "Outfit", "Plus Jakarta Sans", "Segoe UI", sans-serif`;
    ctx.fillText('JAMILE NOVA', w / 2, isSquare ? 132 : 196);

    ctx.fillStyle = style === 'solar' ? '#8C5E10' : '#0A5E7A';
    ctx.font = `700 ${isSquare ? 30 : 36}px "Plus Jakarta Sans", "Segoe UI", sans-serif`;
    ctx.fillText('Mi hermanita Mile · Vitalidad y Futuro', w / 2, isSquare ? 216 : 308);

    // Emblema o medallón con foto
    const centerY = isSquare ? 435 : 685;
    if (photoImg) {
      const r = isSquare ? 135 : 190;
      ctx.save();
      ctx.beginPath();
      ctx.arc(w / 2, centerY, r + 14, 0, Math.PI * 2);
      ctx.fillStyle = style === 'solar' ? '#C25322' : '#0A6E5C';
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
    } else {
      drawBioEmblem(ctx, w / 2, centerY, isSquare ? 138 : 210, style);
    }

    // Frase protegida contra cadena vacía (OPT-03: nunca dibuja “” vacías)
    const cleanQuote = String(opts.quoteText || '').trim();
    const displayQuote = cleanQuote
      ? `“${cleanQuote}”`
      : '“Salud firme, mente despierta y futuro de sobra para todo lo que haces tan bien.”';

    const footY = isSquare ? h - 135 : h - 220;
    const textTopY = isSquare ? 630 : 1000;
    const maxTextH = Math.max(120, footY - textTopY - 40);
    let fontSize = isSquare ? 38 : 48;
    let lines = [];
    let lineH = 0;

    while (fontSize >= 24) {
      ctx.font = `700 ${fontSize}px "Outfit", "Plus Jakarta Sans", "Segoe UI", sans-serif`;
      lines = wrapLines(ctx, displayQuote, w - 180);
      lineH = fontSize * 1.32;
      if (lines.length * lineH <= maxTextH) break;
      fontSize -= 2;
    }

    const totalH = lines.length * lineH;
    let y = textTopY + Math.max(0, (maxTextH - totalH) / 2);
    ctx.fillStyle = '#0D2623';
    for (const line of lines) {
      ctx.fillText(line, w / 2, y);
      y += lineH;
    }

    // Separador y firma de Raed
    ctx.strokeStyle = style === 'solar' ? 'rgba(194, 83, 34, 0.55)' : 'rgba(10, 110, 92, 0.55)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(w * 0.30, footY - 18);
    ctx.lineTo(w * 0.70, footY - 18);
    ctx.stroke();

    ctx.fillStyle = '#0A6E5C';
    ctx.font = `700 ${isSquare ? 26 : 32}px "Plus Jakarta Sans", "Segoe UI", sans-serif`;
    ctx.fillText('Con todo mi cariño · Tu hermano Raed', w / 2, footY);

    ctx.fillStyle = '#2E4D48';
    ctx.font = `600 ${isSquare ? 20 : 24}px "Plus Jakarta Sans", "Segoe UI", sans-serif`;
    ctx.fillText('JAMILE NOVA · Salud, IA y Horizonte 2027', w / 2, footY + (isSquare ? 36 : 46));
    return true;
  }

  function downloadCanvas(canvas, filename) {
    if (!canvas) return;
    canvas.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename || 'Postal_Jamile_Nova.png';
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
    const file = new File([blob], filename || 'Postal_Jamile_Nova.png', { type: 'image/png' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({
          title: 'Para Jamile (mi hermanita Mile)',
          text: 'Postal de bienestar y futuro de tu hermano Raed.',
          files: [file]
        });
        return { ok: true, mode: 'share' };
      } catch (err) {
        if (err && err.name === 'AbortError') return { ok: false, mode: 'cancel' };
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
