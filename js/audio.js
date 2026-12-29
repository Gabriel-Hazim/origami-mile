/* Motor de Audio Dual (Cajita Procedural + Pistas Extra + FFT + TTS Español) */
window.MileAudio = (function () {
  let ctx = null;
  let masterGain = null;
  let analyser = null;
  let freqData = null;
  let synthTimer = null;
  let breezeNode = null;
  let breezeGain = null;
  let breezeStopTimer = null;

  const routedElements = new WeakSet();
  let mediaSourceRouted = false;
  let audioEl = null;
  let activeTrackUrl = null;
  let activeTrackId = null;
  let playToken = 0;
  const activeOscs = new Set();

  let isSynthPlaying = false;
  let isTrackPlaying = false;
  let isBreezeOn = false;
  let currentVolume = 0.68;
  let duckFactor = 1.0;
  let soundscapeId = 'porcelana';
  let chordIndex = 0;
  let lastChimeMs = 0;

  let onTrackProgress = null;
  let onTrackStateChange = null;

  function ensureContext() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      masterGain = ctx.createGain();
      masterGain.gain.value = currentVolume * duckFactor;
      analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      analyser.smoothingTimeConstant = 0.78;
      freqData = new Uint8Array(analyser.frequencyBinCount);
      masterGain.connect(analyser);
      analyser.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function applyGain() {
    const target = Math.max(0, Math.min(1, currentVolume * duckFactor));
    if (masterGain && ctx) {
      masterGain.gain.cancelScheduledValues(ctx.currentTime);
      masterGain.gain.setTargetAtTime(target, ctx.currentTime, 0.08);
    }
    if (audioEl) {
      // Fallback directo si createMediaElementSource no quedó conectado
      audioEl.volume = mediaSourceRouted ? 1.0 : target;
    }
  }

  function getSoundscape(id) {
    const list = (window.MileData && window.MileData.SOUNDSCAPES) || [];
    return list.find((s) => s.id === id) || list[0];
  }

  function playMusicBoxNote(freq, startAt, dur, amp) {
    if (!ctx || !masterGain) return;
    const osc = ctx.createOscillator();
    const harm = ctx.createOscillator();
    const noteGain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, startAt);
    harm.type = 'triangle';
    harm.frequency.setValueAtTime(freq * 2, startAt);

    const harmGain = ctx.createGain();
    harmGain.gain.setValueAtTime(0.14, startAt);

    noteGain.gain.setValueAtTime(0.0001, startAt);
    noteGain.gain.linearRampToValueAtTime(amp, startAt + 0.035);
    noteGain.gain.exponentialRampToValueAtTime(0.0001, startAt + dur);

    osc.connect(noteGain);
    harm.connect(harmGain);
    harmGain.connect(noteGain);
    noteGain.connect(masterGain);

    osc.start(startAt);
    harm.start(startAt);
    activeOscs.add(osc);
    activeOscs.add(harm);
    const cleanup = () => { activeOscs.delete(osc); activeOscs.delete(harm); };
    osc.onended = cleanup;
    osc.stop(startAt + dur + 0.05);
    harm.stop(startAt + dur + 0.05);
  }

  function tickSynth() {
    if (!isSynthPlaying || !ctx) return;
    const sc = getSoundscape(soundscapeId);
    if (!sc) return;
    const chord = sc.chords[chordIndex % sc.chords.length];
    const now = ctx.currentTime + 0.02;
    chord.forEach((f, idx) => {
      playMusicBoxNote(f, now + idx * 0.28, 2.5, idx === 0 ? 0.14 : 0.09);
    });
    // Nota aguda suave de cajita
    const top = chord[chord.length - 1] * 2;
    playMusicBoxNote(top, now + 0.65, 1.8, 0.045);
    chordIndex = (chordIndex + 1) % sc.chords.length;
  }

  function startSynth(id) {
    if (id) soundscapeId = id;
    playToken += 1;
    const c = ensureContext();
    if (!c) return false;
    pauseTrack(false);
    isSynthPlaying = true;
    applyGain();
    clearInterval(synthTimer);
    tickSynth();
    const sc = getSoundscape(soundscapeId);
    synthTimer = setInterval(tickSynth, (sc && sc.tempoMs * 2.2) || 2600);
    return true;
  }

  function stopSynth() {
    playToken += 1;
    isSynthPlaying = false;
    if (synthTimer) {
      clearInterval(synthTimer);
      synthTimer = null;
    }
    for (const o of Array.from(activeOscs)) {
      try { o.stop(); } catch (_err) {}
      try { o.disconnect(); } catch (_err) {}
      activeOscs.delete(o);
    }
  }

  function createPinkNoiseBuffer(c) {
    const sampleRate = c.sampleRate;
    const length = sampleRate * 2;
    const buf = c.createBuffer(1, length, sampleRate);
    const out = buf.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      out[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.045;
      b6 = white * 0.115926;
    }
    return buf;
  }

  function setBreeze(on) {
    isBreezeOn = Boolean(on);
    if (breezeStopTimer) {
      clearTimeout(breezeStopTimer);
      breezeStopTimer = null;
    }
    if (isBreezeOn) {
      const c = ensureContext();
      if (!c) return false;
      if (!breezeNode) {
        breezeNode = c.createBufferSource();
        breezeNode.buffer = createPinkNoiseBuffer(c);
        breezeNode.loop = true;
        const filter = c.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 520;
        breezeGain = c.createGain();
        breezeGain.gain.setValueAtTime(0.0001, c.currentTime);
        breezeNode.connect(filter);
        filter.connect(breezeGain);
        breezeGain.connect(masterGain);
        breezeNode.start();
      }
      breezeGain.gain.setTargetAtTime(0.24, c.currentTime, 0.25);
      applyGain();
    } else if (breezeGain && ctx) {
      breezeGain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.15);
      breezeStopTimer = setTimeout(() => {
        if (breezeNode) {
          try { breezeNode.stop(); } catch (_err) {}
          try { breezeNode.disconnect(); } catch (_err) {}
          breezeNode = null;
        }
        if (breezeGain) {
          try { breezeGain.disconnect(); } catch (_err) {}
          breezeGain = null;
        }
        breezeStopTimer = null;
      }, 650);
    }
    return isBreezeOn;
  }

  function playTouchChime(pitchFactor) {
    const nowMs = Date.now();
    if (nowMs - lastChimeMs < 95) return;
    lastChimeMs = nowMs;
    if (!ctx || ctx.state !== 'running') return;
    if (!isSynthPlaying && !isTrackPlaying) applyGain();
    const pent = [349.23, 392.00, 440.00, 523.25, 587.33, 659.25];
    const idx = Math.floor(Math.max(0, Math.min(0.999, pitchFactor || Math.random())) * pent.length);
    playMusicBoxNote(pent[idx], ctx.currentTime + 0.01, 1.1, 0.085);
  }

  function playBreathCue(phase) {
    if (!ctx || ctx.state !== 'running') return;
    if (!isSynthPlaying && !isTrackPlaying) applyGain();
    const freq = phase === 'inhala' ? 349.23 : phase === 'sosten' ? 440.00 : 261.63;
    playMusicBoxNote(freq, ctx.currentTime + 0.01, 1.5, 0.06);
  }

  function ensureAudioElement() {
    if (audioEl) return audioEl;
    audioEl = document.createElement('audio');
    audioEl.preload = 'metadata';
    audioEl.crossOrigin = 'anonymous';
    audioEl.addEventListener('timeupdate', () => {
      if (typeof onTrackProgress === 'function') {
        onTrackProgress({
          id: activeTrackId,
          currentTime: audioEl.currentTime || 0,
          duration: Number.isFinite(audioEl.duration) ? audioEl.duration : 0
        });
      }
    });
    audioEl.addEventListener('play', () => {
      isTrackPlaying = true;
      if (typeof onTrackStateChange === 'function') {
        onTrackStateChange({ id: activeTrackId, playing: true });
      }
    });
    audioEl.addEventListener('pause', () => {
      isTrackPlaying = false;
      if (typeof onTrackStateChange === 'function') {
        onTrackStateChange({ id: activeTrackId, playing: false });
      }
    });
    audioEl.addEventListener('ended', () => {
      isTrackPlaying = false;
      if (typeof onTrackStateChange === 'function') {
        onTrackStateChange({ id: activeTrackId, playing: false, ended: true });
      }
    });
    return audioEl;
  }

  function routeMediaElement(el) {
    const c = ensureContext();
    if (!c || routedElements.has(el)) return;
    try {
      const src = c.createMediaElementSource(el);
      src.connect(masterGain);
      routedElements.add(el);
      mediaSourceRouted = true;
      el.volume = 1.0;
    } catch (_err) {
      // Mantenemos mediaSourceRouted=false para que el.volume siga operando
      mediaSourceRouted = false;
      el.volume = Math.max(0, Math.min(1, currentVolume * duckFactor));
    }
  }

  async function playTrack(track) {
    if (!track) return { ok: false, error: 'Pista inválida' };
    stopSynth();
    const myToken = ++playToken;
    const el = ensureAudioElement();
    routeMediaElement(el);

    if (activeTrackId !== track.id) {
      if (activeTrackUrl && activeTrackUrl.startsWith('blob:')) {
        URL.revokeObjectURL(activeTrackUrl);
      }
      if (track.blob instanceof Blob) {
        activeTrackUrl = URL.createObjectURL(track.blob);
      } else if (track.url) {
        activeTrackUrl = track.url;
      } else {
        return { ok: false, error: 'Sin audio disponible' };
      }
      activeTrackId = track.id;
      el.src = activeTrackUrl;
    }

    applyGain();
    try {
      await el.play();
      if (myToken !== playToken) {
        return { ok: false, cancelled: true };
      }
      isTrackPlaying = true;
      if (typeof onTrackStateChange === 'function') {
        onTrackStateChange({ id: activeTrackId, playing: true, name: track.name });
      }
      return { ok: true };
    } catch (err) {
      if (myToken !== playToken) {
        return { ok: false, cancelled: true };
      }
      return { ok: false, error: err && err.message ? err.message : 'No se pudo reproducir el audio' };
    }
  }

  function pauseTrack(notify) {
    playToken += 1;
    if (audioEl && !audioEl.paused) {
      audioEl.pause();
    }
    isTrackPlaying = false;
    if (notify !== false && typeof onTrackStateChange === 'function') {
      onTrackStateChange({ id: activeTrackId, playing: false });
    }
  }

  function clearActiveTrack(trackId) {
    if (trackId && activeTrackId !== trackId) return false;
    playToken += 1;
    if (audioEl) {
      try { audioEl.pause(); } catch (_err) {}
      audioEl.removeAttribute('src');
      try { audioEl.load(); } catch (_err) {}
    }
    if (activeTrackUrl && activeTrackUrl.startsWith('blob:')) {
      URL.revokeObjectURL(activeTrackUrl);
    }
    activeTrackUrl = null;
    activeTrackId = null;
    isTrackPlaying = false;
    if (typeof onTrackStateChange === 'function') {
      onTrackStateChange({ id: null, playing: false });
    }
    return true;
  }

  function seekTrack(pct) {
    if (!audioEl || !Number.isFinite(audioEl.duration) || audioEl.duration <= 0) return;
    const clamped = Math.max(0, Math.min(100, pct));
    audioEl.currentTime = (clamped / 100) * audioEl.duration;
  }

  function stopAll() {
    if (masterGain && ctx) {
      masterGain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.03);
    }
    stopSynth();
    pauseTrack(true);
    setBreeze(false);
  }

  function setVolume(v) {
    currentVolume = Math.max(0, Math.min(1, Number(v)));
    applyGain();
  }

  function setDucking(active) {
    duckFactor = active ? 0.22 : 1.0;
    applyGain();
  }

  function getEnergy() {
    if (!analyser || !freqData || (!isSynthPlaying && !isTrackPlaying && !isBreezeOn)) {
      return 0;
    }
    analyser.getByteFrequencyData(freqData);
    let sum = 0;
    const len = Math.min(48, freqData.length);
    for (let i = 0; i < len; i++) sum += freqData[i];
    return sum / (len * 255);
  }

  function pauseForBfcache() {
    if (synthTimer) {
      clearInterval(synthTimer);
      synthTimer = null;
    }
    if (breezeStopTimer) {
      clearTimeout(breezeStopTimer);
      breezeStopTimer = null;
    }
    if (audioEl && !audioEl.paused) {
      audioEl.pause();
    }
    if (ctx && ctx.state === 'running') {
      ctx.suspend().catch(() => {});
    }
  }

  function resumeAfterBfcache() {
    if (ctx && ctx.state === 'suspended' && (isSynthPlaying || isBreezeOn)) {
      ctx.resume().catch(() => {});
    }
    if (isSynthPlaying && ctx) {
      const sc = getSoundscape(soundscapeId);
      clearInterval(synthTimer);
      synthTimer = setInterval(tickSynth, (sc && sc.tempoMs * 2.2) || 2600);
    }
  }

  return {
    startSynth,
    stopSynth,
    setBreeze,
    playTouchChime,
    playBreathCue,
    playTrack,
    pauseTrack,
    clearActiveTrack,
    seekTrack,
    stopAll,
    setVolume,
    setDucking,
    getEnergy,
    pauseForBfcache,
    resumeAfterBfcache,
    getState: () => ({
      isSynthPlaying,
      isTrackPlaying,
      isBreezeOn,
      soundscapeId,
      activeTrackId,
      volume: currentVolume,
      duckFactor,
      mediaSourceRouted
    }),
    setCallbacks: (cbs) => {
      onTrackProgress = cbs && cbs.onTrackProgress;
      onTrackStateChange = cbs && cbs.onTrackStateChange;
    }
  };
})();

window.MileSpeech = (function () {
  let speaking = false;
  let speechToken = 0;

  function pickSpanishVoice() {
    if (!('speechSynthesis' in window)) return null;
    const voices = window.speechSynthesis.getVoices() || [];
    return (
      voices.find((v) => /^es-(MX|CO|VE|US|ES)/i.test(v.lang)) ||
      voices.find((v) => /^es/i.test(v.lang)) ||
      null
    );
  }

  function stop() {
    speechToken += 1;
    if ('speechSynthesis' in window) {
      try { window.speechSynthesis.cancel(); } catch (_err) {}
    }
    speaking = false;
    if (window.MileAudio) window.MileAudio.setDucking(false);
  }

  function speak(text, onEnd) {
    if (!('speechSynthesis' in window) || !text) {
      if (typeof onEnd === 'function') onEnd();
      return false;
    }
    stop();
    const myToken = ++speechToken;
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'es-ES';
    utter.rate = 0.94;
    utter.pitch = 1.0;
    const voice = pickSpanishVoice();
    if (voice) utter.voice = voice;

    speaking = true;
    if (window.MileAudio) window.MileAudio.setDucking(true);
    const finish = () => {
      if (myToken !== speechToken) return;
      speaking = false;
      if (window.MileAudio) window.MileAudio.setDucking(false);
      if (typeof onEnd === 'function') onEnd();
    };
    utter.onend = finish;
    utter.onerror = finish;
    window.speechSynthesis.speak(utter);
    return true;
  }

  return {
    speak,
    stop,
    isSpeaking: () => speaking
  };
})();
