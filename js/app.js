/* Orquestador Principal v4.0 — JAMILE NOVA · Salud, IA, Monetización y Horóscopo 2027 */
(function () {
  const LS_PREFS = 'mile_nova_prefs_v3';
  const LS_HEALTH = 'mile_nova_health_v3';
  const LS_ACH = 'mile_nova_projects_v3';
  const LS_ACH_INIT = 'mile_nova_projects_seeded_v3';
  const LS_BIRTH = 'mile_nova_birth_v3';
  const LS_CUSTOM_Q = 'mile_nova_quotes_v3';
  const MAX_AUDIO_BYTES = 25 * 1024 * 1024;
  const MAX_IMAGE_BYTES = 15 * 1024 * 1024;

  const Data = window.MileData;
  const Storage = window.MileStorage;
  const AudioEng = window.MileAudio;
  const Speech = window.MileSpeech;
  const Vitality = window.MileVitality;
  const CardExport = window.MileCardExport;

  function getTodayKey() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  const state = {
    view: 'salud',
    canvasMode: 'bio_aurora',
    touchSound: true,
    liveSpark: 'Tu energía hoy vale oro: toca el lienzo y suelta una nueva frase.',
    health: { date: getTodayKey(), water: 0, waterGoal: 8, habits: {} },
    activeRitualId: 'respiracion',
    ritualRunning: false,
    ritualTimer: null,
    ritualStartMs: 0,
    ritualElapsed: 0,
    healthTipFilter: 'todas',
    showAllTips: false,
    aiGoalId: 'vender_wa',
    monetizeFilter: 'todas',
    showAllRoutes: false,
    showAllRadar: false,
    zenMode: false,
    achFilter: 'todas',
    isSavingProject: false,
    pendingAchPhotoData: null,
    achievements: [],
    achPhotosMap: {},
    todaySignId: 'capricornio',
    birth: null,
    forecast: null,
    quoteCat: 'momento',
    quoteIdx: 0,
    customQuoteText: null,
    customQuotes: [],
    cardFormat: '9x16',
    cardFrame: 'esmeralda',
    includePhoto: true,
    selectedPhotoId: null,
    highContrast: false,
    photos: [],
    tracks: [],
    isSeekingTrack: false,
    deferredInstallPrompt: null,
    lastFocusedBeforeModal: null,
    toastTimer: null,
    pendingDeleteAch: null,
    pendingDeleteTimer: null,
    pendingWaterUndo: null
  };

  const els = {};
  function $(id) { return document.getElementById(id); }

  function cacheElements() {
    [
      'auraBgCanvas', 'vitalityCanvas', 'openingOverlay', 'btnOpenGift', 'btnOpenSilent',
      'zenOverlay', 'btnZenMode', 'btnExitZen', 'btnZenNextSpark', 'btnZenShareWa', 'zenQuoteText',
      'btnReopenCover', 'btnAudioQuick', 'audioQuickLabel', 'btnAudioDrawer', 'btnContrastToggle',
      'contrastToggleLabel', 'waterGoalSummary', 'calcMoreSummary',
      'btnToggleAllTips', 'btnToggleAllRoutes', 'btnToggleAllRadar',
      'btnOpenLetter', 'btnInstallApp', 'audioDrawer', 'btnCloseAudioDrawer', 'soundscapeGrid',
      'btnBreezeToggle', 'volumeSlider', 'btnStopAllAudio', 'trackFileInput', 'trackPlayerBar',
      'btnTrackPlayPause', 'trackCurrentTitle', 'trackTimeLabel', 'trackSeekSlider', 'trackList',
      'vitalityGreeting', 'btnTouchSoundToggle', 'btnPulseSpark', 'liveMotivationText',
      'btnShareLiveSpark', 'canvasModePills', 'waterPctBadge', 'waterCountNum', 'waterGoalText',
      'waterProgressBar', 'waterProgressFill', 'waterStatusMsg', 'btnWaterMinus', 'btnWaterPlus',
      'btnWaterReset', 'waterGoalInput', 'vitalityScoreBadge', 'healthHabitsList',
      'habitsProgressFill', 'ritualTimerBadge', 'ritualSelector', 'ritualActiveTitle',
      'ritualActiveStepBadge', 'ritualPhaseText', 'ritualSecondsLeft', 'ritualStepLabel', 'ritualProgressFill',
      'btnStartStopRitual', 'btnSpeakRitual', 'healthTipFilterPills', 'healthTipsGrid',
      'aiGoalPills', 'aiTopicInput', 'aiPromptOutput', 'btnCopyAiPrompt', 'btnShareAiPromptWa',
      'calcMaterials', 'calcHours', 'calcRate', 'calcMargin', 'calcWeekly',
      'calcPriceOut', 'calcProfitOut', 'calcMonthlyOut', 'btnSaveCalcProject',
      'monetizeFilterPills', 'monetizeRoutesGrid', 'aiRadarGrid',
      'statDoneCount', 'statProgCount', 'statTotalCount', 'achievementForm',
      'achCategory', 'achStatus', 'achTitle', 'achDetail', 'achPhotoInput', 'achPhotoName',
      'btnAddAchievement', 'achFilterPills', 'achievementsList', 'horoscopeDateLabel', 'todaySignBadge',
      'zodiacPickerGrid', 'hTodayColor', 'hTodayNumber', 'hTodayHour', 'hTodayOverview',
      'hTodayHealth', 'hTodayMoney', 'hTodayHeart', 'hTodayAffirmation',
      'btnShareTodayHoroscope', 'btnSpeakTodayHoroscope', 'btnUseTodayOnCard',
      'birthForm', 'birthDay', 'birthMonth', 'birthYear', 'btnReveal2027', 'forecastResult',
      'fZodiacBadge', 'fYearNumBadge', 'fColorBadge', 'fTitle', 'fMotto', 'fZodiacNote',
      'fPillarsGrid', 'fSeasonsGrid', 'btnShare2027Wa', 'btnUse2027OnCard',
      'momentGreetingEyebrow', 'dailyQuoteTag', 'quoteCategoryPills', 'dailyQuoteText',
      'dailyQuoteAuthor', 'btnNewQuote', 'btnShareQuoteWa', 'btnCopyQuote', 'btnSpeakQuote',
      'btnUseQuoteOnCard', 'customQuoteForm', 'customQuoteInput', 'cardFormatPills',
      'cardFramePills', 'chkIncludePhoto', 'cardPreviewCanvas', 'btnDownloadCard',
      'btnShareCard', 'photoFileInput', 'photoGallery', 'btnOpenLetterRecuerdo', 'btnInstallCard',
      'letterModal', 'btnCloseLetter', 'btnCloseLetterBottom', 'btnSpeakLetter',
      'letterBodyHost', 'letterSignature', 'toast', 'toastText', 'toastAction'
    ].forEach((id) => { els[id] = $(id); });
  }

  function hideToast() {
    if (state.toastTimer) { clearTimeout(state.toastTimer); state.toastTimer = null; }
    if (els.toast) els.toast.hidden = true;
    if (els.toastAction) {
      els.toastAction.hidden = true;
      els.toastAction.onclick = null;
    }
  }

  function showToast(msg, actionLabel, actionFn, durationMs) {
    if (!els.toast || !els.toastText) return;
    if (state.toastTimer) { clearTimeout(state.toastTimer); state.toastTimer = null; }
    els.toastText.textContent = msg;
    if (actionLabel && typeof actionFn === 'function') {
      els.toastAction.textContent = actionLabel;
      els.toastAction.hidden = false;
      els.toastAction.onclick = () => { els.toast.hidden = true; actionFn(); };
    } else {
      els.toastAction.hidden = true;
      els.toastAction.onclick = null;
    }
    els.toast.hidden = false;
    state.toastTimer = setTimeout(() => { els.toast.hidden = true; }, durationMs || 3800);
  }

  async function copyTextSafe(text) {
    const clean = String(text || '');
    if (!clean) return false;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(clean);
        return true;
      }
    } catch (_err) {}
    try {
      const ta = document.createElement('textarea');
      ta.value = clean;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand && document.execCommand('copy');
      ta.remove();
      return Boolean(ok);
    } catch (_err) {
      return false;
    }
  }

  function loadGoogleFontsAsync() {
    if (document.getElementById('mile-gfonts')) return;
    const link = document.createElement('link');
    link.id = 'mile-gfonts';
    link.rel = 'stylesheet';
    link.href = 'https://fonts.googleapis.com/css2?family=Outfit:wght@600;700;800&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap';
    document.head.appendChild(link);
  }

  function setBackgroundInert(isInert) {
    ['topbar', 'mainContent'].forEach((id) => {
      const node = $(id);
      if (node) node.inert = Boolean(isInert);
    });
    const nav = document.querySelector('.main-nav');
    if (nav) nav.inert = Boolean(isInert);
    if (els.audioDrawer) els.audioDrawer.inert = Boolean(isInert);
  }

  function openWhatsAppShare(text) {
    const clean = String(text || '').trim();
    if (!clean) return;
    if (navigator.share) {
      navigator.share({ text: clean }).catch((err) => {
        if (err && err.name === 'AbortError') return;
        window.open(`https://wa.me/?text=${encodeURIComponent(clean)}`, '_blank', 'noopener,noreferrer');
      });
    } else {
      window.open(`https://wa.me/?text=${encodeURIComponent(clean)}`, '_blank', 'noopener,noreferrer');
    }
  }

  /* ---------- Persistencia ---------- */
  function savePrefs() {
    Storage.safeJsonSet(LS_PREFS, {
      canvasMode: state.canvasMode,
      touchSound: state.touchSound,
      highContrast: state.highContrast,
      quoteCat: state.quoteCat,
      todaySignId: state.todaySignId,
      selectedPhotoId: state.selectedPhotoId
    });
  }

  function loadPrefs() {
    const p = Storage.safeJsonGet(LS_PREFS, {});
    if (p && typeof p === 'object') {
      if (Vitality.MODES.some((m) => m.id === p.canvasMode)) state.canvasMode = p.canvasMode;
      if (typeof p.touchSound === 'boolean') state.touchSound = p.touchSound;
      if (typeof p.highContrast === 'boolean') state.highContrast = p.highContrast;
      if (Data.MESSAGE_CATEGORIES.some((c) => c.id === p.quoteCat)) state.quoteCat = p.quoteCat;
      if (Data.ZODIAC_SIGNS.some((z) => z.id === p.todaySignId)) state.todaySignId = p.todaySignId;
      if (typeof p.selectedPhotoId === 'string') state.selectedPhotoId = p.selectedPhotoId;
    }
    applyContrast();
  }

  function ensureHealthToday() {
    const today = getTodayKey();
    if (state.health.date !== today) {
      state.health = {
        date: today,
        water: 0,
        waterGoal: Math.max(4, Math.min(16, Number(state.health.waterGoal) || 8)),
        habits: {}
      };
      Storage.safeJsonSet(LS_HEALTH, state.health);
    }
  }

  function loadHealth() {
    const today = getTodayKey();
    const saved = Storage.safeJsonGet(LS_HEALTH, null);
    if (saved && typeof saved === 'object' && !Array.isArray(saved)) {
      const goal = Math.max(4, Math.min(16, Math.round(Number(saved.waterGoal) || 8)));
      if (saved.date === today) {
        state.health = {
          date: today,
          water: Math.max(0, Math.min(30, Math.round(Number(saved.water) || 0))),
          waterGoal: goal,
          habits: (saved.habits && typeof saved.habits === 'object') ? saved.habits : {}
        };
      } else {
        state.health = { date: today, water: 0, waterGoal: goal, habits: {} };
      }
    }
  }

  function persistHealth() {
    return Storage.safeJsonSet(LS_HEALTH, state.health);
  }

  function loadAchievements() {
    const seeded = Storage.safeJsonGet(LS_ACH_INIT, false);
    const saved = Storage.safeArrayGet(LS_ACH, null);
    state.achievements = Array.isArray(saved)
      ? saved.filter((a) => a && typeof a.id === 'string' && typeof a.title === 'string')
      : [];
    if (!seeded && state.achievements.length === 0) {
      state.achievements = [Object.assign({}, Data.SAMPLE_PROJECT)];
      Storage.safeJsonSet(LS_ACH_INIT, true);
      Storage.safeJsonSet(LS_ACH, state.achievements);
    }
  }

  function persistAchievements() {
    return Storage.safeJsonSet(LS_ACH, state.achievements);
  }

  function loadCustomQuotes() {
    const saved = Storage.safeArrayGet(LS_CUSTOM_Q, []);
    state.customQuotes = Array.isArray(saved)
      ? saved.filter((q) => q && typeof q.text === 'string' && q.text.trim())
      : [];
  }

  function persistCustomQuotes() {
    return Storage.safeJsonSet(LS_CUSTOM_Q, state.customQuotes);
  }

  function applyContrast() {
    document.body.classList.toggle('high-contrast', state.highContrast);
    if (els.btnContrastToggle) els.btnContrastToggle.setAttribute('aria-pressed', String(state.highContrast));
    if (els.contrastToggleLabel) els.contrastToggleLabel.textContent = state.highContrast ? 'Modo Oscuro' : 'Modo Claro';
    if (Vitality && Vitality.resizeAll) Vitality.resizeAll();
  }

  function setZenMode(on) {
    const wasZen = state.zenMode;
    state.zenMode = Boolean(on);
    document.body.classList.toggle('zen-mode', state.zenMode);
    if (els.zenOverlay) els.zenOverlay.hidden = !state.zenMode;
    if (els.btnZenMode) els.btnZenMode.setAttribute('aria-pressed', String(state.zenMode));
    if (els.zenQuoteText) els.zenQuoteText.textContent = state.liveSpark;
    if (state.zenMode) hideToast();
    Vitality.setZenMode(state.zenMode);
    if (wasZen && !state.zenMode && els.btnZenMode) {
      setTimeout(() => { try { els.btnZenMode.focus(); } catch (_err) {} }, 20);
    }
  }

  const VIEW_MODE_MAP = {
    salud: 'bio_aurora',
    ia: 'neural_ia',
    horoscopo: 'cosmos_astral',
    motivacion: 'energia_solar'
  };

  /* ---------- Navegación de 4 Hubs ---------- */
  function switchView(viewId) {
    if (viewId !== 'salud') stopRitual(false);
    state.view = viewId;
    document.querySelectorAll('.nav-tab').forEach((btn) => {
      const active = btn.dataset.view === viewId;
      btn.classList.toggle('is-active', active);
      if (active) btn.setAttribute('aria-current', 'page');
      else btn.removeAttribute('aria-current');
    });
    ['salud', 'ia', 'horoscopo', 'motivacion'].forEach((id) => {
      const sec = $(`view-${id}`);
      if (!sec) return;
      const active = id === viewId;
      sec.hidden = !active;
      sec.classList.toggle('is-active', active);
    });
    const autoMode = VIEW_MODE_MAP[viewId];
    if (autoMode && autoMode !== state.canvasMode) {
      state.canvasMode = autoMode;
      Vitality.setMode(autoMode);
      renderCanvasModePills();
    }
    const hero = document.querySelector('.vitality-hero');
    if (hero) {
      hero.classList.toggle('is-compact', viewId !== 'salud');
      window.dispatchEvent(new Event('resize'));
    }
    if (viewId === 'motivacion') renderCardPreview();
  }

  /* ---------- Lienzo Vivo de Motivación al Clic ---------- */
  function renderCanvasModePills() {
    els.canvasModePills.replaceChildren();
    Vitality.MODES.forEach((m) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'pill-btn' + (m.id === state.canvasMode ? ' is-active' : '');
      btn.dataset.canvasMode = m.id;
      btn.setAttribute('aria-pressed', String(m.id === state.canvasMode));
      btn.textContent = m.label;
      btn.title = m.desc;
      btn.addEventListener('click', () => {
        state.canvasMode = m.id;
        Vitality.setMode(m.id);
        savePrefs();
        renderCanvasModePills();
        Vitality.triggerCenter();
      });
      els.canvasModePills.appendChild(btn);
    });
  }

  function syncTouchSoundBtn() {
    els.btnTouchSoundToggle.classList.toggle('is-active', state.touchSound);
    els.btnTouchSoundToggle.setAttribute('aria-pressed', String(state.touchSound));
    els.btnTouchSoundToggle.textContent = state.touchSound ? '♪ Sonido: On' : '♪ Sonido: Off';
    Vitality.setTouchSound(state.touchSound);
  }

  /* ---------- HUB 1: SALUD & VITALIDAD ---------- */
  function renderWater() {
    ensureHealthToday();
    const count = state.health.water;
    const goal = Math.max(4, Math.min(16, state.health.waterGoal || 8));
    const pct = Math.min(100, Math.round((count / goal) * 100));
    els.waterCountNum.textContent = String(count);
    els.waterGoalText.textContent = `de ${goal} vasos`;
    if (els.waterGoalSummary) els.waterGoalSummary.textContent = `Cambiar meta diaria (${goal} vasos)`;
    els.waterPctBadge.textContent = `${pct}%`;
    els.waterGoalInput.value = String(goal);
    els.waterProgressFill.style.width = `${pct}%`;
    els.waterProgressBar.setAttribute('aria-valuemax', String(goal));
    els.waterProgressBar.setAttribute('aria-valuenow', String(count));

    if (count >= goal) {
      els.waterStatusMsg.textContent = '¡Meta de hidratación cumplida hoy! Tu cuerpo y mente lo agradecen.';
    } else if (count >= Math.ceil(goal / 2)) {
      els.waterStatusMsg.textContent = '¡Vas excelente! Ya superaste la mitad de tu agua diaria.';
    } else {
      els.waterStatusMsg.textContent = 'Un vaso ahora despeja la mente y cuida tus articulaciones.';
    }
  }

  function adjustWater(delta) {
    ensureHealthToday();
    state.pendingWaterUndo = null;
    const prev = state.health.water;
    const goal = Math.max(4, Math.min(16, state.health.waterGoal || 8));
    const next = Math.max(0, Math.min(30, prev + delta));
    state.health.water = next;
    if (next >= goal) {
      state.health.habits.agua = true;
    } else if (prev >= goal && next < goal) {
      state.health.habits.agua = false;
    }
    persistHealth();
    renderWater();
    renderHabits();
    if (delta > 0 && (next === goal || next === Math.ceil(goal / 2))) {
      Vitality.triggerCenter(next >= goal ? '¡Meta de agua cumplida hoy!' : '¡Mitad de tu hidratación lograda!');
    }
  }

  function renderHabits() {
    ensureHealthToday();
    els.healthHabitsList.replaceChildren();
    let done = 0;
    Data.HEALTH_HABITS.forEach((h) => {
      const checked = Boolean(state.health.habits[h.id]);
      if (checked) done += 1;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'habit-pill' + (checked ? ' is-done' : '');
      btn.setAttribute('aria-pressed', String(checked));
      btn.dataset.habitId = h.id;

      const icon = document.createElement('span');
      icon.className = 'habit-check';
      icon.setAttribute('aria-hidden', 'true');
      icon.textContent = checked ? '✓' : '';

      const txt = document.createElement('span');
      txt.textContent = h.label;

      btn.appendChild(icon);
      btn.appendChild(txt);
      btn.addEventListener('click', () => {
        ensureHealthToday();
        state.health.habits[h.id] = !state.health.habits[h.id];
        persistHealth();
        renderHabits();
        if (state.health.habits[h.id]) {
          Vitality.triggerCenter('¡Bien hecho! Un hábito sano más hoy');
        }
      });
      els.healthHabitsList.appendChild(btn);
    });
    const pct = Math.round((done / Data.HEALTH_HABITS.length) * 100);
    els.vitalityScoreBadge.textContent = `${pct}% · ${done}/${Data.HEALTH_HABITS.length}`;
    els.habitsProgressFill.style.width = `${pct}%`;
  }

  function getActiveRitual() {
    return Data.HEALTH_RITUALS.find((r) => r.id === state.activeRitualId) || Data.HEALTH_RITUALS[0];
  }

  function renderRitualSelector() {
    els.ritualSelector.replaceChildren();
    Data.HEALTH_RITUALS.forEach((r) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ritual-chip' + (r.id === state.activeRitualId ? ' is-active' : '');
      btn.dataset.ritualId = r.id;
      btn.setAttribute('aria-pressed', String(r.id === state.activeRitualId));
      const strong = document.createElement('strong');
      strong.textContent = r.name;
      const small = document.createElement('small');
      small.textContent = r.shortDesc;
      btn.appendChild(strong);
      btn.appendChild(small);
      btn.addEventListener('click', () => {
        stopRitual(false);
        state.activeRitualId = r.id;
        renderRitualSelector();
        renderRitualIdle();
      });
      els.ritualSelector.appendChild(btn);
    });
  }

  function renderRitualIdle() {
    const r = getActiveRitual();
    els.ritualActiveTitle.textContent = r.name;
    if (els.ritualActiveStepBadge) els.ritualActiveStepBadge.textContent = r.steps[0].label;
    els.ritualPhaseText.textContent = r.steps[0].prompt;
    els.ritualSecondsLeft.textContent = `${r.durationSec}s`;
    els.ritualStepLabel.textContent = 'Listo';
    els.ritualTimerBadge.textContent = `Listo · ${r.durationSec} s`;
    els.ritualProgressFill.style.width = '0%';
    els.btnStartStopRitual.textContent = 'Iniciar pausa';
    els.btnStartStopRitual.setAttribute('aria-pressed', 'false');
  }

  function stopRitual(completed) {
    state.ritualRunning = false;
    if (state.ritualTimer) {
      clearInterval(state.ritualTimer);
      state.ritualTimer = null;
    }
    Vitality.setRitualPulse({ active: false, phase: 'idle', label: '', scale: 1.0, progress: 0 });
    const r = getActiveRitual();
    els.btnStartStopRitual.textContent = 'Iniciar pausa';
    els.btnStartStopRitual.setAttribute('aria-pressed', 'false');
    if (completed) {
      if (els.ritualActiveStepBadge) els.ritualActiveStepBadge.textContent = 'Completado';
      els.ritualStepLabel.textContent = '¡Listo!';
      els.ritualSecondsLeft.textContent = '0s';
      els.ritualTimerBadge.textContent = 'Completado';
      els.ritualProgressFill.style.width = '100%';
      Vitality.triggerCenter('¡Pausa completada! Tu energía se renovó');
      showToast(`Completaste ${r.name}.`);
    } else {
      renderRitualIdle();
    }
  }

  function startRitual() {
    stopRitual(false);
    const r = getActiveRitual();
    state.ritualRunning = true;
    state.ritualStartMs = performance.now();
    state.ritualElapsed = 0;
    els.btnStartStopRitual.textContent = 'Detener pausa';
    els.btnStartStopRitual.setAttribute('aria-pressed', 'true');

    const tick = () => {
      if (!state.ritualRunning) return;
      state.ritualElapsed = Math.max(0, (performance.now() - state.ritualStartMs) / 1000);
      const rem = Math.max(0, r.durationSec - state.ritualElapsed);
      const progress = Math.min(1, state.ritualElapsed / r.durationSec);

      let currentStep = r.steps[0];
      let scale = 1.0;

      if (r.mode === 'breath') {
        const cycle = state.ritualElapsed % 10;
        if (cycle < 4) {
          currentStep = r.steps[0];
          scale = 0.96 + (cycle / 4) * 0.28;
        } else {
          currentStep = r.steps[1];
          scale = 1.24 - ((cycle - 4) / 6) * 0.28;
        }
      } else {
        let acc = 0;
        for (const st of r.steps) {
          if (state.ritualElapsed < acc + st.sec) {
            currentStep = st;
            break;
          }
          acc += st.sec;
          currentStep = st;
        }
        scale = 1.0 + Math.sin(state.ritualElapsed * 1.4) * 0.08;
      }

      els.ritualActiveTitle.textContent = r.name;
      if (els.ritualActiveStepBadge) els.ritualActiveStepBadge.textContent = currentStep.label;
      els.ritualPhaseText.textContent = currentStep.prompt;
      els.ritualSecondsLeft.textContent = `${Math.ceil(rem)}s`;
      els.ritualStepLabel.textContent = currentStep.shortLabel || 'Activo';
      els.ritualTimerBadge.textContent = `En curso · ${Math.ceil(rem)} s`;
      els.ritualProgressFill.style.width = `${Math.round(progress * 100)}%`;
      Vitality.setRitualPulse({ active: true, phase: currentStep.phase, label: currentStep.shortLabel || currentStep.label, scale, progress });

      if (rem <= 0) {
        stopRitual(true);
      }
    };
    tick();
    state.ritualTimer = setInterval(tick, 250);
  }

  function renderHealthTipFilters() {
    els.healthTipFilterPills.replaceChildren();
    Data.HEALTH_TIP_CATEGORIES.forEach((c) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'pill-btn' + (c.id === state.healthTipFilter ? ' is-active' : '');
      btn.setAttribute('aria-pressed', String(c.id === state.healthTipFilter));
      btn.textContent = c.label;
      btn.addEventListener('click', () => {
        state.healthTipFilter = c.id;
        renderHealthTipFilters();
        renderHealthTips();
      });
      els.healthTipFilterPills.appendChild(btn);
    });
  }

  function renderHealthTips() {
    els.healthTipsGrid.replaceChildren();
    const allItems = state.healthTipFilter === 'todas'
      ? Data.HEALTH_TIPS
      : Data.HEALTH_TIPS.filter((t) => t.cat === state.healthTipFilter);

    const canCollapse = state.healthTipFilter === 'todas' && allItems.length > 4;
    const items = (canCollapse && !state.showAllTips) ? allItems.slice(0, 4) : allItems;
    if (els.btnToggleAllTips) {
      els.btnToggleAllTips.hidden = !canCollapse;
      els.btnToggleAllTips.textContent = state.showAllTips ? 'Mostrar menos consejos' : `Ver los ${allItems.length} consejos`;
    }

    items.forEach((tip) => {
      const card = document.createElement('div');
      card.className = 'tip-card';
      const h3 = document.createElement('h3');
      h3.textContent = tip.title;
      const p = document.createElement('p');
      p.textContent = tip.text;
      const acts = document.createElement('div');
      acts.className = 'tip-card-actions';

      const bSpeak = document.createElement('button');
      bSpeak.type = 'button';
      bSpeak.className = 'btn btn-ghost btn-sm';
      bSpeak.textContent = 'Escuchar';
      bSpeak.addEventListener('click', () => Speech.speak(`${tip.title}. ${tip.text}`));

      const bWa = document.createElement('button');
      bWa.type = 'button';
      bWa.className = 'btn btn-outline btn-sm';
      bWa.textContent = 'WhatsApp';
      bWa.addEventListener('click', () => openWhatsAppShare(`Consejo de salud: ${tip.title} — ${tip.text}`));

      acts.appendChild(bSpeak);
      acts.appendChild(bWa);
      card.appendChild(h3);
      card.appendChild(p);
      card.appendChild(acts);
      els.healthTipsGrid.appendChild(card);
    });
  }

  /* ---------- HUB 2: IA & MONETIZACIÓN ---------- */
  function buildCurrentAiPrompt() {
    const tpl = Data.AI_PROMPT_TEMPLATES.find((t) => t.id === state.aiGoalId) || Data.AI_PROMPT_TEMPLATES[0];
    const custom = (els.aiTopicInput && els.aiTopicInput.value || '').trim();
    return tpl.build(custom || tpl.defaultTopic);
  }

  function renderAiGoalPills() {
    els.aiGoalPills.replaceChildren();
    Data.AI_PROMPT_TEMPLATES.forEach((t) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'pill-btn' + (t.id === state.aiGoalId ? ' is-active' : '');
      btn.dataset.aiGoal = t.id;
      btn.setAttribute('aria-pressed', String(t.id === state.aiGoalId));
      btn.textContent = t.label;
      btn.addEventListener('click', () => {
        state.aiGoalId = t.id;
        renderAiGoalPills();
        updateAiPromptPreview();
      });
      els.aiGoalPills.appendChild(btn);
    });
  }

  function updateAiPromptPreview() {
    els.aiPromptOutput.textContent = buildCurrentAiPrompt();
  }

  function formatMoney(n) {
    return `$${Number(n || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  }

  function computeFairPrice() {
    const safeNum = (el, maxVal) => {
      const v = parseFloat(el ? el.value : '0');
      if (!Number.isFinite(v) || v < 0) return 0;
      return maxVal != null ? Math.min(maxVal, v) : v;
    };
    const materials = safeNum(els.calcMaterials, 100000);
    const hours = safeNum(els.calcHours, 1000);
    const rate = safeNum(els.calcRate, 10000);
    const marginPct = safeNum(els.calcMargin, 300);
    const weekly = Math.round(safeNum(els.calcWeekly, 200));

    const baseCost = materials + hours * rate;
    const suggestedPrice = baseCost * (1 + marginPct / 100);
    const netProfit = Math.max(0, suggestedPrice - materials);
    const monthly = netProfit * weekly * 4.3;

    els.calcPriceOut.textContent = formatMoney(suggestedPrice);
    els.calcProfitOut.textContent = formatMoney(netProfit);
    els.calcMonthlyOut.textContent = formatMoney(monthly);
    if (els.calcMoreSummary) {
      els.calcMoreSummary.textContent = `Ajustar margen extra (${marginPct}%) y ventas por semana (${weekly})`;
    }

    return { materials, hours, rate, marginPct, weekly, suggestedPrice, netProfit, monthly };
  }

  function renderMonetizeFilters() {
    els.monetizeFilterPills.replaceChildren();
    Data.MONETIZE_CATEGORIES.forEach((c) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'pill-btn' + (c.id === state.monetizeFilter ? ' is-active' : '');
      btn.setAttribute('aria-pressed', String(c.id === state.monetizeFilter));
      btn.textContent = c.label;
      btn.addEventListener('click', () => {
        state.monetizeFilter = c.id;
        renderMonetizeFilters();
        renderMonetizeRoutes();
      });
      els.monetizeFilterPills.appendChild(btn);
    });
  }

  function renderMonetizeRoutes() {
    els.monetizeRoutesGrid.replaceChildren();
    const allList = state.monetizeFilter === 'todas'
      ? Data.AI_MONETIZE_ROUTES
      : Data.AI_MONETIZE_ROUTES.filter((r) => r.cat === state.monetizeFilter);

    const canCollapse = state.monetizeFilter === 'todas' && allList.length > 3;
    const list = (canCollapse && !state.showAllRoutes) ? allList.slice(0, 3) : allList;
    if (els.btnToggleAllRoutes) {
      els.btnToggleAllRoutes.hidden = !canCollapse;
      els.btnToggleAllRoutes.textContent = state.showAllRoutes ? 'Mostrar menos ideas' : `Ver las ${allList.length} ideas`;
    }

    list.forEach((r) => {
      const card = document.createElement('div');
      card.className = 'route-card';

      const top = document.createElement('div');
      top.className = 'route-card-top';
      const b1 = document.createElement('span');
      b1.className = 'pill-badge pill-badge-emerald';
      b1.textContent = r.level;
      const b2 = document.createElement('span');
      b2.className = 'pill-badge pill-badge-teal';
      b2.textContent = r.tools;
      top.appendChild(b1);
      top.appendChild(b2);

      const h3 = document.createElement('h3');
      h3.textContent = r.title;
      const p = document.createElement('p');
      p.textContent = r.summary;

      const step = document.createElement('div');
      step.className = 'route-step';
      step.textContent = `Primer paso hoy (15 min): ${r.firstStep15m}`;

      const acts = document.createElement('div');
      acts.className = 'inline-actions';

      const bPrompt = document.createElement('button');
      bPrompt.type = 'button';
      bPrompt.className = 'btn btn-primary btn-sm';
      bPrompt.textContent = 'Probar con IA';
      bPrompt.addEventListener('click', () => {
        state.aiGoalId = r.promptPreset;
        els.aiTopicInput.value = r.topicHint;
        renderAiGoalPills();
        updateAiPromptPreview();
        els.aiTopicInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
        showToast('Mensaje listo arriba para copiar en Gemini o ChatGPT.');
      });

      const bSave = document.createElement('button');
      bSave.type = 'button';
      bSave.className = 'btn btn-outline btn-sm';
      bSave.textContent = 'Guardar idea';
      bSave.addEventListener('click', () => {
        addProjectItem({
          category: 'monetizar',
          status: 'en_progreso',
          title: r.title,
          detail: `${r.firstStep15m} (${r.tools})`
        });
      });

      acts.appendChild(bPrompt);
      acts.appendChild(bSave);
      card.appendChild(top);
      card.appendChild(h3);
      card.appendChild(p);
      card.appendChild(step);
      card.appendChild(acts);
      els.monetizeRoutesGrid.appendChild(card);
    });
  }

  function renderAiRadar() {
    els.aiRadarGrid.replaceChildren();
    const allRadar = Data.AI_TECH_RADAR;
    const canCollapse = allRadar.length > 3;
    const items = (canCollapse && !state.showAllRadar) ? allRadar.slice(0, 3) : allRadar;
    if (els.btnToggleAllRadar) {
      els.btnToggleAllRadar.hidden = !canCollapse;
      els.btnToggleAllRadar.textContent = state.showAllRadar ? 'Mostrar menos novedades' : `Ver las ${allRadar.length} novedades`;
    }
    items.forEach((item) => {
      const card = document.createElement('div');
      card.className = 'radar-card-item';
      const badge = document.createElement('span');
      badge.className = 'pill-badge';
      badge.textContent = item.tag;
      const h3 = document.createElement('h3');
      h3.textContent = item.title;
      const p = document.createElement('p');
      p.textContent = item.text;
      card.appendChild(badge);
      card.appendChild(h3);
      card.appendChild(p);
      els.aiRadarGrid.appendChild(card);
    });
  }

  /* Proyectos / Logros con IndexedDB ach_photos + rollback + limpieza de huérfanos (OPT-01) */
  function flushPendingDeletePhoto() {
    if (state.pendingDeleteTimer) {
      clearTimeout(state.pendingDeleteTimer);
      state.pendingDeleteTimer = null;
    }
    if (state.pendingDeleteAch && state.pendingDeleteAch.photoId) {
      const orphanId = state.pendingDeleteAch.photoId;
      delete state.achPhotosMap[orphanId];
      Storage.deleteAchPhoto(orphanId).catch(() => {});
    }
    state.pendingDeleteAch = null;
  }

  async function addProjectItem(opts) {
    if (state.isSavingProject) return false;
    state.isSavingProject = true;
    if (els.btnAddAchievement) els.btnAddAchievement.disabled = true;
    try {
      const prevList = state.achievements.slice();
      const id = `proj-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      let photoId = null;

      if (opts.photoDataUrl) {
        photoId = `achphoto-${id}`;
        const putRes = await Storage.putAchPhoto({ id: photoId, dataUrl: opts.photoDataUrl, createdAt: Date.now() });
        state.achPhotosMap[photoId] = opts.photoDataUrl;
        if (!putRes.ok) {
          showToast('Foto guardada solo en esta sesión (memoria limitada).');
        }
      }

      const item = {
        id,
        category: opts.category || 'monetizar',
        status: opts.status || 'en_progreso',
        title: String(opts.title || '').trim().slice(0, 80),
        detail: String(opts.detail || '').trim().slice(0, 500),
        photoId,
        createdAt: new Date().toISOString()
      };

      state.achievements.unshift(item);
      const saveRes = persistAchievements();
      if (!saveRes.ok) {
        state.achievements = prevList;
        if (photoId) {
          delete state.achPhotosMap[photoId];
          await Storage.deleteAchPhoto(photoId);
        }
        showToast('Espacio lleno en este teléfono: no se pudo guardar el proyecto.');
        return false;
      }

      renderAchStats();
      renderAchievements();
      showToast('Guardado en tus Proyectos.');
      return true;
    } finally {
      state.isSavingProject = false;
      if (els.btnAddAchievement) els.btnAddAchievement.disabled = false;
    }
  }

  function renderAchStats() {
    const done = state.achievements.filter((a) => a.status === 'terminado').length;
    const prog = state.achievements.length - done;
    els.statDoneCount.textContent = `${done} logrados`;
    els.statProgCount.textContent = `${prog} en marcha`;
    els.statTotalCount.textContent = `${state.achievements.length} total`;
  }

  function renderAchFilterPills() {
    els.achFilterPills.replaceChildren();
    Data.PROJECT_CATEGORIES.forEach((c) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'pill-btn' + (c.id === state.achFilter ? ' is-active' : '');
      btn.setAttribute('aria-pressed', String(c.id === state.achFilter));
      btn.textContent = c.label;
      btn.addEventListener('click', () => {
        state.achFilter = c.id;
        renderAchFilterPills();
        renderAchievements();
      });
      els.achFilterPills.appendChild(btn);
    });
  }

  function renderAchievements() {
    els.achievementsList.replaceChildren();
    const list = state.achFilter === 'todas'
      ? state.achievements
      : state.achievements.filter((a) => a.category === state.achFilter);

    if (!list.length) {
      const empty = document.createElement('div');
      empty.className = 'empty-box';
      empty.textContent = 'Aún no hay proyectos en esta categoría. Agrega tu primera idea arriba.';
      els.achievementsList.appendChild(empty);
      return;
    }

    const catLabelMap = Object.fromEntries(Data.PROJECT_CATEGORIES.map((c) => [c.id, c.label]));
    list.forEach((item) => {
      const card = document.createElement('div');
      card.className = 'ach-card';
      card.setAttribute('role', 'listitem');

      const head = document.createElement('div');
      head.className = 'ach-card-head';
      const catBadge = document.createElement('span');
      catBadge.className = 'pill-badge pill-badge-teal';
      catBadge.textContent = catLabelMap[item.category] || 'Proyecto';

      const stBadge = document.createElement('span');
      stBadge.className = item.status === 'terminado' ? 'pill-badge pill-badge-emerald' : 'pill-badge pill-badge-coral';
      stBadge.textContent = item.status === 'terminado' ? 'Logrado' : 'En marcha';
      head.appendChild(catBadge);
      head.appendChild(stBadge);

      const h3 = document.createElement('h3');
      h3.textContent = item.title;

      card.appendChild(head);
      card.appendChild(h3);

      if (item.detail) {
        const p = document.createElement('p');
        p.textContent = item.detail;
        card.appendChild(p);
      }

      const photoSrc = item.photoId ? state.achPhotosMap[item.photoId] : null;
      if (photoSrc) {
        const img = document.createElement('img');
        img.className = 'ach-thumb';
        img.src = photoSrc;
        img.alt = item.title;
        card.appendChild(img);
      }

      const acts = document.createElement('div');
      acts.className = 'inline-actions';

      const toggleBtn = document.createElement('button');
      toggleBtn.type = 'button';
      toggleBtn.className = 'btn btn-outline btn-sm';
      toggleBtn.textContent = item.status === 'terminado' ? 'Marcar en marcha' : 'Marcar logrado';
      toggleBtn.addEventListener('click', () => {
        const prev = item.status;
        item.status = item.status === 'terminado' ? 'en_progreso' : 'terminado';
        if (!persistAchievements().ok) {
          item.status = prev;
          showToast('No se pudo actualizar el estado por espacio lleno.');
          return;
        }
        renderAchStats();
        renderAchievements();
        if (item.status === 'terminado') Vitality.triggerCenter('¡Logro completado! Sigue brillando');
      });

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'btn btn-ghost btn-sm';
      delBtn.textContent = 'Eliminar';
      delBtn.addEventListener('click', () => {
        // Si había un proyecto borrado pendiente de limpieza IDB, purgar su foto ahora (OPT-01)
        flushPendingDeletePhoto();
        const prevList = state.achievements.slice();
        const idx = state.achievements.findIndex((x) => x.id === item.id);
        if (idx < 0) return;
        const removed = state.achievements.splice(idx, 1)[0];
        if (!persistAchievements().ok) {
          state.achievements = prevList;
          showToast('No se pudo guardar el borrado.');
          return;
        }
        state.pendingDeleteAch = removed;
        renderAchStats();
        renderAchievements();

        state.pendingDeleteTimer = setTimeout(() => {
          flushPendingDeletePhoto();
        }, 5500);

        showToast('Proyecto eliminado.', 'Deshacer', () => {
          if (!state.pendingDeleteAch) return;
          if (state.pendingDeleteTimer) {
            clearTimeout(state.pendingDeleteTimer);
            state.pendingDeleteTimer = null;
          }
          const restore = state.pendingDeleteAch;
          state.pendingDeleteAch = null;
          state.achievements.splice(Math.min(idx, state.achievements.length), 0, restore);
          persistAchievements();
          renderAchStats();
          renderAchievements();
          showToast('Proyecto restaurado.');
        }, 5500);
      });

      acts.appendChild(toggleBtn);
      acts.appendChild(delBtn);
      card.appendChild(acts);
      els.achievementsList.appendChild(card);
    });
  }

  /* ---------- HUB 3: HORÓSCOPO DIARIO VIVO + HORIZONTE 2027 ---------- */
  function computeDailyHoroscope(signId) {
    const signIdx = Math.max(0, Data.ZODIAC_SIGNS.findIndex((z) => z.id === signId));
    const sign = Data.ZODIAC_SIGNS[signIdx] || Data.ZODIAC_SIGNS[0];
    const now = new Date();
    const daySeed = now.getFullYear() * 372 + (now.getMonth() + 1) * 31 + now.getDate();
    const pools = Data.DAILY_HOROSCOPE_POOLS;
    // Multiplicadores coprimos con 12 (1, 5, 7, 11) -> 12/12 lecturas únicas por eje cada día (DEF-06)
    return {
      sign,
      dateLabel: now.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }),
      overview: pools.overviews[(daySeed + signIdx * 1) % pools.overviews.length],
      health: pools.health[(daySeed * 3 + signIdx * 5 + 2) % pools.health.length],
      money: pools.money[(daySeed * 5 + signIdx * 7 + 4) % pools.money.length],
      heart: pools.heart[(daySeed * 7 + signIdx * 11 + 1) % pools.heart.length],
      color: pools.colors[(daySeed + signIdx * 7 + 3) % pools.colors.length],
      number: ((daySeed + signIdx * 5) % 9) + 1,
      hour: pools.hours[(daySeed * 3 + signIdx * 11 + 5) % pools.hours.length],
      affirmation: pools.affirmations[(daySeed * 11 + signIdx * 5 + 7) % pools.affirmations.length]
    };
  }

  function renderZodiacPicker() {
    els.zodiacPickerGrid.replaceChildren();
    Data.ZODIAC_SIGNS.forEach((z) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'zodiac-btn' + (z.id === state.todaySignId ? ' is-active' : '');
      btn.dataset.signId = z.id;
      btn.setAttribute('aria-pressed', String(z.id === state.todaySignId));
      const sym = document.createElement('span');
      sym.className = 'z-sym';
      sym.setAttribute('aria-hidden', 'true');
      sym.textContent = z.symbol;
      const strong = document.createElement('strong');
      strong.textContent = z.name;
      const small = document.createElement('small');
      small.textContent = z.element;
      btn.appendChild(sym);
      btn.appendChild(strong);
      btn.appendChild(small);
      btn.addEventListener('click', () => {
        state.todaySignId = z.id;
        savePrefs();
        renderZodiacPicker();
        renderTodayHoroscope();
      });
      els.zodiacPickerGrid.appendChild(btn);
    });
  }

  function renderTodayHoroscope() {
    const h = computeDailyHoroscope(state.todaySignId);
    els.horoscopeDateLabel.textContent = `Horóscopo vivo · ${h.dateLabel}`;
    els.todaySignBadge.textContent = `${h.sign.symbol} ${h.sign.name} · ${h.sign.element}`;
    els.hTodayColor.textContent = `Color: ${h.color}`;
    els.hTodayNumber.textContent = `Número clave: ${h.number}`;
    els.hTodayHour.textContent = `Hora ideal: ${h.hour}`;
    els.hTodayOverview.textContent = h.overview;
    els.hTodayHealth.textContent = h.health;
    els.hTodayMoney.textContent = h.money;
    els.hTodayHeart.textContent = h.heart;
    els.hTodayAffirmation.textContent = `Afirmación de hoy: “${h.affirmation}”`;
    if (Vitality && Vitality.setActiveZodiac) Vitality.setActiveZodiac(h.sign);
    return h;
  }

  /* Validación estricta de fecha de nacimiento + Año Personal 2027 */
  function validateBirthInput(dayRaw, monthRaw, yearRaw) {
    const dStr = String(dayRaw == null ? '' : dayRaw).trim();
    const mStr = String(monthRaw == null ? '' : monthRaw).trim();
    const yStr = String(yearRaw == null ? '' : yearRaw).trim();
    if (!/^\d+$/.test(dStr) || !/^\d+$/.test(mStr)) {
      return { ok: false, error: 'Ingresa un día y un mes válidos en números enteros.' };
    }
    const day = Number(dStr);
    const month = Number(mStr);
    if (!Number.isInteger(month) || month < 1 || month > 12) {
      return { ok: false, error: 'Elige un mes entre Enero y Diciembre.' };
    }
    let year = null;
    if (yStr !== '') {
      if (!/^\d{4}$/.test(yStr)) {
        return { ok: false, error: 'El año debe tener 4 dígitos (entre 1920 y 2026).' };
      }
      year = Number(yStr);
      if (year < 1920 || year > 2026) {
        return { ok: false, error: 'Ingresa un año entre 1920 y 2026.' };
      }
    }
    const checkYear = year || 2024; // Si no pone año, 29 feb es válido (2024 bisiesto)
    const maxDays = new Date(checkYear, month, 0).getDate();
    if (!Number.isInteger(day) || day < 1 || day > maxDays) {
      return { ok: false, error: `Ese mes solo tiene ${maxDays} días${year ? ` en ${year}` : ''}.` };
    }
    return { ok: true, day, month, year };
  }

  function reduceTo1to9(num) {
    let n = Math.abs(Math.floor(Number(num) || 0));
    if (!Number.isFinite(n) || n <= 0) return 1;
    while (n > 9) {
      let sum = 0;
      while (n > 0) {
        sum += n % 10;
        n = Math.floor(n / 10);
      }
      n = sum;
    }
    return Math.max(1, Math.min(9, n));
  }

  function getZodiacForDate(day, month) {
    const md = month * 100 + day;
    for (const z of Data.PREDICTION_2027.zodiac) {
      const s = z.start[0] * 100 + z.start[1];
      const e = z.end[0] * 100 + z.end[1];
      if (s <= e) {
        if (md >= s && md <= e) return z;
      } else {
        if (md >= s || md <= e) return z;
      }
    }
    return Data.PREDICTION_2027.zodiac[0];
  }

  function computeForecast2027(day, month, year) {
    const zodiac = getZodiacForDate(day, month);
    const digits = `${day}${month}2027`;
    let sum = 0;
    for (const ch of digits) sum += Number(ch) || 0;
    const yearNum = reduceTo1to9(sum);
    const info = Data.PREDICTION_2027.years[yearNum] || Data.PREDICTION_2027.years[1];
    return { day, month, year, zodiac, yearNum, info };
  }

  function renderForecast(fc) {
    if (!fc) return;
    state.forecast = fc;
    els.forecastResult.hidden = false;
    els.fZodiacBadge.textContent = `${fc.zodiac.name} · ${fc.zodiac.element}`;
    els.fYearNumBadge.textContent = `Año Personal ${fc.yearNum}`;
    els.fColorBadge.textContent = `Energía: ${fc.info.color}`;
    els.fTitle.textContent = fc.info.title;
    els.fMotto.textContent = `“${fc.info.motto}”`;
    els.fZodiacNote.textContent = fc.zodiac.note;

    els.fPillarsGrid.replaceChildren();
    const pillarEntries = [
      ['Salud y Vitalidad 2027', fc.info.pillars.salud],
      ['IA y Monetización', fc.info.pillars.ia],
      ['Hogar y Calma', fc.info.pillars.hogar],
      ['Puerta Clave 2027', fc.info.pillars.puerta]
    ];
    pillarEntries.forEach(([title, text]) => {
      const box = document.createElement('div');
      box.className = 'pillar-box';
      const st = document.createElement('strong');
      st.textContent = title;
      const p = document.createElement('p');
      p.textContent = text;
      box.appendChild(st);
      box.appendChild(p);
      els.fPillarsGrid.appendChild(box);
    });

    els.fSeasonsGrid.replaceChildren();
    fc.info.seasons.forEach((s) => {
      const box = document.createElement('div');
      box.className = 'season-box';
      box.textContent = s;
      els.fSeasonsGrid.appendChild(box);
    });
  }

  function loadSavedBirth() {
    const b = Storage.safeJsonGet(LS_BIRTH, null);
    if (!b || typeof b !== 'object') return;
    const valid = validateBirthInput(b.day, b.month, b.year == null ? '' : b.year);
    if (!valid.ok) return;
    state.birth = { day: valid.day, month: valid.month, year: valid.year };
    els.birthDay.value = String(valid.day);
    els.birthMonth.value = String(valid.month);
    if (valid.year) els.birthYear.value = String(valid.year);
    const fc = computeForecast2027(valid.day, valid.month, valid.year);
    state.todaySignId = fc.zodiac.id;
    renderForecast(fc);
  }

  /* ---------- HUB 4: MOTIVACIÓN, WHATSAPP, POSTAL & ÁLBUM ---------- */
  function getMomentBucket() {
    const h = new Date().getHours();
    if (h < 12) return { cat: 'manana', label: 'Mañana con vitalidad', greeting: 'Buenos días, hermanita Mile' };
    if (h < 19) return { cat: 'tarde', label: 'Tarde en equilibrio', greeting: 'Buenas tardes, hermanita Mile' };
    return { cat: 'noche', label: 'Noche en calma', greeting: 'Buenas noches, hermanita Mile' };
  }

  function getQuotesForCategory(catId) {
    if (catId === 'momento') {
      const bucket = getMomentBucket();
      return Data.MESSAGES.filter((m) => m.cat === bucket.cat);
    }
    if (catId === 'mias') return state.customQuotes;
    return Data.MESSAGES.filter((m) => m.cat === catId);
  }

  function getActiveQuoteObj() {
    if (state.customQuoteText) {
      return { text: state.customQuoteText, author: 'Selección para tu postal' };
    }
    const list = getQuotesForCategory(state.quoteCat);
    if (!list.length) return { text: '', author: '' };
    const idx = ((state.quoteIdx % list.length) + list.length) % list.length;
    return list[idx];
  }

  function renderQuoteCategories() {
    els.quoteCategoryPills.replaceChildren();
    Data.MESSAGE_CATEGORIES.forEach((c) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'pill-btn' + (c.id === state.quoteCat ? ' is-active' : '');
      btn.dataset.quoteCat = c.id;
      btn.setAttribute('aria-pressed', String(c.id === state.quoteCat));
      btn.textContent = c.id === 'mias' ? `${c.label} (${state.customQuotes.length})` : c.label;
      btn.addEventListener('click', () => {
        state.quoteCat = c.id;
        state.quoteIdx = 0;
        state.customQuoteText = null;
        savePrefs();
        renderQuoteCategories();
        renderDailyQuote();
        renderCardPreview();
      });
      els.quoteCategoryPills.appendChild(btn);
    });
  }

  function renderDailyQuote() {
    const moment = getMomentBucket();
    els.momentGreetingEyebrow.textContent = moment.greeting;
    els.vitalityGreeting.textContent = `${moment.greeting} · Tu espacio vivo`;
    const list = getQuotesForCategory(state.quoteCat);
    if (state.quoteCat === 'mias' && !list.length) {
      els.dailyQuoteTag.textContent = 'Mis frases (0)';
      els.dailyQuoteText.textContent = 'Aún no has guardado frases propias. Escribe una abajo para tenerla lista y compartirla por WhatsApp.';
      els.dailyQuoteAuthor.textContent = 'Tu colección personal';
      return;
    }
    const q = getActiveQuoteObj();
    const catInfo = Data.MESSAGE_CATEGORIES.find((c) => c.id === state.quoteCat);
    els.dailyQuoteTag.textContent = state.quoteCat === 'momento' ? moment.label : (catInfo ? catInfo.label : 'Motivación');
    els.dailyQuoteText.textContent = `“${q.text}”`;
    els.dailyQuoteAuthor.textContent = `— ${q.author || 'Jamile Nova'}`;
  }

  function getSelectedPhotoSrc() {
    if (!state.photos.length) return null;
    const found = state.photos.find((p) => p.id === state.selectedPhotoId) || state.photos[0];
    return found ? (found.dataUrl || found.src) : null;
  }

  function renderCardPreview() {
    const q = getActiveQuoteObj();
    CardExport.renderCard(els.cardPreviewCanvas, {
      format: state.cardFormat,
      frameStyle: state.cardFrame,
      quoteText: q.text,
      includePhoto: state.includePhoto,
      photoSrc: getSelectedPhotoSrc()
    });
  }

  /* ---------- Galería de Fotos & Música Extra ---------- */
  async function loadMedia() {
    const manifest = window.MileMediaManifest || { photos: [], tracks: [] };
    const [dbPhotos, dbAchPhotos, dbTracks] = await Promise.all([
      Storage.getPhotos(),
      Storage.getAchPhotos(),
      Storage.getTracks()
    ]);

    state.achPhotosMap = {};
    for (const rec of dbAchPhotos) {
      if (rec && rec.id && rec.dataUrl) state.achPhotosMap[rec.id] = rec.dataUrl;
    }

    const bundlePhotos = (manifest.photos || []).map((p, i) => ({
      id: `bundle-p-${i}`,
      name: p.name || `Recuerdo ${i + 1}`,
      src: p.src,
      source: 'bundle'
    }));
    const bundleTracks = (manifest.tracks || []).map((t, i) => ({
      id: `bundle-t-${i}`,
      name: t.name || `Pista ${i + 1}`,
      url: t.src,
      source: 'bundle'
    }));

    state.photos = bundlePhotos.concat(dbPhotos || []);
    state.tracks = bundleTracks.concat(dbTracks || []);
    if (!state.selectedPhotoId && state.photos.length) {
      state.selectedPhotoId = state.photos[0].id;
    }

    renderPhotoGallery();
    renderTrackList();
    renderAchievements();
    renderCardPreview();
  }

  function renderPhotoGallery() {
    els.photoGallery.replaceChildren();
    if (!state.photos.length) {
      const empty = document.createElement('div');
      empty.className = 'empty-box';
      empty.textContent = 'Sin fotos aún. Agrega fotos desde tu teléfono para ponerlas en tus postales.';
      els.photoGallery.appendChild(empty);
      return;
    }

    state.photos.forEach((p) => {
      const tile = document.createElement('div');
      tile.className = 'photo-tile' + (p.id === state.selectedPhotoId ? ' is-selected' : '');
      tile.setAttribute('role', 'listitem');
      tile.tabIndex = 0;

      const selectPhoto = () => {
        state.selectedPhotoId = p.id;
        savePrefs();
        renderPhotoGallery();
        renderCardPreview();
      };
      tile.addEventListener('click', selectPhoto);
      tile.addEventListener('keydown', (ev) => {
        if (ev.key === 'Enter' || ev.key === ' ') {
          ev.preventDefault();
          selectPhoto();
        }
      });

      const img = document.createElement('img');
      img.src = p.dataUrl || p.src;
      img.alt = p.name || 'Recuerdo';

      const cap = document.createElement('div');
      cap.className = 'photo-tile-caption';
      cap.textContent = p.name || 'Recuerdo';

      tile.appendChild(img);
      tile.appendChild(cap);

      if (p.source !== 'bundle') {
        const rm = document.createElement('button');
        rm.type = 'button';
        rm.className = 'photo-remove-btn';
        rm.setAttribute('aria-label', `Quitar foto ${p.name || ''}`);
        rm.textContent = '×';
        rm.addEventListener('click', async (ev) => {
          ev.stopPropagation();
          await Storage.deletePhoto(p.id);
          if (state.selectedPhotoId === p.id) state.selectedPhotoId = null;
          await loadMedia();
          showToast('Foto eliminada.');
        });
        tile.appendChild(rm);
      }

      els.photoGallery.appendChild(tile);
    });
  }

  function renderSoundscapeGrid() {
    els.soundscapeGrid.replaceChildren();
    const cur = AudioEng.getState().soundscapeId;
    Data.SOUNDSCAPES.forEach((sc) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'soundscape-btn' + (sc.id === cur ? ' is-active' : '');
      btn.dataset.scId = sc.id;
      const st = document.createElement('strong');
      st.textContent = sc.name;
      const sp = document.createElement('span');
      sp.textContent = sc.desc;
      btn.appendChild(st);
      btn.appendChild(sp);
      btn.addEventListener('click', () => {
        AudioEng.startSynth(sc.id);
        renderSoundscapeGrid();
        syncAudioButtons();
      });
      els.soundscapeGrid.appendChild(btn);
    });
  }

  function syncAudioButtons() {
    const st = AudioEng.getState();
    const playing = st.isSynthPlaying || st.isTrackPlaying;
    els.btnAudioQuick.setAttribute('aria-pressed', String(playing));
    els.audioQuickLabel.textContent = playing ? 'Pausar' : 'Música';
    els.btnBreezeToggle.setAttribute('aria-pressed', String(st.isBreezeOn));
    els.btnBreezeToggle.textContent = st.isBreezeOn ? 'Brisa natural: On' : 'Brisa natural: Off';
  }

  function syncTrackRowHighlight() {
    const activeId = AudioEng.getState().activeTrackId;
    els.trackList.querySelectorAll('.track-row').forEach((row) => {
      row.classList.toggle('is-active', Boolean(activeId && row.dataset.trackId === activeId));
    });
  }

  function renderTrackList() {
    els.trackList.replaceChildren();
    if (!state.tracks.length) {
      els.trackPlayerBar.hidden = true;
      const empty = document.createElement('div');
      empty.className = 'empty-box';
      empty.textContent = 'Sin canciones subidas todavía. Pulsa "+ Agregar canción" arriba cuando quieras sumar tus pistas.';
      els.trackList.appendChild(empty);
      return;
    }

    const activeId = AudioEng.getState().activeTrackId;
    state.tracks.forEach((t) => {
      const row = document.createElement('div');
      row.className = 'track-row' + (t.id === activeId ? ' is-active' : '');
      row.dataset.trackId = t.id;
      row.setAttribute('role', 'listitem');

      const info = document.createElement('div');
      info.className = 'track-row-info';
      const st = document.createElement('strong');
      st.textContent = t.name || 'Canción';
      const sm = document.createElement('small');
      sm.textContent = t.volatile ? 'Solo en esta sesión (memoria llena)' : (t.source === 'bundle' ? 'Incluida' : 'Guardada en tu teléfono');
      info.appendChild(st);
      info.appendChild(sm);

      const playBtn = document.createElement('button');
      playBtn.type = 'button';
      playBtn.className = 'btn btn-primary btn-sm';
      playBtn.textContent = '▶';
      playBtn.setAttribute('aria-label', `Reproducir ${t.name || 'canción'}`);
      playBtn.addEventListener('click', async () => {
        els.trackPlayerBar.hidden = false;
        els.trackCurrentTitle.textContent = t.name || 'Canción';
        const res = await AudioEng.playTrack(t);
        if (!res.ok && !res.cancelled) {
          showToast(res.error || 'No se pudo reproducir la pista.');
        }
        syncAudioButtons();
        syncTrackRowHighlight();
      });

      row.appendChild(info);
      row.appendChild(playBtn);

      if (t.source !== 'bundle') {
        const rmBtn = document.createElement('button');
        rmBtn.type = 'button';
        rmBtn.className = 'btn btn-ghost btn-sm';
        rmBtn.textContent = 'Quitar';
        rmBtn.addEventListener('click', async () => {
          AudioEng.clearActiveTrack(t.id);
          await Storage.deleteTrack(t.id);
          await loadMedia();
          syncAudioButtons();
          showToast('Canción eliminada.');
        });
        row.appendChild(rmBtn);
      }
      els.trackList.appendChild(row);
    });
  }

  function formatTime(sec) {
    if (!Number.isFinite(sec) || sec < 0) return '0:00';
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${String(s).padStart(2, '0')}`;
  }

  /* ---------- Carta de Raed (Modal accesible) ---------- */
  function renderLetterModalContent() {
    els.letterBodyHost.replaceChildren();
    Data.RAED_LETTER.paragraphs.forEach((txt) => {
      const p = document.createElement('p');
      p.textContent = txt;
      els.letterBodyHost.appendChild(p);
    });
    els.letterSignature.textContent = Data.RAED_LETTER.signature;
  }

  function openLetterModal(triggerEl) {
    stopRitual(false);
    hideToast();
    state.lastFocusedBeforeModal = triggerEl || document.activeElement;
    document.body.classList.add('modal-open');
    els.letterModal.hidden = false;
    setBackgroundInert(true);
    setTimeout(() => { if (els.btnCloseLetter) els.btnCloseLetter.focus(); }, 30);
  }

  function closeLetterModal() {
    if (els.letterModal.hidden) return;
    els.letterModal.hidden = true;
    document.body.classList.remove('modal-open');
    setBackgroundInert(false);
    Speech.stop();
    if (state.lastFocusedBeforeModal && typeof state.lastFocusedBeforeModal.focus === 'function') {
      try { state.lastFocusedBeforeModal.focus(); } catch (_err) {}
    }
    state.lastFocusedBeforeModal = null;
  }

  /* ---------- Eventos ---------- */
  function bindEvents() {
    // Portada
    els.btnOpenGift.addEventListener('click', () => {
      els.openingOverlay.classList.add('is-closing');
      setBackgroundInert(false);
      AudioEng.startSynth(AudioEng.getState().soundscapeId);
      syncAudioButtons();
      Vitality.triggerCenter('¡Bienvenida a tu espacio vivo, hermanita Mile!');
    });
    els.btnOpenSilent.addEventListener('click', () => {
      els.openingOverlay.classList.add('is-closing');
      setBackgroundInert(false);
      Vitality.triggerCenter('Toca la luz cuando quieras un impulso de motivación');
    });
    els.btnReopenCover.addEventListener('click', () => {
      els.openingOverlay.classList.remove('is-closing');
      setBackgroundInert(true);
    });

    // Barra superior y audio
    els.btnAudioQuick.addEventListener('click', () => {
      const st = AudioEng.getState();
      if (st.isSynthPlaying) AudioEng.stopSynth();
      else if (st.isTrackPlaying) AudioEng.pauseTrack(true);
      else AudioEng.startSynth(st.soundscapeId);
      syncAudioButtons();
    });
    els.btnAudioDrawer.addEventListener('click', () => {
      const open = els.audioDrawer.hidden;
      els.audioDrawer.hidden = !open;
      els.btnAudioDrawer.setAttribute('aria-expanded', String(open));
      if (open) els.audioDrawer.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
    els.btnCloseAudioDrawer.addEventListener('click', () => {
      els.audioDrawer.hidden = true;
      els.btnAudioDrawer.setAttribute('aria-expanded', 'false');
    });
    els.btnBreezeToggle.addEventListener('click', () => {
      AudioEng.setBreeze(!AudioEng.getState().isBreezeOn);
      syncAudioButtons();
    });
    els.volumeSlider.addEventListener('input', (e) => AudioEng.setVolume(e.target.value));
    els.btnStopAllAudio.addEventListener('click', () => {
      AudioEng.stopAll();
      Speech.stop();
      syncAudioButtons();
    });

    els.btnTrackPlayPause.addEventListener('click', () => {
      const st = AudioEng.getState();
      if (st.isTrackPlaying) {
        AudioEng.pauseTrack(true);
      } else if (st.activeTrackId) {
        const tr = state.tracks.find((x) => x.id === st.activeTrackId);
        if (tr) AudioEng.playTrack(tr);
      }
      syncAudioButtons();
    });
    els.trackSeekSlider.addEventListener('pointerdown', () => { state.isSeekingTrack = true; });
    els.trackSeekSlider.addEventListener('pointerup', () => { state.isSeekingTrack = false; });
    els.trackSeekSlider.addEventListener('input', (e) => AudioEng.seekTrack(Number(e.target.value)));
    els.trackSeekSlider.addEventListener('change', (e) => {
      state.isSeekingTrack = false;
      AudioEng.seekTrack(Number(e.target.value));
    });

    els.trackFileInput.addEventListener('change', async (e) => {
      const file = e.target.files && e.target.files[0];
      e.target.value = '';
      if (!file) return;
      if (!Storage.isValidAudioFile(file)) {
        showToast('Usa un archivo de audio válido (MP3, M4A, WAV, OGG o AAC).');
        return;
      }
      if (file.size > MAX_AUDIO_BYTES) {
        showToast('Esa canción supera los 25 MB permitidos.');
        return;
      }
      const rec = {
        id: `track-${Date.now()}`,
        name: file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim() || 'Mi canción',
        blob: file,
        source: 'local',
        createdAt: Date.now()
      };
      const res = await Storage.putTrack(rec);
      await loadMedia();
      showToast(res.ok ? 'Canción guardada en tu espacio.' : 'Canción lista solo en esta sesión (memoria limitada).');
    });

    els.btnContrastToggle.addEventListener('click', () => {
      state.highContrast = !state.highContrast;
      applyContrast();
      savePrefs();
      showToast(state.highContrast ? 'Modo Claro de lectura activo.' : 'Modo Bio-Luminoso nocturno activo.');
    });

    if (els.btnZenMode) els.btnZenMode.addEventListener('click', () => setZenMode(!state.zenMode));
    if (els.btnExitZen) els.btnExitZen.addEventListener('click', () => setZenMode(false));
    if (els.btnZenNextSpark) els.btnZenNextSpark.addEventListener('click', () => Vitality.triggerCenter());
    if (els.btnZenShareWa) {
      els.btnZenShareWa.addEventListener('click', () => {
        openWhatsAppShare(`✨ Impulso de hoy: “${state.liveSpark}”`);
      });
    }
    if (els.btnToggleAllTips) {
      els.btnToggleAllTips.addEventListener('click', () => {
        state.showAllTips = !state.showAllTips;
        renderHealthTips();
      });
    }
    if (els.btnToggleAllRoutes) {
      els.btnToggleAllRoutes.addEventListener('click', () => {
        state.showAllRoutes = !state.showAllRoutes;
        renderMonetizeRoutes();
      });
    }
    if (els.btnToggleAllRadar) {
      els.btnToggleAllRadar.addEventListener('click', () => {
        state.showAllRadar = !state.showAllRadar;
        renderAiRadar();
      });
    }

    els.btnOpenLetter.addEventListener('click', (e) => openLetterModal(e.currentTarget));
    els.btnOpenLetterRecuerdo.addEventListener('click', (e) => openLetterModal(e.currentTarget));
    els.btnCloseLetter.addEventListener('click', closeLetterModal);
    els.btnCloseLetterBottom.addEventListener('click', closeLetterModal);
    els.letterModal.addEventListener('click', (e) => {
      if (e.target === els.letterModal) closeLetterModal();
    });
    els.btnSpeakLetter.addEventListener('click', () => {
      const text = [Data.RAED_LETTER.title].concat(Data.RAED_LETTER.paragraphs, [Data.RAED_LETTER.signature]).join(' ');
      Speech.speak(text);
    });

    // Navegación
    document.querySelectorAll('.nav-tab').forEach((btn) => {
      btn.addEventListener('click', () => switchView(btn.dataset.view));
    });

    // Lienzo de motivación
    els.btnTouchSoundToggle.addEventListener('click', () => {
      state.touchSound = !state.touchSound;
      syncTouchSoundBtn();
      savePrefs();
    });
    els.btnPulseSpark.addEventListener('click', () => {
      Vitality.triggerCenter();
    });
    els.btnShareLiveSpark.addEventListener('click', () => {
      openWhatsAppShare(`✨ Impulso de hoy: “${state.liveSpark}”`);
    });

    // Hub Salud: agua + rituales
    els.btnWaterPlus.addEventListener('click', () => adjustWater(1));
    els.btnWaterMinus.addEventListener('click', () => adjustWater(-1));
    els.btnWaterReset.addEventListener('click', () => {
      ensureHealthToday();
      const prevWater = state.health.water;
      const prevHabitAgua = Boolean(state.health.habits.agua);
      if (prevWater === 0 && !prevHabitAgua) return;
      state.pendingWaterUndo = { water: prevWater, habitAgua: prevHabitAgua };
      state.health.water = 0;
      state.health.habits.agua = false;
      persistHealth();
      renderWater();
      renderHabits();
      showToast('Agua reiniciada.', 'Deshacer', () => {
        if (!state.pendingWaterUndo) return;
        state.health.water = state.pendingWaterUndo.water || 0;
        state.health.habits.agua = Boolean(state.pendingWaterUndo.habitAgua);
        state.pendingWaterUndo = null;
        persistHealth();
        renderWater();
        renderHabits();
        showToast('Conteo restaurado.');
      }, 5000);
    });
    els.waterGoalInput.addEventListener('change', (e) => {
      ensureHealthToday();
      const v = Math.max(4, Math.min(16, Math.round(Number(e.target.value) || 8)));
      state.health.waterGoal = v;
      state.health.habits.agua = state.health.water >= v;
      persistHealth();
      renderWater();
      renderHabits();
    });

    els.btnStartStopRitual.addEventListener('click', () => {
      if (state.ritualRunning) stopRitual(false);
      else startRitual();
    });
    els.btnSpeakRitual.addEventListener('click', () => {
      const r = getActiveRitual();
      const txt = `${r.name}. ${r.steps.map((s) => `${s.label}: ${s.prompt}`).join(' ')}`;
      Speech.speak(txt);
    });

    // Hub IA & Monetización
    els.aiTopicInput.addEventListener('input', updateAiPromptPreview);
    els.btnCopyAiPrompt.addEventListener('click', async () => {
      const ok = await copyTextSafe(buildCurrentAiPrompt());
      showToast(ok ? 'Instrucción IA copiada. Pégala en Gemini o ChatGPT.' : 'Selecciona y copia la instrucción del recuadro.');
    });
    els.btnShareAiPromptWa.addEventListener('click', () => {
      openWhatsAppShare(`Mi mensaje para la IA:\n\n${buildCurrentAiPrompt()}`);
    });

    ['calcMaterials', 'calcHours', 'calcRate', 'calcMargin', 'calcWeekly'].forEach((id) => {
      els[id].addEventListener('input', computeFairPrice);
    });
    els.btnSaveCalcProject.addEventListener('click', () => {
      const c = computeFairPrice();
      const topic = (els.aiTopicInput.value || '').trim() || 'Proyecto calculado';
      addProjectItem({
        category: 'monetizar',
        status: 'en_progreso',
        title: `Precio justo: ${topic}`.slice(0, 80),
        detail: `Precio sugerido: ${formatMoney(c.suggestedPrice)} | Ganancia limpia: ${formatMoney(c.netProfit)} | Proyección mensual (${c.weekly}/sem): ${formatMoney(c.monthly)}`
      });
    });

    els.achPhotoInput.addEventListener('change', async (e) => {
      const file = e.target.files && e.target.files[0];
      e.target.value = '';
      if (!file) return;
      if (file.size > MAX_IMAGE_BYTES) {
        showToast('La imagen supera los 15 MB permitidos.');
        return;
      }
      try {
        state.pendingAchPhotoData = await Storage.resizeImageToDataUrl(file, 720);
        els.achPhotoName.textContent = `Foto lista: ${file.name.slice(0, 26)}`;
      } catch (err) {
        state.pendingAchPhotoData = null;
        els.achPhotoName.textContent = '';
        showToast(err && err.message ? err.message : 'No se pudo procesar la foto.');
      }
    });

    els.achievementForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (state.isSavingProject) return;
      const title = (els.achTitle.value || '').trim();
      if (!title) {
        showToast('Escribe primero un nombre para tu proyecto o idea.');
        els.achTitle.focus();
        return;
      }
      // Consumir instantánea de foto antes del await para evitar duplicación en doble clic (DEF-07)
      const photoSnapshot = state.pendingAchPhotoData;
      const detailVal = els.achDetail.value;
      const catVal = els.achCategory.value;
      const stVal = els.achStatus.value;
      state.pendingAchPhotoData = null;
      els.achPhotoName.textContent = '';

      const ok = await addProjectItem({
        category: catVal,
        status: stVal,
        title,
        detail: detailVal,
        photoDataUrl: photoSnapshot
      });
      if (ok) {
        els.achTitle.value = '';
        els.achDetail.value = '';
      } else if (photoSnapshot) {
        state.pendingAchPhotoData = photoSnapshot;
        els.achPhotoName.textContent = 'Foto conservada (intenta de nuevo)';
      }
    });

    // Hub Horóscopo
    els.btnShareTodayHoroscope.addEventListener('click', () => {
      const h = computeDailyHoroscope(state.todaySignId);
      const msg = `${h.sign.symbol} Horóscopo de Hoy — ${h.sign.name}\n\n${h.overview}\n• Salud: ${h.health}\n• Dinero e IA: ${h.money}\n• Afirmación: “${h.affirmation}”`;
      openWhatsAppShare(msg);
    });
    els.btnSpeakTodayHoroscope.addEventListener('click', () => {
      const h = computeDailyHoroscope(state.todaySignId);
      Speech.speak(`Horóscopo de hoy para ${h.sign.name}. ${h.overview} En salud: ${h.health} En dinero e ideas: ${h.money} Afirmación: ${h.affirmation}`);
    });
    els.btnUseTodayOnCard.addEventListener('click', () => {
      const h = computeDailyHoroscope(state.todaySignId);
      state.customQuoteText = h.affirmation;
      switchView('motivacion');
      renderDailyQuote();
      renderCardPreview();
      showToast('Afirmación astral aplicada a tu Postal HD.');
    });

    els.birthForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const check = validateBirthInput(els.birthDay.value, els.birthMonth.value, els.birthYear.value);
      if (!check.ok) {
        showToast(check.error);
        return;
      }
      state.birth = { day: check.day, month: check.month, year: check.year };
      Storage.safeJsonSet(LS_BIRTH, state.birth);
      const fc = computeForecast2027(check.day, check.month, check.year);
      state.todaySignId = fc.zodiac.id;
      savePrefs();
      renderZodiacPicker();
      renderTodayHoroscope();
      renderForecast(fc);
      Vitality.triggerCenter(`${fc.zodiac.name} · Año Personal ${fc.yearNum} en 2027`);
      showToast(`Tu horizonte 2027 está listo (${fc.zodiac.name} · Año Personal ${fc.yearNum}).`);
    });

    els.btnShare2027Wa.addEventListener('click', () => {
      if (!state.forecast) return;
      const fc = state.forecast;
      const msg = `✨ Mi Horizonte 2027 — ${fc.zodiac.name} · Año Personal ${fc.yearNum} (${fc.info.title})\n\n“${fc.info.motto}”\n• Salud: ${fc.info.pillars.salud}\n• IA y Monetización: ${fc.info.pillars.ia}`;
      openWhatsAppShare(msg);
    });
    els.btnUse2027OnCard.addEventListener('click', () => {
      if (!state.forecast) return;
      state.customQuoteText = state.forecast.info.motto;
      switchView('motivacion');
      renderDailyQuote();
      renderCardPreview();
      showToast('Lema 2027 aplicado a tu Postal HD.');
    });

    // Hub Motivación & Postal
    els.btnNewQuote.addEventListener('click', () => {
      state.customQuoteText = null;
      state.quoteIdx += 1;
      renderDailyQuote();
      renderCardPreview();
    });
    els.btnShareQuoteWa.addEventListener('click', () => {
      const q = getActiveQuoteObj();
      if (!q.text) {
        showToast('Guarda primero una frase propia para compartirla.');
        return;
      }
      openWhatsAppShare(`✨ “${q.text}” — ${q.author || 'Jamile Nova'}`);
    });
    els.btnCopyQuote.addEventListener('click', async () => {
      const q = getActiveQuoteObj();
      if (!q.text) {
        showToast('No hay frase seleccionada para copiar.');
        return;
      }
      const ok = await copyTextSafe(`“${q.text}” — ${q.author || ''}`.trim());
      showToast(ok ? 'Frase copiada para pegar donde quieras.' : 'No se pudo copiar automáticamente.');
    });
    els.btnSpeakQuote.addEventListener('click', () => {
      const q = getActiveQuoteObj();
      if (q.text) Speech.speak(q.text);
    });
    els.btnUseQuoteOnCard.addEventListener('click', () => {
      const q = getActiveQuoteObj();
      if (!q.text) {
        showToast('Escribe una frase primero.');
        return;
      }
      state.customQuoteText = q.text;
      renderCardPreview();
      showToast('Frase aplicada a la postal.');
    });

    els.customQuoteForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const txt = (els.customQuoteInput.value || '').trim();
      if (!txt) {
        showToast('Escribe una frase antes de guardar.');
        return;
      }
      const prev = state.customQuotes.slice();
      state.customQuotes.unshift({ id: `cq-${Date.now()}`, text: txt, author: 'Mi frase guardada' });
      if (!persistCustomQuotes().ok) {
        state.customQuotes = prev;
        showToast('Espacio lleno: no se pudo guardar la frase.');
        return;
      }
      els.customQuoteInput.value = '';
      state.quoteCat = 'mias';
      state.quoteIdx = 0;
      state.customQuoteText = null;
      savePrefs();
      renderQuoteCategories();
      renderDailyQuote();
      renderCardPreview();
      showToast('Frase guardada en Mis frases.');
    });

    els.cardFormatPills.querySelectorAll('[data-format]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.cardFormat = btn.dataset.format;
        els.cardFormatPills.querySelectorAll('[data-format]').forEach((b) => b.classList.toggle('is-active', b === btn));
        renderCardPreview();
      });
    });
    els.cardFramePills.querySelectorAll('[data-frame]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.cardFrame = btn.dataset.frame;
        els.cardFramePills.querySelectorAll('[data-frame]').forEach((b) => b.classList.toggle('is-active', b === btn));
        renderCardPreview();
      });
    });
    els.chkIncludePhoto.addEventListener('change', (e) => {
      state.includePhoto = Boolean(e.target.checked);
      renderCardPreview();
    });
    els.btnDownloadCard.addEventListener('click', () => {
      CardExport.downloadCanvas(els.cardPreviewCanvas, `Postal_Jamile_${state.cardFormat}.png`);
      showToast('Postal PNG descargada.');
    });
    els.btnShareCard.addEventListener('click', async () => {
      const res = await CardExport.shareOrDownload(els.cardPreviewCanvas, `Postal_Jamile_${state.cardFormat}.png`);
      if (res.ok && res.mode === 'download') showToast('Postal PNG descargada lista para WhatsApp.');
    });

    els.photoFileInput.addEventListener('change', async (e) => {
      const file = e.target.files && e.target.files[0];
      e.target.value = '';
      if (!file) return;
      if (file.size > MAX_IMAGE_BYTES) {
        showToast('La foto supera los 15 MB permitidos.');
        return;
      }
      try {
        const dataUrl = await Storage.resizeImageToDataUrl(file, 720);
        const rec = {
          id: `photo-${Date.now()}`,
          name: file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim() || 'Recuerdo',
          dataUrl,
          source: 'local',
          createdAt: Date.now()
        };
        const res = await Storage.putPhoto(rec);
        state.selectedPhotoId = rec.id;
        savePrefs();
        await loadMedia();
        showToast(res.ok ? 'Foto agregada al álbum.' : 'Foto lista solo en esta sesión (memoria limitada).');
      } catch (err) {
        showToast(err && err.message ? err.message : 'No se pudo cargar la foto.');
      }
    });

    // Instalación PWA
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      state.deferredInstallPrompt = e;
      els.btnInstallApp.hidden = false;
    });
    const doInstall = async () => {
      if (state.deferredInstallPrompt) {
        state.deferredInstallPrompt.prompt();
        try { await state.deferredInstallPrompt.userChoice; } catch (_err) {}
        state.deferredInstallPrompt = null;
        els.btnInstallApp.hidden = true;
      } else {
        showToast('En Android toca ⋮ → "Instalar app". En iPhone toca Compartir → "Añadir a inicio".', null, null, 5200);
      }
    };
    els.btnInstallApp.addEventListener('click', doInstall);
    els.btnInstallCard.addEventListener('click', doInstall);

    // Teclado global + bfcache
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (state.zenMode) { setZenMode(false); return; }
        closeLetterModal();
        if (!els.openingOverlay.classList.contains('is-closing')) {
          els.openingOverlay.classList.add('is-closing');
          setBackgroundInert(false);
        }
      }
    });
    window.addEventListener('pagehide', () => {
      stopRitual(false);
      flushPendingDeletePhoto();
      AudioEng.pauseForBfcache();
    });
    window.addEventListener('pageshow', (e) => {
      if (e && e.persisted) {
        AudioEng.resumeAfterBfcache();
        syncAudioButtons();
        renderSoundscapeGrid();
      }
    });
  }

  let swUserReloading = false;

  function showSwUpdateToast(worker) {
    if (!worker) return;
    showToast('Nueva versión lista', 'Actualizar', () => {
      if (swUserReloading) return;
      swUserReloading = true;
      let reloaded = false;
      const go = () => { if (!reloaded) { reloaded = true; window.location.reload(); } };
      navigator.serviceWorker.addEventListener('controllerchange', go, { once: true });
      worker.postMessage({ type: 'SKIP_WAITING' });
      setTimeout(go, 1400);
    }, 7000);
  }

  function registerServiceWorker() {
    if (!('serviceWorker' in navigator)) return;
    if (window.location.protocol !== 'http:' && window.location.protocol !== 'https:') return;
    const hadController = Boolean(navigator.serviceWorker.controller);
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (hadController && !swUserReloading) {
        showToast('App actualizada a la versión más reciente.', 'Recargar', () => {
          swUserReloading = true;
          window.location.reload();
        }, 8000);
      }
    });
    navigator.serviceWorker.register('./sw.js', { scope: './', updateViaCache: 'none' }).then((reg) => {
      if (reg.waiting && navigator.serviceWorker.controller) {
        showSwUpdateToast(reg.waiting);
      }
      reg.addEventListener('updatefound', () => {
        const w = reg.installing;
        if (!w) return;
        w.addEventListener('statechange', () => {
          if (w.state === 'installed' && navigator.serviceWorker.controller) {
            showSwUpdateToast(w);
          }
        });
      });
    }).catch(() => {});
  }

  function init() {
    cacheElements();
    loadGoogleFontsAsync();
    loadPrefs();
    loadHealth();
    loadAchievements();
    loadCustomQuotes();
    renderLetterModalContent();

    Vitality.init({
      bgCanvas: els.auraBgCanvas,
      stageCanvas: els.vitalityCanvas,
      onPhrase: (phrase) => {
        state.liveSpark = phrase;
        if (els.liveMotivationText) els.liveMotivationText.textContent = phrase;
        if (els.zenQuoteText) els.zenQuoteText.textContent = phrase;
      }
    });
    Vitality.setMode(state.canvasMode);
    syncTouchSoundBtn();
    renderCanvasModePills();

    AudioEng.setCallbacks({
      onTrackProgress: (prog) => {
        els.trackTimeLabel.textContent = `${formatTime(prog.currentTime)} / ${formatTime(prog.duration)}`;
        if (!state.isSeekingTrack && prog.duration > 0) {
          els.trackSeekSlider.value = String((prog.currentTime / prog.duration) * 100);
        }
      },
      onTrackStateChange: (info) => {
        els.btnTrackPlayPause.textContent = info.playing ? 'Pausar' : 'Reproducir';
        if (info.name) els.trackCurrentTitle.textContent = info.name;
        syncAudioButtons();
        syncTrackRowHighlight();
      }
    });

    loadSavedBirth();
    renderWater();
    renderHabits();
    renderRitualSelector();
    renderRitualIdle();
    renderHealthTipFilters();
    renderHealthTips();
    renderAiGoalPills();
    updateAiPromptPreview();
    computeFairPrice();
    renderMonetizeFilters();
    renderMonetizeRoutes();
    renderAiRadar();
    renderAchStats();
    renderAchFilterPills();
    renderAchievements();
    renderZodiacPicker();
    renderTodayHoroscope();
    renderQuoteCategories();
    renderDailyQuote();
    renderSoundscapeGrid();
    syncAudioButtons();

    setBackgroundInert(true);
    bindEvents();
    loadMedia();
    registerServiceWorker();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
