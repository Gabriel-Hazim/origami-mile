/* Motor Visual Bio-Luminoso GPU WebGL + Esculturas Interactivas 2D — JAMILE NOVA v4.0 */
window.MileVitality = (function () {
  'use strict';

  const TAU = Math.PI * 2;
  const MAX_PARTICLES = 220;
  const MAX_FLOATING = 4;

  const MODES = [
    { id: 'bio_aurora', label: '♥ Pulso Salud', desc: 'Aurora vital y respiración luminosa' },
    { id: 'neural_ia', label: '✦ Mente IA', desc: 'Esfera neuronal 3D conectada a tu toque' },
    { id: 'cosmos_astral', label: '☽ Mapa Astral', desc: 'Rueda celeste y constelación de tu signo' },
    { id: 'energia_solar', label: '☀ Abundancia', desc: 'Flujos dorados de impulso y prosperidad' }
  ];

  // 6 armonías Bio-Astrales originales (Esmeralda, Coral, Cian IA, Oro Solar, Rosa Astral, Caribe)
  const PALETTES = [
    { name: 'Esmeralda Vital', a: [0.18, 0.90, 0.72], b: [0.06, 0.56, 0.68], c: [0.68, 0.99, 0.90], hex: '#4FF7D2' },
    { name: 'Amanecer Coral', a: [0.98, 0.56, 0.42], b: [0.12, 0.60, 0.58], c: [1.00, 0.85, 0.68], hex: '#FFB092' },
    { name: 'Cian Futuro IA', a: [0.24, 0.86, 0.98], b: [0.10, 0.46, 0.74], c: [0.76, 0.97, 1.00], hex: '#7CE9FF' },
    { name: 'Abundancia Solar', a: [0.98, 0.76, 0.38], b: [0.12, 0.62, 0.54], c: [1.00, 0.93, 0.74], hex: '#FFE2A4' },
    { name: 'Cosmos Astral', a: [0.88, 0.48, 0.74], b: [0.10, 0.58, 0.76], c: [0.98, 0.84, 0.94], hex: '#F6B8E5' },
    { name: 'Brisa Caribe', a: [0.30, 0.94, 0.82], b: [0.84, 0.48, 0.42], c: [0.88, 1.00, 0.94], hex: '#7CF8E0' }
  ];

  const MODE_DEFAULT_PALETTE = {
    bio_aurora: 0,
    neural_ia: 2,
    cosmos_astral: 4,
    energia_solar: 3
  };

  // Constelaciones estilizadas para los 12 signos (coordenadas normalizadas [-1, 1])
  const ZODIAC_CONSTELLATIONS = {
    aries: { pts: [[-0.65, -0.15], [-0.15, -0.05], [0.32, 0.14], [0.58, 0.38]], edges: [[0, 1], [1, 2], [2, 3]] },
    tauro: { pts: [[-0.68, -0.32], [-0.25, -0.10], [0.05, 0.04], [0.46, -0.26], [0.58, 0.28], [-0.36, 0.32]], edges: [[0, 1], [1, 2], [2, 3], [2, 4], [1, 5]] },
    geminis: { pts: [[-0.45, -0.48], [-0.40, 0.04], [-0.48, 0.46], [0.36, -0.44], [0.40, 0.08], [0.46, 0.48]], edges: [[0, 1], [1, 2], [3, 4], [4, 5], [0, 3], [1, 4]] },
    cancer: { pts: [[-0.12, -0.52], [-0.04, -0.04], [-0.52, 0.36], [0.48, 0.34], [0.22, -0.22]], edges: [[0, 1], [1, 2], [1, 3], [1, 4]] },
    leo: { pts: [[-0.58, 0.24], [-0.20, 0.14], [0.16, 0.18], [0.56, 0.28], [0.30, -0.18], [0.04, -0.44], [-0.26, -0.34]], edges: [[0, 1], [1, 2], [2, 3], [2, 4], [4, 5], [5, 6], [6, 1]] },
    virgo: { pts: [[-0.64, -0.18], [-0.26, -0.04], [0.08, -0.24], [0.46, -0.10], [0.64, 0.28], [0.04, 0.22], [-0.38, 0.34]], edges: [[0, 1], [1, 2], [2, 3], [3, 4], [1, 5], [5, 3], [5, 6]] },
    libra: { pts: [[0.0, -0.46], [-0.52, -0.04], [0.52, -0.06], [-0.32, 0.44], [0.34, 0.42]], edges: [[0, 1], [0, 2], [1, 2], [1, 3], [2, 4]] },
    escorpio: { pts: [[-0.62, -0.34], [-0.46, -0.12], [-0.54, 0.14], [-0.14, -0.02], [0.18, 0.14], [0.46, 0.36], [0.66, 0.18], [0.58, -0.04]], edges: [[0, 3], [1, 3], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7]] },
    sagitario: { pts: [[-0.50, 0.28], [-0.16, 0.26], [0.24, 0.30], [0.48, -0.02], [0.14, -0.38], [-0.24, -0.12], [0.58, -0.36]], edges: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0], [5, 3], [3, 6]] },
    capricornio: { pts: [[-0.62, -0.20], [-0.14, -0.12], [0.44, -0.28], [0.62, -0.02], [0.18, 0.38], [-0.30, 0.22]], edges: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0]] },
    acuario: { pts: [[-0.64, -0.26], [-0.24, -0.34], [0.12, -0.06], [0.52, -0.20], [0.34, 0.28], [-0.10, 0.36], [-0.46, 0.18]], edges: [[0, 1], [1, 2], [2, 3], [2, 4], [4, 5], [5, 6]] },
    piscis: { pts: [[-0.62, -0.28], [-0.32, 0.04], [-0.02, 0.38], [0.34, 0.10], [0.62, -0.18], [0.48, -0.38], [0.28, -0.22]], edges: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 3]] }
  };

  /* --- Shaders WebGL GLSL ES 1.00 (sedas bioluminosas + corrientes de luz cuántica) --- */
  const VERT_SRC = `
    attribute vec2 a_pos;
    varying vec2 v_uv;
    void main() {
      v_uv = a_pos * 0.5 + 0.5;
      gl_Position = vec4(a_pos, 0.0, 1.0);
    }
  `;

  // Shader 1: Sedas Bioluminosas + Onda de Choque Vital al Toque (Salud / Abundancia)
  const FRAG_BIO_SILK = `
    precision mediump float;
    uniform vec2 u_resolution;
    uniform float u_time;
    uniform vec2 u_pointer;
    uniform vec2 u_touch;
    uniform float u_shock;
    uniform float u_audio;
    uniform float u_breath;
    uniform vec3 u_colorA;
    uniform vec3 u_colorB;
    uniform vec3 u_colorC;

    void main() {
      vec2 res = max(u_resolution, vec2(1.0));
      vec2 uv = gl_FragCoord.xy / res;
      vec2 p = (gl_FragCoord.xy - 0.5 * res) / min(res.x, res.y);
      vec2 ptr = (u_pointer - 0.5) * 0.45;
      float t = u_time * 0.36;

      // Base seda esmeralda profunda
      vec3 base = vec3(0.018, 0.092, 0.114);
      base += u_colorB * (0.14 * (1.0 - uv.y));

      // 3 cortinas fluidas de aurora bioluminosa
      float silk = 0.0;
      for (int i = 0; i < 3; i++) {
        float fi = float(i);
        float wave = sin(p.x * (2.2 + fi * 0.85) + t * (1.0 + fi * 0.25) + ptr.x * 2.8) * 0.18
                   + cos(p.x * (1.4 - fi * 0.25) - t * 0.72 + fi * 1.9 + ptr.y * 2.0) * 0.12;
        float dist = abs(p.y - wave - (fi - 1.0) * 0.16);
        silk += exp(-dist * (5.2 - fi * 0.6)) * (0.44 - fi * 0.08);
      }

      // Halo respiratorio central
      float r = length(p - ptr * 0.32);
      float breathGlow = exp(-r * (2.1 - u_breath * 0.45)) * (0.34 + u_audio * 0.22);

      // Onda de choque expansiva al tocar cualquier punto
      vec2 tPos = (u_touch * res - 0.5 * res) / min(res.x, res.y);
      float td = length(p - tPos);
      float shockWave = 0.0;
      if (u_shock > 0.001 && u_shock < 1.8) {
        float ringR = u_shock * 1.15;
        float fade = max(0.0, 1.0 - u_shock / 1.8);
        shockWave = exp(-pow((td - ringR) * 14.0, 2.0)) * fade * 0.88
                  + exp(-td * 4.5) * fade * 0.32;
      }

      vec3 col = base;
      col += mix(u_colorB, u_colorA, clamp(silk, 0.0, 1.0)) * silk * 0.78;
      col += u_colorA * breathGlow * 0.52;
      col += u_colorC * shockWave * 0.54;

      float topScrim = mix(1.0, 0.42, smoothstep(0.68, 1.0, uv.y));
      float vig = smoothstep(1.38, 0.18, length(p));
      col *= mix(0.50, 0.94, vig) * topScrim;
      col = col / (1.0 + col * 0.65);
      gl_FragColor = vec4(col, 1.0);
    }
  `;

  // Shader 2: Corrientes de Luz Cuántica y Velo Estelar (IA / Horóscopo)
  const FRAG_QUANTUM_VEIL = `
    precision mediump float;
    uniform vec2 u_resolution;
    uniform float u_time;
    uniform vec2 u_pointer;
    uniform vec2 u_touch;
    uniform float u_shock;
    uniform float u_audio;
    uniform float u_breath;
    uniform vec3 u_colorA;
    uniform vec3 u_colorB;
    uniform vec3 u_colorC;

    float hash(vec2 p) {
      return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
    }

    float noise(vec2 p) {
      vec2 i = floor(p);
      vec2 f = fract(p);
      vec2 u = f * f * (3.0 - 2.0 * f);
      return mix(
        mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
        mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
        u.y
      );
    }

    float smoothVeil(vec2 p) {
      float v = 0.0;
      float amp = 0.54;
      mat2 rot = mat2(0.80, 0.60, -0.60, 0.80);
      for (int i = 0; i < 3; i++) {
        v += amp * noise(p);
        p = rot * p * 1.95;
        amp *= 0.50;
      }
      return v;
    }

    void main() {
      vec2 res = max(u_resolution, vec2(1.0));
      vec2 uv = gl_FragCoord.xy / res;
      vec2 p = (gl_FragCoord.xy - 0.5 * res) / min(res.x, res.y);
      vec2 ptr = (u_pointer - 0.5) * 0.55;
      float t = u_time * 0.16;

      float n1 = smoothVeil(p * 1.8 + ptr + vec2(t, -t * 0.6));
      float n2 = smoothVeil(p * 2.2 - ptr * 0.7 + vec2(-t * 0.8, t * 0.9) + n1 * 0.85);
      float caustic = pow(clamp(1.0 - abs(n1 - n2) * 2.8, 0.0, 1.0), 3.0);

      vec3 base = vec3(0.016, 0.078, 0.118);
      vec3 col = mix(base, u_colorB * 0.62, clamp(n2 * 1.15, 0.0, 1.0));
      col += u_colorA * caustic * (0.50 + u_audio * 0.28);

      float r = length(p - ptr * 0.25);
      col += u_colorC * exp(-r * 3.4) * (0.20 + u_breath * 0.14);

      // Onda expansiva al tocar
      vec2 tPos = (u_touch * res - 0.5 * res) / min(res.x, res.y);
      float td = length(p - tPos);
      if (u_shock > 0.001 && u_shock < 1.8) {
        float ringR = u_shock * 1.22;
        float fade = max(0.0, 1.0 - u_shock / 1.8);
        float pulse = exp(-pow((td - ringR) * 13.0, 2.0)) * fade * 0.56
                    + exp(-td * 4.2) * fade * 0.22;
        col += u_colorC * pulse;
      }

      float topScrim = mix(1.0, 0.42, smoothstep(0.68, 1.0, uv.y));
      float vig = smoothstep(1.42, 0.16, length(p));
      col *= mix(0.46, 0.92, vig) * topScrim;
      col = col / (1.0 + col * 0.68);
      gl_FragColor = vec4(col, 1.0);
    }
  `;

  let bgCanvas = null;
  let bgGl = null;
  let bgCtx2d = null;
  let webglAvailable = false;
  let webglLost = false;
  let glPrograms = {};
  let quadBuffer = null;

  let stageCanvas = null;
  let stageCtx = null;
  let width = 760;
  let height = 268;
  let bgW = 1280;
  let bgH = 800;
  let dpr = 1;

  let currentMode = 'bio_aurora';
  let paletteIndex = 0;
  let curPal = { a: PALETTES[0].a.slice(), b: PALETTES[0].b.slice(), c: PALETTES[0].c.slice() };
  let tgtPal = { a: PALETTES[0].a.slice(), b: PALETTES[0].b.slice(), c: PALETTES[0].c.slice() };

  let activeZodiac = { id: 'capricornio', name: 'Capricornio', symbol: '♑\uFE0E', element: 'Tierra' };
  let zenMode = false;
  let touchSoundEnabled = true;
  let reducedMotion = false;
  let rafId = null;
  let lastTime = 0;
  let elapsed = 0;
  let renderCount = 0;
  let touchCount = 0;
  let lastSparkIndex = -1;

  let pointer = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5, active: false };
  let shock = { x: 0.5, y: 0.45, time: 9.9 };
  let ritualPulse = { active: false, phase: 'idle', label: '', scale: 1.0, progress: 0 };

  let particles = [];
  let ripples = [];
  let floatingWords = [];
  let neuralNodes3D = [];
  let astralStars = [];
  let bioOrbs = [];
  let shootingStars = [];
  let onPhraseCallback = null;

  function rgbCss(arr, alpha) {
    const r = Math.round(Math.max(0, Math.min(1, arr[0])) * 255);
    const g = Math.round(Math.max(0, Math.min(1, arr[1])) * 255);
    const b = Math.round(Math.max(0, Math.min(1, arr[2])) * 255);
    return `rgba(${r},${g},${b},${Number(alpha).toFixed(3)})`;
  }

  function rgbToHsl(r, g, b) {
    const max = Math.max(r, g, b), min = Math.min(r, g, b);
    let h = 0, s = 0;
    const l = (max + min) * 0.5;
    if (max !== min) {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
      else if (max === g) h = (b - r) / d + 2;
      else h = (r - g) / d + 4;
      h /= 6;
    }
    return [h, s, l];
  }

  function hslToRgb(h, s, l) {
    if (s <= 0.0001) return [l, l, l];
    const hue2rgb = (p, q, t) => {
      let tt = t;
      if (tt < 0) tt += 1;
      if (tt > 1) tt -= 1;
      if (tt < 1 / 6) return p + (q - p) * 6 * tt;
      if (tt < 1 / 2) return q;
      if (tt < 2 / 3) return p + (q - p) * (2 / 3 - tt) * 6;
      return p;
    };
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    return [hue2rgb(p, q, h + 1 / 3), hue2rgb(p, q, h), hue2rgb(p, q, h - 1 / 3)];
  }

  // Interpolación por matiz HSL para conservar colores vibrantes sin pasar por gris (DEF-02)
  function lerpColor(cur, dst, factor) {
    const a = rgbToHsl(cur[0], cur[1], cur[2]);
    const b = rgbToHsl(dst[0], dst[1], dst[2]);
    let dh = b[0] - a[0];
    if (dh > 0.5) dh -= 1;
    if (dh < -0.5) dh += 1;
    const nh = (a[0] + dh * factor + 1) % 1;
    const ns = a[1] + (b[1] - a[1]) * factor;
    const nl = a[2] + (b[2] - a[2]) * factor;
    const rgb = hslToRgb(nh, ns, nl);
    cur[0] = rgb[0];
    cur[1] = rgb[1];
    cur[2] = rgb[2];
  }

  function applyPaletteIndex(idx, immediate) {
    paletteIndex = ((idx % PALETTES.length) + PALETTES.length) % PALETTES.length;
    const p = PALETTES[paletteIndex];
    tgtPal.a = p.a.slice();
    tgtPal.b = p.b.slice();
    tgtPal.c = p.c.slice();
    if (immediate) {
      curPal.a = p.a.slice();
      curPal.b = p.b.slice();
      curPal.c = p.c.slice();
    }
  }

  function compileShader(gl, type, src) {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      gl.deleteShader(sh);
      return null;
    }
    return sh;
  }

  function createProgram(gl, fragSrc) {
    const vs = compileShader(gl, gl.VERTEX_SHADER, VERT_SRC);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, fragSrc);
    if (!vs || !fs) return null;
    const prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      gl.deleteProgram(prog);
      return null;
    }
    return {
      program: prog,
      a_pos: gl.getAttribLocation(prog, 'a_pos'),
      u_resolution: gl.getUniformLocation(prog, 'u_resolution'),
      u_time: gl.getUniformLocation(prog, 'u_time'),
      u_pointer: gl.getUniformLocation(prog, 'u_pointer'),
      u_touch: gl.getUniformLocation(prog, 'u_touch'),
      u_shock: gl.getUniformLocation(prog, 'u_shock'),
      u_audio: gl.getUniformLocation(prog, 'u_audio'),
      u_breath: gl.getUniformLocation(prog, 'u_breath'),
      u_colorA: gl.getUniformLocation(prog, 'u_colorA'),
      u_colorB: gl.getUniformLocation(prog, 'u_colorB'),
      u_colorC: gl.getUniformLocation(prog, 'u_colorC')
    };
  }

  function initWebGL() {
    if (!bgCanvas) return false;
    try {
      bgGl = bgCanvas.getContext('webgl', {
        preserveDrawingBuffer: true,
        antialias: false,
        alpha: false,
        powerPreference: 'default'
      }) || bgCanvas.getContext('experimental-webgl', { preserveDrawingBuffer: true });
      if (!bgGl) return false;

      quadBuffer = bgGl.createBuffer();
      bgGl.bindBuffer(bgGl.ARRAY_BUFFER, quadBuffer);
      bgGl.bufferData(
        bgGl.ARRAY_BUFFER,
        new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
        bgGl.STATIC_DRAW
      );

      glPrograms.bio_silk = createProgram(bgGl, FRAG_BIO_SILK);
      glPrograms.quantum_veil = createProgram(bgGl, FRAG_QUANTUM_VEIL);
      if (!glPrograms.bio_silk || !glPrograms.quantum_veil) {
        webglAvailable = false;
        return false;
      }
      webglAvailable = true;
      webglLost = false;
      return true;
    } catch (_err) {
      webglAvailable = false;
      return false;
    }
  }

  function seedProceduralElements() {
    // Esfera Fibonacci 3D de 28 nodos para Mente IA Viva
    neuralNodes3D = [];
    const nCount = 28;
    const golden = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < nCount; i++) {
      const y = 1 - (i / (nCount - 1)) * 2;
      const rad = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = golden * i;
      neuralNodes3D.push({
        x: Math.cos(theta) * rad,
        y: y,
        z: Math.sin(theta) * rad,
        phase: Math.random() * TAU
      });
    }

    // Estrellas para Mapa Astral
    astralStars = [];
    for (let i = 0; i < 64; i++) {
      astralStars.push({
        x: Math.random(),
        y: Math.random(),
        r: 0.7 + Math.random() * 1.8,
        phase: Math.random() * TAU,
        speed: 0.6 + Math.random() * 1.5
      });
    }

    // Orbes ascendentes para Salud / Abundancia
    bioOrbs = [];
    for (let i = 0; i < 24; i++) {
      bioOrbs.push({
        x: Math.random(),
        y: Math.random(),
        r: 2.2 + Math.random() * 4.4,
        speed: 0.05 + Math.random() * 0.09,
        sway: Math.random() * TAU
      });
    }
  }

  function resizeAll() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    bgW = window.innerWidth || 1280;
    bgH = window.innerHeight || 800;

    if (bgCanvas) {
      if (webglAvailable && !webglLost) {
        const glScale = bgW < 768 ? 0.56 : 0.72;
        bgCanvas.width = Math.max(1, Math.floor(bgW * dpr * glScale));
        bgCanvas.height = Math.max(1, Math.floor(bgH * dpr * glScale));
      } else {
        bgCanvas.width = Math.max(1, Math.floor(bgW * dpr));
        bgCanvas.height = Math.max(1, Math.floor(bgH * dpr));
        if (bgCtx2d) bgCtx2d.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
      bgCanvas.style.width = `${bgW}px`;
      bgCanvas.style.height = `${bgH}px`;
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

    const maxW = (!zenMode && height < 150) ? 2 : MAX_FLOATING;
    if (floatingWords.length > maxW) {
      floatingWords = floatingWords.slice(-maxW);
    }

    // Pintar un frame inmediato tras resize (evita buffer en blanco, PATCH-021)
    renderSingleFrame();
  }

  function renderBackgroundGL(energy) {
    const isHighContrast = document.body && document.body.classList.contains('high-contrast');
    if ((isHighContrast && !zenMode) || webglLost) {
      if (bgCanvas) bgCanvas.style.opacity = '0';
      return false;
    }
    if (bgCanvas) bgCanvas.style.opacity = '1';

    if (bgGl && webglAvailable && !webglLost) {
      const prog = (currentMode === 'neural_ia' || currentMode === 'cosmos_astral')
        ? glPrograms.quantum_veil
        : glPrograms.bio_silk;
      if (prog) {
        try {
          bgGl.viewport(0, 0, bgCanvas.width, bgCanvas.height);
          bgGl.useProgram(prog.program);
          bgGl.bindBuffer(bgGl.ARRAY_BUFFER, quadBuffer);
          bgGl.enableVertexAttribArray(prog.a_pos);
          bgGl.vertexAttribPointer(prog.a_pos, 2, bgGl.FLOAT, false, 0, 0);

          bgGl.uniform2f(prog.u_resolution, bgCanvas.width, bgCanvas.height);
          bgGl.uniform1f(prog.u_time, elapsed);
          bgGl.uniform2f(prog.u_pointer, pointer.x, 1.0 - pointer.y);
          bgGl.uniform2f(prog.u_touch, shock.x, 1.0 - shock.y);
          bgGl.uniform1f(prog.u_shock, shock.time);
          bgGl.uniform1f(prog.u_audio, energy);
          bgGl.uniform1f(prog.u_breath, ritualPulse.scale - 1.0);
          bgGl.uniform3f(prog.u_colorA, curPal.a[0], curPal.a[1], curPal.a[2]);
          bgGl.uniform3f(prog.u_colorB, curPal.b[0], curPal.b[1], curPal.b[2]);
          bgGl.uniform3f(prog.u_colorC, curPal.c[0], curPal.c[1], curPal.c[2]);
          bgGl.drawArrays(bgGl.TRIANGLES, 0, 6);
          return true;
        } catch (_err) {}
      }
    }

    // Fallback elegante 2D si WebGL no está disponible
    if (bgCtx2d) {
      bgCtx2d.fillStyle = '#051A20';
      bgCtx2d.fillRect(0, 0, bgW, bgH);
      const g1 = bgCtx2d.createRadialGradient(bgW * pointer.x, bgH * pointer.y, 20, bgW * 0.5, bgH * 0.4, Math.max(bgW, bgH) * 0.72);
      g1.addColorStop(0, rgbCss(curPal.a, 0.34));
      g1.addColorStop(0.5, rgbCss(curPal.b, 0.22));
      g1.addColorStop(1, 'rgba(5, 26, 32, 0)');
      bgCtx2d.fillStyle = g1;
      bgCtx2d.fillRect(0, 0, bgW, bgH);
    }
    return false;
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

  function triggerBackgroundShock(nx, ny, shiftColors) {
    shock.x = Math.max(0.05, Math.min(0.95, nx));
    shock.y = Math.max(0.05, Math.min(0.95, ny));
    shock.time = 0.002;
    if (shiftColors) {
      applyPaletteIndex(paletteIndex + 1, reducedMotion);
    }
  }

  function triggerAt(nx, ny, customPhrase) {
    const isCompact = !zenMode && height < 150;
    const clampedNx = Math.max(0.04, Math.min(0.96, nx));
    const clampedNy = Math.max(0.08, Math.min(0.92, ny));
    const cx = clampedNx * width;
    const cy = clampedNy * height;
    const phrase = customPhrase || pickNextSparkPhrase();

    touchCount += 1;
    // Transforma la armonía de color global y lanza onda GPU a pantalla completa
    triggerBackgroundShock(clampedNx, zenMode ? clampedNy : clampedNy * 0.42, true);

    if (stageCanvas && stageCanvas.parentElement) {
      stageCanvas.parentElement.classList.add('has-interacted');
    }

    const pal = PALETTES[paletteIndex];
    ripples.push({ x: cx, y: cy, r: 8, maxR: Math.min(width, height) * (zenMode ? 0.45 : 0.62), alpha: 0.96, color: pal.c });
    ripples.push({ x: cx, y: cy, r: 2, maxR: Math.min(width, height) * (zenMode ? 0.28 : 0.40), alpha: 0.72, color: pal.a });

    const burstColors = [pal.hex, '#FFFFFF', '#4FF7D2', '#FFB092', '#FFE2A4', '#7CE9FF'];
    const pCount = isCompact ? 16 : 26;
    for (let i = 0; i < pCount; i++) {
      const ang = (i / pCount) * TAU + Math.random() * 0.28;
      const spd = (isCompact ? 38 : 54) + Math.random() * (isCompact ? 90 : 145);
      particles.push({
        x: cx,
        y: cy,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 18,
        r: 2.0 + Math.random() * 3.1,
        life: 0.9 + Math.random() * 1.05,
        maxLife: 1.95,
        color: burstColors[i % burstColors.length]
      });
    }
    if (particles.length > MAX_PARTICLES) {
      particles = particles.slice(-MAX_PARTICLES);
    }

    if (currentMode === 'cosmos_astral' && !reducedMotion) {
      shootingStars.push({
        x: cx,
        y: cy,
        vx: (Math.random() > 0.5 ? 1 : -1) * (180 + Math.random() * 140),
        vy: -70 - Math.random() * 80,
        life: 0.75,
        maxLife: 0.75
      });
    }

    const maxWords = isCompact ? 2 : (zenMode ? MAX_FLOATING : 3);
    const stepY = isCompact ? 36 : 48;
    const fanShift = (!isCompact && Math.abs(clampedNx - 0.5) < 0.08 && width > 560)
      ? ((touchCount % 2 === 0 ? -1 : 1) * 84)
      : 0;
    const safeX = isCompact ? width * 0.5 : Math.max(155, Math.min(width - 155, cx + fanShift));
    const zenTopSafe = width < 640 ? 134 : 78;
    const zenBottomSafe = width < 640 ? 178 : 134;
    const safeY = isCompact
      ? Math.max(36, Math.min(height - 22, height * 0.68))
      : (zenMode
        ? Math.max(zenTopSafe + 28, Math.min(height - zenBottomSafe - 24, cy - 10))
        : Math.max(70, Math.min(height - 46, cy - 10)));

    let cursorY = safeY;
    for (let i = floatingWords.length - 1; i >= 0; i--) {
      if (floatingWords[i].y > cursorY - stepY) {
        floatingWords[i].y = cursorY - stepY;
      }
      cursorY = floatingWords[i].y;
    }

    floatingWords.push({
      text: phrase,
      x: safeX,
      y: safeY,
      life: 3.2,
      maxLife: 3.2,
      accentHex: pal.hex
    });
    if (floatingWords.length > maxWords) {
      floatingWords = floatingWords.slice(-maxWords);
    }

    if (touchSoundEnabled && window.MileAudio) {
      window.MileAudio.playTouchChime(Math.max(0.05, Math.min(0.95, clampedNx)));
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

  /* --- Escultura 1: Pulso Salud (Aurora Vital + Onda Cardíaca + Anillos de Respiración) --- */
  function drawSculptureBioSalud(ctx, dt, energy) {
    const cx = width * 0.5;
    const cy = height * 0.52;
    const minDim = Math.min(width, height);
    const pulse = ritualPulse.active
      ? ritualPulse.scale
      : (1 + Math.sin(elapsed * 1.45) * 0.065 + energy * 0.14);

    // Resplandor central bioluminoso
    const coreR = minDim * 0.58 * pulse;
    const glow = ctx.createRadialGradient(cx, cy, minDim * 0.04, cx, cy, coreR);
    glow.addColorStop(0, rgbCss(curPal.c, 0.44));
    glow.addColorStop(0.38, rgbCss(curPal.a, 0.28));
    glow.addColorStop(0.75, rgbCss(curPal.b, 0.12));
    glow.addColorStop(1, 'rgba(5, 26, 32, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, cy, coreR, 0, TAU);
    ctx.fill();

    // 3 ondas suaves de aliento + línea de pulso vital luminosa
    for (let w = 0; w < 2; w++) {
      ctx.beginPath();
      for (let x = 0; x <= width; x += 12) {
        const t = x / Math.max(1, width);
        const env = Math.sin(t * Math.PI);
        const y = cy + Math.sin(t * 5.0 + elapsed * (1.0 + w * 0.35) + w * 2.1) * (15 + w * 8) * env
          + Math.cos(t * 2.4 - elapsed * 0.7) * 6 * env;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = w === 0 ? rgbCss(curPal.a, 0.48) : rgbCss(curPal.c, 0.30);
      ctx.lineWidth = w === 0 ? 2.2 : 1.4;
      ctx.stroke();
    }

    // Onda de pulso vital estilizada (latido suave orgánico)
    ctx.beginPath();
    const beatCenter = ((elapsed * 0.24) % 1.2) - 0.1;
    for (let x = 0; x <= width; x += 6) {
      const t = x / Math.max(1, width);
      const d = (t - beatCenter) * 14.0;
      const spike = (Math.exp(-d * d) * -26 + Math.exp(-(d - 0.65) * (d - 0.65) * 3.0) * 13) * Math.sin(t * Math.PI);
      const y = cy + spike * (height < 150 ? 0.55 : 1.0);
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = rgbCss(curPal.c, 0.78);
    ctx.lineWidth = 2.0;
    ctx.stroke();

    // Anillos concéntricos de respiración sincronizados con rituales
    const ringBase = minDim * 0.24 * pulse;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.arc(cx, cy, ringBase * (0.68 + i * 0.34), 0, TAU);
      ctx.strokeStyle = i === 1 ? rgbCss(curPal.c, 0.62) : rgbCss(curPal.a, 0.44);
      ctx.lineWidth = i === 0 ? 2.4 : 1.3;
      ctx.stroke();
    }

    // Orbes vitales ascendentes
    for (let i = 0; i < bioOrbs.length; i++) {
      const o = bioOrbs[i];
      if (!reducedMotion && dt > 0) {
        o.y -= o.speed * dt;
        if (o.y < -0.05) { o.y = 1.06; o.x = Math.random(); }
      }
      const ox = (o.x + Math.sin(elapsed * 0.9 + o.sway) * 0.018) * width;
      const oy = o.y * height;
      ctx.fillStyle = i % 3 === 0 ? rgbCss(curPal.c, 0.58) : rgbCss(curPal.a, 0.42);
      ctx.beginPath();
      ctx.arc(ox, oy, o.r * (0.8 + energy * 0.6), 0, TAU);
      ctx.fill();
    }
  }

  /* --- Escultura 2: Mente IA Viva (Esfera Neuronal 3D Interactiva + Sinapsis hacia el toque) --- */
  function drawSculptureNeuralIA(ctx, energy) {
    const cx = width * 0.5;
    const cy = height * 0.52;
    const rad = Math.min(width, height) * (zenMode ? 0.30 : 0.37);

    // Resplandor cuántico central
    const glow = ctx.createRadialGradient(cx, cy, 8, cx, cy, rad * 1.85);
    glow.addColorStop(0, rgbCss(curPal.a, 0.38));
    glow.addColorStop(0.5, rgbCss(curPal.b, 0.20));
    glow.addColorStop(1, 'rgba(5, 26, 32, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, cy, rad * 1.85, 0, TAU);
    ctx.fill();

    const rotY = elapsed * 0.38 + (pointer.x - 0.5) * 1.4;
    const rotX = 0.28 + Math.sin(elapsed * 0.25) * 0.16 + (pointer.y - 0.5) * 0.9;
    const cosY = Math.cos(rotY), sinY = Math.sin(rotY);
    const cosX = Math.cos(rotX), sinX = Math.sin(rotX);

    const proj = neuralNodes3D.map((n) => {
      const x1 = n.x * cosY - n.z * sinY;
      const z1 = n.x * sinY + n.z * cosY;
      const y2 = n.y * cosX - z1 * sinX;
      const z2 = n.y * sinX + z1 * cosX;
      const persp = 2.6 / (2.6 - z2 * 0.85);
      return {
        sx: cx + x1 * rad * persp,
        sy: cy + y2 * rad * persp,
        z: z2,
        persp,
        phase: n.phase
      };
    });

    const maxEdge = rad * 0.92;
    for (let i = 0; i < proj.length; i++) {
      const a = proj[i];
      for (let j = i + 1; j < proj.length; j++) {
        const b = proj[j];
        const d = Math.hypot(a.sx - b.sx, a.sy - b.sy);
        if (d < maxEdge) {
          const depthA = 0.22 + 0.52 * ((a.z + b.z) * 0.25 + 0.5);
          const alpha = (1 - d / maxEdge) * depthA;
          ctx.strokeStyle = (i + j) % 5 === 0 ? rgbCss(curPal.c, alpha * 0.9) : rgbCss(curPal.a, alpha * 0.72);
          ctx.lineWidth = (i + j) % 5 === 0 ? 1.5 : 1.0;
          ctx.beginPath();
          ctx.moveTo(a.sx, a.sy);
          ctx.lineTo(b.sx, b.sy);
          ctx.stroke();

          // Paquete de luz viajando por sinapsis activas
          if ((i + j) % 9 === 0) {
            const pulseT = (elapsed * 0.95 + a.phase) % 1;
            const px = a.sx + (b.sx - a.sx) * pulseT;
            const py = a.sy + (b.sy - a.sy) * pulseT;
            ctx.fillStyle = rgbCss(curPal.c, 0.92);
            ctx.beginPath();
            ctx.arc(px, py, 2.3, 0, TAU);
            ctx.fill();
          }
        }
      }
    }

    // Rayos hacia el puntero / dedo
    if (pointer.active) {
      const px = pointer.x * width;
      const py = pointer.y * height;
      for (let i = 0; i < proj.length; i += 2) {
        const n = proj[i];
        const dp = Math.hypot(n.sx - px, n.sy - py);
        if (dp < rad * 1.4) {
          ctx.strokeStyle = rgbCss(curPal.c, (1 - dp / (rad * 1.4)) * 0.65);
          ctx.lineWidth = 1.3;
          ctx.beginPath();
          ctx.moveTo(n.sx, n.sy);
          ctx.lineTo(px, py);
          ctx.stroke();
        }
      }
    }

    // Nodos 3D ordenados por profundidad
    proj.sort((a, b) => a.z - b.z);
    for (let i = 0; i < proj.length; i++) {
      const n = proj[i];
      const nr = (2.2 + n.persp * 1.8 + energy * 2.5);
      const glowA = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(elapsed * 2.6 + n.phase));
      ctx.fillStyle = i % 4 === 0 ? rgbCss(curPal.c, glowA) : rgbCss(curPal.a, glowA);
      ctx.beginPath();
      ctx.arc(n.sx, n.sy, nr, 0, TAU);
      ctx.fill();
    }
  }

  /* --- Escultura 3: Mapa Astral 2027 (Rueda Celeste + Constelación real de su Signo) --- */
  function drawSculptureCosmosAstral(ctx, dt, energy) {
    const cx = width * 0.5;
    const cy = height * 0.52;
    const minDim = Math.min(width, height);
    const wheelR = minDim * (zenMode ? 0.36 : 0.41);

    // Resplandor estelar central
    const glow = ctx.createRadialGradient(cx, cy, 8, cx, cy, wheelR * 1.7);
    glow.addColorStop(0, rgbCss(curPal.c, 0.34));
    glow.addColorStop(0.5, rgbCss(curPal.b, 0.22));
    glow.addColorStop(1, 'rgba(5, 26, 32, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, cy, wheelR * 1.7, 0, TAU);
    ctx.fill();

    // Estrellas titilantes
    for (let i = 0; i < astralStars.length; i++) {
      const s = astralStars[i];
      const a = 0.28 + 0.72 * (0.5 + 0.5 * Math.sin(elapsed * s.speed + s.phase));
      ctx.fillStyle = i % 3 === 0 ? rgbCss(curPal.c, a * 0.85) : `rgba(240, 250, 255, ${(a * 0.65).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(s.x * width, s.y * height, s.r, 0, TAU);
      ctx.fill();
    }

    // Estrellas fugaces al tocar
    for (let i = shootingStars.length - 1; i >= 0; i--) {
      const ss = shootingStars[i];
      if (!reducedMotion && dt > 0) {
        ss.life -= dt;
        ss.x += ss.vx * dt;
        ss.y += ss.vy * dt;
      }
      if (ss.life <= 0) {
        shootingStars.splice(i, 1);
        continue;
      }
      const a = ss.life / ss.maxLife;
      ctx.strokeStyle = rgbCss(curPal.c, a * 0.9);
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(ss.x, ss.y);
      ctx.lineTo(ss.x - ss.vx * 0.08, ss.y - ss.vy * 0.08);
      ctx.stroke();
    }

    // Rueda eclíptica de 12 sectores girando suavemente
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(elapsed * 0.08 + (pointer.x - 0.5) * 0.35);
    ctx.strokeStyle = rgbCss(curPal.a, 0.42);
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(0, 0, wheelR, 0, TAU);
    ctx.stroke();
    ctx.strokeStyle = rgbCss(curPal.c, 0.28);
    ctx.beginPath();
    ctx.arc(0, 0, wheelR * 0.84, 0, TAU);
    ctx.stroke();

    for (let i = 0; i < 12; i++) {
      const ang = (i / 12) * TAU;
      ctx.beginPath();
      ctx.moveTo(Math.cos(ang) * wheelR * 0.84, Math.sin(ang) * wheelR * 0.84);
      ctx.lineTo(Math.cos(ang) * wheelR, Math.sin(ang) * wheelR);
      ctx.strokeStyle = i % 3 === 0 ? rgbCss(curPal.c, 0.65) : rgbCss(curPal.a, 0.34);
      ctx.stroke();
    }
    ctx.restore();

    // Constelación real del signo activo de Mile
    const signId = (activeZodiac && activeZodiac.id) || 'capricornio';
    const cmap = ZODIAC_CONSTELLATIONS[signId] || ZODIAC_CONSTELLATIONS.capricornio;
    const cScale = wheelR * 0.68;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.strokeStyle = rgbCss(curPal.c, 0.68);
    ctx.lineWidth = 1.7;
    cmap.edges.forEach(([ia, ib]) => {
      const pa = cmap.pts[ia];
      const pb = cmap.pts[ib];
      if (!pa || !pb) return;
      ctx.beginPath();
      ctx.moveTo(pa[0] * cScale, pa[1] * cScale);
      ctx.lineTo(pb[0] * cScale, pb[1] * cScale);
      ctx.stroke();
    });
    cmap.pts.forEach((pt, idx) => {
      const tw = 0.75 + 0.25 * Math.sin(elapsed * 2.5 + idx);
      const sx = pt[0] * cScale;
      const sy = pt[1] * cScale;
      ctx.fillStyle = rgbCss(curPal.a, 0.35 * tw);
      ctx.beginPath();
      ctx.arc(sx, sy, 8 + energy * 4, 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(sx, sy, 3.2 * tw, 0, TAU);
      ctx.fill();
    });

    if (height >= 150 && activeZodiac && activeZodiac.name) {
      ctx.font = '700 12px "Outfit", "Segoe UI Symbol", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = rgbCss(curPal.c, 0.90);
      ctx.fillText(`${activeZodiac.symbol || ''} ${activeZodiac.name.toUpperCase()}`, 0, wheelR + 16);
    }
    ctx.restore();
  }

  /* --- Escultura 4: Abundancia Solar (Cintas Ascendentes de Prosperidad y Destellos) --- */
  function drawSculptureAbundancia(ctx, dt, energy) {
    const cx = width * 0.5;
    const cy = height * 0.56;
    const minDim = Math.min(width, height);

    const sunR = minDim * 0.54 * (1 + Math.sin(elapsed * 1.25) * 0.05 + energy * 0.14);
    const glow = ctx.createRadialGradient(cx, cy, 8, cx, cy, sunR * 1.35);
    glow.addColorStop(0, rgbCss(curPal.c, 0.50));
    glow.addColorStop(0.45, rgbCss(curPal.a, 0.28));
    glow.addColorStop(1, 'rgba(5, 26, 32, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, cy, sunR * 1.35, 0, TAU);
    ctx.fill();

    // 4 cintas fluidas de luz dorada-esmeralda ascendiendo con dinamismo
    for (let r = 0; r < 4; r++) {
      ctx.beginPath();
      for (let i = 0; i <= 48; i++) {
        const t = i / 48;
        const x = width * (0.08 + t * 0.84);
        const rise = (1 - t) * height * 0.32;
        const wave = Math.sin(t * 6.2 - elapsed * (1.1 + r * 0.2) + r * 1.4) * (16 + r * 5);
        const y = cy + rise * 0.45 - t * height * 0.18 + wave + (r - 1.5) * 14;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = r % 2 === 0 ? rgbCss(curPal.c, 0.52) : rgbCss(curPal.a, 0.42);
      ctx.lineWidth = 2.4 - r * 0.35;
      ctx.stroke();
    }

    // Estrellas y orbes de prosperidad subiendo
    for (let i = 0; i < bioOrbs.length; i++) {
      const o = bioOrbs[i];
      if (!reducedMotion && dt > 0) {
        o.y -= o.speed * 1.35 * dt;
        if (o.y < -0.05) { o.y = 1.06; o.x = Math.random(); }
      }
      const ox = (o.x + Math.sin(elapsed * 1.1 + o.sway) * 0.025) * width;
      const oy = o.y * height;
      ctx.fillStyle = i % 2 === 0 ? rgbCss(curPal.c, 0.78) : rgbCss(curPal.a, 0.58);
      ctx.beginPath();
      ctx.arc(ox, oy, o.r * 0.9, 0, TAU);
      ctx.fill();
    }
  }

  function drawRoundedCapsule(ctx, x, y, w, h, r) {
    ctx.beginPath();
    if (ctx.roundRect) {
      ctx.roundRect(x, y, w, h, r);
    } else {
      ctx.moveTo(x + r, y);
      ctx.arcTo(x + w, y, x + w, y + h, r);
      ctx.arcTo(x + w, y + h, x, y + h, r);
      ctx.arcTo(x, y + h, x, y, r);
      ctx.arcTo(x, y, x + w, y, r);
      ctx.closePath();
    }
  }

  function drawInteractiveOverlays(ctx, dt) {
    // Ondas concéntricas luminosas
    for (let i = ripples.length - 1; i >= 0; i--) {
      const rp = ripples[i];
      if (!reducedMotion && dt > 0) {
        rp.r += dt * 165;
        rp.alpha -= dt * 0.80;
      }
      if (rp.alpha <= 0 || rp.r > rp.maxR) {
        ripples.splice(i, 1);
        continue;
      }
      ctx.strokeStyle = rgbCss(rp.color || curPal.c, rp.alpha * 0.82);
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(rp.x, rp.y, rp.r, 0, TAU);
      ctx.stroke();
    }

    // Partículas brillantes
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      if (!reducedMotion && dt > 0) {
        p.life -= dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vx *= 0.972;
        p.vy *= 0.972;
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
      ctx.arc(p.x, p.y, p.r * (0.45 + alpha * 0.65), 0, TAU);
      ctx.fill();
      ctx.restore();
    }

    // Cápsulas-gema flotantes con separación vertical garantizada (cero colisión en el borde superior)
    const isCompact = !zenMode && height < 150;
    const fontSize = isCompact ? 13 : 15;
    const boxH = isCompact ? 30 : 36;
    const minSepY = boxH + (isCompact ? 6 : 10);
    ctx.save();
    ctx.font = `700 ${fontSize}px "Plus Jakarta Sans", "Segoe UI", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // Actualizar posición y vida primero
    for (let i = floatingWords.length - 1; i >= 0; i--) {
      const fw = floatingWords[i];
      if (!reducedMotion && dt > 0) {
        fw.life -= dt;
        fw.y -= dt * (isCompact ? 12 : 18);
      }
      if (fw.life <= 0 || fw.y < -boxH) {
        floatingWords.splice(i, 1);
      }
    }

    // Separación estricta de abajo hacia arriba respetando zonas seguras de HUD en Pantalla Viva (DEF-07)
    const topSafeY = zenMode ? (width < 640 ? 134 : 78) : 14;
    const bottomSafePad = zenMode ? (width < 640 ? 178 : 134) : 8;
    const placedTops = [];
    for (let i = floatingWords.length - 1; i >= 0; i--) {
      const fw = floatingWords[i];
      let by = Math.min(height - boxH - bottomSafePad, fw.y - boxH / 2);
      if (placedTops.length > 0) {
        const lowerTop = placedTops[placedTops.length - 1];
        if (by > lowerTop - minSepY) {
          by = lowerTop - minSepY;
        }
      }
      if (by < topSafeY) continue; // Retirar limpiamente antes del borde/HUD superior sin rastro fantasma
      placedTops.push(by);

      const progress = 1 - fw.life / fw.maxLife;
      const topFade = Math.min(1, (by - topSafeY) / 24);
      const alpha = (reducedMotion
        ? 0.98
        : (progress < 0.08 ? 0.74 + (progress / 0.08) * 0.26 : Math.max(0, 1 - Math.max(0, progress - 0.66) / 0.34))) * Math.max(0.45, topFade);
      const spring = (!reducedMotion && progress < 0.12)
        ? (0.86 + Math.sin((progress / 0.12) * Math.PI * 0.65) * 0.18)
        : 1.0;

      const labelText = `✦ ${fw.text}`;
      const padX = isCompact ? 14 : 18;
      const tw = Math.min(width - 22, ctx.measureText(labelText).width + padX * 2);
      const bx = Math.max(10, Math.min(width - tw - 10, fw.x - tw / 2));
      const cxP = bx + tw / 2;
      const cyP = by + boxH / 2;

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(cxP, cyP);
      ctx.scale(spring, spring);
      ctx.translate(-cxP, -cyP);

      ctx.shadowColor = fw.accentHex || '#4FF7D2';
      ctx.shadowBlur = 14;
      ctx.fillStyle = 'rgba(5, 25, 31, 0.93)';
      ctx.strokeStyle = fw.accentHex || '#4FF7D2';
      ctx.lineWidth = 1.75;
      drawRoundedCapsule(ctx, bx, by, tw, boxH, boxH / 2);
      ctx.fill();
      ctx.stroke();

      ctx.shadowBlur = 0;
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText(labelText, cxP, cyP + 0.5, tw - 16);
      ctx.restore();
    }
    ctx.restore();

    if (ritualPulse.active && ritualPulse.label) {
      ctx.save();
      ctx.font = '800 16px "Outfit", "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#FFFFFF';
      ctx.shadowColor = 'rgba(0,0,0,0.65)';
      ctx.shadowBlur = 8;
      ctx.fillText(ritualPulse.label, width * 0.5, height * 0.52);
      ctx.restore();
    }
  }

  function renderFrame(dt) {
    renderCount += 1;

    // Suavizado continuo de puntero, color global y onda GPU
    const smoothF = dt > 0 ? Math.min(1, dt * 3.2) : 1;
    pointer.x += (pointer.tx - pointer.x) * Math.min(1, dt > 0 ? dt * 5.0 : 1);
    pointer.y += (pointer.ty - pointer.y) * Math.min(1, dt > 0 ? dt * 5.0 : 1);
    lerpColor(curPal.a, tgtPal.a, smoothF);
    lerpColor(curPal.b, tgtPal.b, smoothF);
    lerpColor(curPal.c, tgtPal.c, smoothF);
    if (!reducedMotion && dt > 0 && shock.time < 2.2) {
      shock.time += dt * 1.15;
    }

    const energy = window.MileAudio ? window.MileAudio.getEnergy() : 0;
    renderBackgroundGL(energy);

    if (!stageCtx) return;
    const isHighContrast = document.body && document.body.classList.contains('high-contrast');
    stageCtx.clearRect(0, 0, width, height);

    if (isHighContrast || zenMode) {
      // Fondo esmeralda profundo sólido en Modo Claro (AAA) o respaldo Zen
      if (isHighContrast && !zenMode) {
        const bg = stageCtx.createLinearGradient(0, 0, width, height);
        bg.addColorStop(0, '#042228');
        bg.addColorStop(0.55, '#083842');
        bg.addColorStop(1, '#06282E');
        stageCtx.fillStyle = bg;
        stageCtx.fillRect(0, 0, width, height);
      }
    }

    if (currentMode === 'neural_ia') {
      drawSculptureNeuralIA(stageCtx, energy);
    } else if (currentMode === 'cosmos_astral') {
      drawSculptureCosmosAstral(stageCtx, dt, energy);
    } else if (currentMode === 'energia_solar') {
      drawSculptureAbundancia(stageCtx, dt, energy);
    } else {
      drawSculptureBioSalud(stageCtx, dt, energy);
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

    if (bgCanvas) {
      if (!initWebGL()) {
        bgCtx2d = bgCanvas.getContext('2d');
      } else {
        bgCanvas.addEventListener('webglcontextlost', (e) => {
          e.preventDefault();
          webglLost = true;
          bgCanvas.style.opacity = '0';
        }, false);
        bgCanvas.addEventListener('webglcontextrestored', () => {
          initWebGL();
          webglLost = false;
          bgCanvas.style.opacity = '1';
          resizeAll();
        }, false);
      }
    }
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
        pointer.tx = nx;
        pointer.ty = ny;
        pointer.active = true;
        triggerAt(nx, ny);
      });

      stageCanvas.addEventListener('pointermove', (ev) => {
        const rect = stageCanvas.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const nx = (ev.clientX - rect.left) / rect.width;
        const ny = (ev.clientY - rect.top) / rect.height;
        pointer.tx = nx;
        pointer.ty = ny;
        pointer.active = true;
        // Estela luminosa al deslizar el dedo o arrastrar el ratón
        if ((ev.buttons === 1 || ev.pointerType === 'touch') && !reducedMotion && Math.random() > 0.35) {
          const pal = PALETTES[paletteIndex];
          particles.push({
            x: nx * width,
            y: ny * height,
            vx: (Math.random() - 0.5) * 48,
            vy: -14 - Math.random() * 34,
            r: 2.2 + Math.random() * 1.8,
            life: 0.65,
            maxLife: 0.65,
            color: pal.hex
          });
          if (particles.length > MAX_PARTICLES) particles = particles.slice(-MAX_PARTICLES);
        }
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

    // Tocar cualquier espacio libre del fondo despierta onda GPU (ignorar portada y modales, DEF-03)
    document.addEventListener('pointerdown', (ev) => {
      const ov = document.getElementById('openingOverlay');
      if (ov && !ov.classList.contains('is-closing')) return;
      const target = ev.target;
      if (!target || !target.closest) return;
      if (target.closest('button, a, input, select, textarea, summary, label, .bento-card, .topbar, .main-nav, .modal-backdrop, .modal-card, .audio-drawer, #vitalityCanvas, .opening-overlay, .opening-capsule, .zen-overlay')) {
        return;
      }
      const nx = ev.clientX / Math.max(1, window.innerWidth);
      const ny = ev.clientY / Math.max(1, window.innerHeight);
      pointer.tx = nx;
      pointer.ty = ny;
      triggerBackgroundShock(nx, ny, true);
      if (touchSoundEnabled && window.MileAudio) {
        window.MileAudio.playTouchChime(Math.max(0.05, Math.min(0.95, nx)));
      }
      ensureRunningOrDraw();
    }, { passive: true });

    window.addEventListener('resize', resizeAll);
    // Solo pausar loop al entrar en bfcache (ev.persisted === true, PATCH-021)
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
        const pIdx = MODE_DEFAULT_PALETTE[id];
        if (typeof pIdx === 'number') applyPaletteIndex(pIdx, reducedMotion);
        shock.time = 0.002;
        shock.x = 0.5;
        shock.y = 0.4;
        ensureRunningOrDraw();
      }
    },
    getMode: () => currentMode,
    setActiveZodiac: (signObj) => {
      if (signObj && signObj.id) {
        activeZodiac = signObj;
        ensureRunningOrDraw();
      }
    },
    setZenMode: (on) => {
      zenMode = Boolean(on);
      resizeAll();
      if (zenMode) triggerCenter();
    },
    isZenMode: () => zenMode,
    setTouchSound: (on) => { touchSoundEnabled = Boolean(on); },
    isTouchSound: () => touchSoundEnabled,
    setRitualPulse: (st) => {
      ritualPulse = Object.assign({ active: false, phase: 'idle', label: '', scale: 1.0, progress: 0 }, st || {});
      ensureRunningOrDraw();
    },
    triggerAt,
    triggerCenter,
    resizeAll,
    getFloatingCount: () => floatingWords.length,
    getParticleCount: () => particles.length,
    getRenderCount: () => renderCount,
    getTouchCount: () => touchCount,
    getPaletteIndex: () => paletteIndex,
    isWebGLActive: () => webglAvailable && !webglLost,
    isReducedMotion: () => reducedMotion,
    exportSnapshotCanvas: () => stageCanvas
  };
})();
