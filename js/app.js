/* Orquestador Principal v2.0 — JAMILE · Atelier de Origami 3D, Porcelana y Costura */
(function () {
  const LS_PREFS = 'mile_prefs_v2';
  const LS_ACH = 'mile_achievements_v2';
  const LS_ACH_INIT = 'mile_achievements_seeded_v2';
  const LS_BIRTH = 'mile_birthdate_v2';
  const LS_CUSTOM_Q = 'mile_custom_quotes_v2';
  const MAX_AUDIO_BYTES = 25 * 1024 * 1024;
  const MAX_IMAGE_BYTES = 15 * 1024 * 1024;

  const Data = window.MileData;
  const Storage = window.MileStorage;
  const AudioEng = window.MileAudio;
  const Speech = window.MileSpeech;
  const Origami3D = window.MileOrigami3D;
  const CardExport = window.MileCardExport;

  const state = {
    view: 'origami',
    fold: 1,
    visitedFolds: [1],
    figureId: 'grulla',
    quoteCat: 'momento',
    quoteIdx: 0,
    customQuoteText: null,
    achFilter: 'todas',
    pendingAchPhotoData: null,
    cardFormat: '9x16',
    cardFrame: 'oro',
    includePhoto: true,
    selectedPhotoId: null,
    highContrast: false,
    birth: null,
    forecast: null,
    achievements: [],
    achPhotosMap: {},
    customQuotes: [],
    photos: [],
    tracks: [],
    isSeekingTrack: false,
    deferredInstallPrompt: null,
    lastFocusedBeforeModal: null,
    toastTimer: null,
    lastDeletedAch: null
  };

  const els = {};

  function $(id) { return document.getElementById(id); }

  function cacheElements() {
    [
      'porcelainCanvas', 'origami3dCanvas', 'openingOverlay', 'btnOpenGift',
      'btnOpenSilent', 'btnReopenCover', 'btnAudioQuick', 'audioQuickLabel',
      'btnAudioDrawer', 'btnContrastToggle', 'btnOpenLetter', 'btnInstallApp',
      'audioDrawer', 'btnCloseAudioDrawer', 'soundscapeGrid', 'btnBreezeToggle',
      'volumeSlider', 'btnStopAllAudio', 'trackFileInput', 'trackPlayerBar',
      'btnTrackPlayPause', 'trackCurrentTitle', 'trackTimeLabel', 'trackSeekSlider',
      'trackList', 'activeFigureBadge', 'stageFoldBadge', 'btnSpinToggle',
      'btnAnimateFolds', 'btnReset3d', 'figureGrid', 'foldStepLabel', 'foldDots',
      'foldTitle', 'foldSubtitle', 'foldBody', 'foldTypeBadge', 'foldGuideText',
      'foldProgressBar', 'foldDetail', 'btnPrevFold', 'btnNextFold', 'btnSpeakFold',
      'btnRestartFolds', 'btnOpenLetterCard', 'birthForm', 'birthDay', 'birthMonth',
      'birthYear', 'btnReveal2027', 'forecastResult', 'fZodiacBadge', 'fYearNumBadge',
      'fColorBadge', 'fTitle', 'fMotto', 'fZodiacNote', 'fPillarsGrid', 'fSeasonsGrid',
      'btnApply2027Figure', 'btnShare2027Wa', 'btnUse2027OnCard', 'statDoneCount',
      'statProgCount', 'statTotalCount', 'convCm', 'convIn', 'measureForm',
      'mClient', 'mFabric', 'mBusto', 'mCintura', 'mCadera', 'mLargo',
      'achievementForm', 'achCategory', 'achStatus', 'achTitle', 'achDetail',
      'achPhotoInput', 'achPhotoName', 'achFilterPills', 'achievementsList',
      'momentGreetingEyebrow', 'dailyQuoteTag', 'quoteCategoryPills', 'dailyQuoteText',
      'dailyQuoteAuthor', 'btnNewQuote', 'btnShareQuoteWa', 'btnCopyQuote',
      'btnSpeakQuote', 'btnUseQuoteOnCard', 'customQuoteForm', 'customQuoteInput',
      'cardFormatPills', 'cardFramePills', 'chkIncludePhoto', 'cardPreviewCanvas',
      'btnDownloadCard', 'btnShareCard', 'photoFileInput', 'photoGallery',
      'btnOpenLetterRecuerdo', 'btnInstallCard', 'letterModal', 'btnCloseLetter',
      'btnCloseLetterBottom', 'btnSpeakLetter', 'letterBodyHost', 'letterSignature',
      'toast', 'toastText', 'toastAction'
    ].forEach((id) => { els[id] = $(id); });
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

  function loadGoogleFontsAsync() {
    if (document.getElementById('mile-gfonts')) return;
    const link = document.createElement('link');
    link.id = 'mile-gfonts';
    link.rel = 'stylesheet';
    link.href = 'https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500;1,600&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap';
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
      figureId: state.figureId,
      highContrast: state.highContrast,
      quoteCat: state.quoteCat,
      selectedPhotoId: state.selectedPhotoId
    });
  }

  function loadPrefs() {
    const p = Storage.safeJsonGet(LS_PREFS, {});
    if (p && typeof p === 'object') {
      if (Data.FIGURES.some((f) => f.id === p.figureId)) state.figureId = p.figureId;
      if (typeof p.highContrast === 'boolean') state.highContrast = p.highContrast;
      if (Data.MESSAGE_CATEGORIES.some((c) => c.id === p.quoteCat)) state.quoteCat = p.quoteCat;
      if (typeof p.selectedPhotoId === 'string') state.selectedPhotoId = p.selectedPhotoId;
    }
    applyContrast();
  }

  function loadAchievements() {
    const seeded = Storage.safeJsonGet(LS_ACH_INIT, false);
    const saved = Storage.safeArrayGet(LS_ACH, null);
    state.achievements = Array.isArray(saved)
      ? saved.filter((a) => a && typeof a.id === 'string' && typeof a.title === 'string')
      : [];
    if (!seeded && state.achievements.length === 0) {
      state.achievements = [Object.assign({}, Data.SAMPLE_ACHIEVEMENT)];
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
  }

  function switchView(viewId) {
    if (viewId !== 'origami') Origami3D.stopAnimateFolding();
    state.view = viewId;
    document.querySelectorAll('.nav-tab').forEach((btn) => {
      const active = btn.dataset.view === viewId;
      btn.classList.toggle('is-active', active);
      if (active) btn.setAttribute('aria-current', 'page');
      else btn.removeAttribute('aria-current');
    });
    ['origami', '2027', 'atelier', 'mensajes'].forEach((id) => {
      const sec = $(`view-${id}`);
      if (!sec) return;
      const active = id === viewId;
      sec.hidden = !active;
      sec.classList.toggle('is-active', active);
    });
    if (viewId === 'origami') {
      window.dispatchEvent(new Event('resize'));
    } else if (viewId === 'mensajes') {
      renderCardPreview();
    }
  }

  function syncSpinButton(on) {
    if (!els.btnSpinToggle) return;
    els.btnSpinToggle.setAttribute('aria-pressed', String(Boolean(on)));
    els.btnSpinToggle.textContent = on ? 'Girar 3D: On' : 'Girar 3D: Off';
  }

  function syncAnimButton(running) {
    if (!els.btnAnimateFolds) return;
    els.btnAnimateFolds.setAttribute('aria-pressed', String(Boolean(running)));
    els.btnAnimateFolds.textContent = running ? 'Detener animación' : 'Animar plegado 1→5';
  }

  /* ---------- SALA 1: Origami 3D ---------- */
  function renderFigureGrid() {
    els.figureGrid.replaceChildren();
    Data.FIGURES.forEach((fig) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'figure-chip' + (fig.id === state.figureId ? ' is-active' : '');
      btn.dataset.figure = fig.id;
      btn.setAttribute('aria-pressed', String(fig.id === state.figureId));
      const strong = document.createElement('strong');
      strong.textContent = fig.shortName;
      const span = document.createElement('span');
      span.textContent = fig.symbol;
      btn.appendChild(strong);
      btn.appendChild(span);
      btn.addEventListener('click', () => {
        Origami3D.stopAnimateFolding();
        state.figureId = fig.id;
        savePrefs();
        Origami3D.setFigure(fig.id);
        renderFigureGrid();
        renderFold();
        renderCardPreview();
        AudioEng.playTouchChime(Math.random());
      });
      els.figureGrid.appendChild(btn);
    });
  }

  function renderFold() {
    const foldObj = Data.FOLDS.find((f) => f.id === state.fold) || Data.FOLDS[0];
    const fig = Data.FIGURES.find((f) => f.id === state.figureId) || Data.FIGURES[0];
    const fGuide = (foldObj.foldingSteps && foldObj.foldingSteps[fig.id]) || { type: 'Valle', pct: state.fold * 20, guide: '' };

    els.foldStepLabel.textContent = foldObj.stepLabel;
    els.stageFoldBadge.textContent = `${foldObj.stepLabel} · ${fGuide.pct}%`;
    els.activeFigureBadge.textContent = fig.name;
    els.foldTitle.textContent = foldObj.title;
    els.foldSubtitle.textContent = foldObj.subtitle;
    els.foldBody.textContent = foldObj.body;
    els.foldTypeBadge.textContent = `Pliegue ${fGuide.type}`;
    els.foldGuideText.textContent = fGuide.guide;
    els.foldProgressBar.style.width = `${fGuide.pct}%`;
    els.foldDetail.textContent = foldObj.detail;

    els.btnPrevFold.disabled = state.fold <= 1;
    els.btnNextFold.textContent = state.fold >= Data.FOLDS.length ? 'Leer carta de Raed' : 'Siguiente pliegue';

    els.foldDots.replaceChildren();
    Data.FOLDS.forEach((f) => {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'fold-dot';
      if (f.id === state.fold) dot.classList.add('is-active');
      else if (state.visitedFolds.includes(f.id)) dot.classList.add('is-visited');
      dot.setAttribute('aria-label', `Ir a ${f.stepLabel}: ${f.title}`);
      dot.addEventListener('click', () => goToFold(f.id));
      els.foldDots.appendChild(dot);
    });

    Origami3D.setFigure(state.figureId);
    Origami3D.setFold(state.fold);
  }

  function goToFold(step) {
    Origami3D.stopAnimateFolding();
    const next = Math.max(1, Math.min(Data.FOLDS.length, step));
    state.fold = next;
    if (!state.visitedFolds.includes(next)) state.visitedFolds.push(next);
    renderFold();
    AudioEng.playTouchChime((next - 1) / Data.FOLDS.length);
  }

  /* ---------- SALA 2: Horizonte 2027 ---------- */
  function validateBirthInput(rawDay, rawMonth, rawYear) {
    if (rawDay === '' || rawDay === null || rawDay === undefined) return { ok: false, error: 'Ingresa tu día de nacimiento.' };
    if (rawMonth === '' || rawMonth === null || rawMonth === undefined) return { ok: false, error: 'Elige tu mes de nacimiento.' };
    const day = Number(rawDay);
    const month = Number(rawMonth);
    if (!Number.isInteger(day) || day < 1 || day > 31) {
      return { ok: false, error: 'El día debe ser un número entero entre 1 y 31.' };
    }
    if (!Number.isInteger(month) || month < 1 || month > 12) {
      return { ok: false, error: 'El mes debe ser un número entero entre 1 y 12.' };
    }
    let year = null;
    if (rawYear !== '' && rawYear !== null && rawYear !== undefined) {
      year = Number(rawYear);
      if (!Number.isInteger(year) || year < 1920 || year > 2026) {
        return { ok: false, error: 'El año (si lo escribes) debe estar entre 1920 y 2026.' };
      }
    }
    const maxDay = new Date(year !== null ? year : 2024, month, 0).getDate();
    if (day > maxDay) {
      return { ok: false, error: 'Ese mes no tiene tantos días; revisa la fecha.' };
    }
    return { ok: true, day, month, year };
  }

  function reduceTo1to9(num) {
    const absNum = Math.abs(Number(num));
    if (!Number.isFinite(absNum)) return 9;
    let n = Math.trunc(absNum);
    while (n > 9) {
      n = String(n).split('').reduce((acc, ch) => acc + Number(ch), 0);
    }
    return n || 9;
  }

  function getZodiac(day, month) {
    const zList = Data.PREDICTION_2027.zodiac;
    for (const z of zList) {
      const [sm, sd] = z.start;
      const [em, ed] = z.end;
      if (sm <= em) {
        if ((month === sm && day >= sd) || (month === em && day <= ed)) return z;
      } else if ((month === sm && day >= sd) || (month === em && day <= ed)) {
        return z;
      }
    }
    return zList[0];
  }

  function compute2027Forecast(day, month, year) {
    const zodiac = getZodiac(day, month);
    const personalNum = reduceTo1to9(day + month + 2 + 0 + 2 + 7);
    const profile = Data.PREDICTION_2027.years[personalNum] || Data.PREDICTION_2027.years[1];
    return { day, month, year: year || null, zodiac, personalNum, profile };
  }

  function renderForecast(fc) {
    if (!fc) return;
    state.forecast = fc;
    els.forecastResult.hidden = false;
    els.fZodiacBadge.textContent = `${fc.zodiac.name} · ${fc.zodiac.element}`;
    els.fYearNumBadge.textContent = `Año Personal ${fc.personalNum}`;
    els.fColorBadge.textContent = `Color 2027: ${fc.profile.color}`;
    els.fTitle.textContent = fc.profile.title;
    els.fMotto.textContent = `“${fc.profile.motto}”`;
    els.fZodiacNote.textContent = `${fc.zodiac.name}: ${fc.zodiac.note}`;

    els.fPillarsGrid.replaceChildren();
    [
      ['Tus Manos y Oficio', fc.profile.pillars.oficio],
      ['Fuerza y Bienestar', fc.profile.pillars.fuerza],
      ['Hogar y Cariño', fc.profile.pillars.hogar],
      ['Puerta Nueva 2027', fc.profile.pillars.puerta]
    ].forEach(([k, v]) => {
      const card = document.createElement('div');
      card.className = 'pillar-card';
      const st = document.createElement('strong');
      st.textContent = k;
      const p = document.createElement('p');
      p.textContent = v;
      card.appendChild(st);
      card.appendChild(p);
      els.fPillarsGrid.appendChild(card);
    });

    els.fSeasonsGrid.replaceChildren();
    fc.profile.seasons.forEach((s) => {
      const ch = document.createElement('div');
      ch.className = 'season-chip';
      ch.textContent = s;
      els.fSeasonsGrid.appendChild(ch);
    });
  }

  /* ---------- SALA 3: Atelier (Conversor + Medidas + Vitrina) ---------- */
  function renderAchFilters() {
    els.achFilterPills.replaceChildren();
    Data.ATELIER_CATEGORIES.forEach((c) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'pill-btn' + (c.id === state.achFilter ? ' is-active' : '');
      btn.textContent = c.label;
      btn.addEventListener('click', () => {
        state.achFilter = c.id;
        renderAchFilters();
        renderAchievements();
      });
      els.achFilterPills.appendChild(btn);
    });
  }

  function renderAchievements() {
    const doneCount = state.achievements.filter((a) => a.status === 'terminado').length;
    const progCount = state.achievements.length - doneCount;
    els.statDoneCount.textContent = String(doneCount);
    els.statProgCount.textContent = String(progCount);
    els.statTotalCount.textContent = String(state.achievements.length);

    const list = state.achFilter === 'todas'
      ? state.achievements
      : state.achievements.filter((a) => a.category === state.achFilter);

    els.achievementsList.replaceChildren();
    if (!list.length) {
      const empty = document.createElement('p');
      empty.className = 'empty-state';
      empty.textContent = 'Aún no hay creaciones en esta categoría. Agrega arriba tu próximo logro o prenda.';
      els.achievementsList.appendChild(empty);
      return;
    }

    const catLabels = { costura: 'Alta Costura', cocina: 'Cocina y Sazón', origami: 'Origami / Porcelana', meta: 'Meta 2027' };
    list.forEach((a) => {
      const card = document.createElement('article');
      card.className = 'ach-card' + (a.status === 'terminado' ? ' is-done' : '');
      card.setAttribute('role', 'listitem');

      const photoUrl = (a.photoId && state.achPhotosMap[a.photoId]) || a.photoDataUrl || null;
      if (photoUrl) {
        const img = document.createElement('img');
        img.className = 'ach-card-img';
        img.src = photoUrl;
        img.alt = a.title;
        card.appendChild(img);
      }

      const head = document.createElement('div');
      head.className = 'ach-head';
      const tag = document.createElement('span');
      tag.className = `ach-tag cat-${a.category || 'costura'}`;
      tag.textContent = catLabels[a.category] || 'Creación';
      const st = document.createElement('span');
      st.className = 'ach-status-pill' + (a.status === 'terminado' ? ' is-done' : '');
      st.textContent = a.status === 'terminado' ? 'Terminado' : 'En progreso';
      head.appendChild(tag);
      head.appendChild(st);
      card.appendChild(head);

      const title = document.createElement('h3');
      title.className = 'ach-title';
      title.textContent = a.title;
      card.appendChild(title);

      if (a.detail) {
        const p = document.createElement('p');
        p.className = 'ach-detail';
        p.textContent = a.detail;
        card.appendChild(p);
      }
      if (a.measures) {
        const m = document.createElement('p');
        m.className = 'ach-measures';
        m.textContent = a.measures;
        card.appendChild(m);
      }

      const acts = document.createElement('div');
      acts.className = 'ach-actions';

      const toggleBtn = document.createElement('button');
      toggleBtn.type = 'button';
      toggleBtn.className = 'btn btn-outline btn-sm';
      toggleBtn.textContent = a.status === 'terminado' ? 'Reabrir' : 'Terminado';
      toggleBtn.addEventListener('click', () => {
        const prev = a.status;
        a.status = prev === 'terminado' ? 'en_progreso' : 'terminado';
        const res = persistAchievements();
        if (!res.ok) {
          a.status = prev;
          renderAchievements();
          showToast(`No se pudo actualizar en disco (${res.error}).`);
          return;
        }
        renderAchievements();
        showToast(a.status === 'terminado' ? 'Logro marcado como terminado.' : 'Logro en progreso.');
      });

      const waBtn = document.createElement('button');
      waBtn.type = 'button';
      waBtn.className = 'btn btn-ghost btn-sm';
      waBtn.textContent = 'WhatsApp';
      waBtn.addEventListener('click', () => {
        const txt = `Mira lo que voy creando (${catLabels[a.category] || 'Atelier'}): ${a.title}${a.detail ? ' — ' + a.detail : ''}${a.measures ? ' [' + a.measures + ']' : ''}`;
        openWhatsAppShare(txt);
      });

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'btn btn-ghost btn-sm';
      delBtn.textContent = 'Eliminar';
      delBtn.addEventListener('click', () => {
        const idx = state.achievements.findIndex((x) => x.id === a.id);
        if (idx === -1) return;
        const removed = state.achievements.splice(idx, 1)[0];
        const delRes = persistAchievements();
        if (!delRes.ok) {
          state.achievements.splice(idx, 0, removed);
          showToast(`No se pudo eliminar en disco (${delRes.error}).`);
          return;
        }
        state.lastDeletedAch = { item: removed, index: idx };
        renderAchievements();
        showToast('Creación eliminada.', 'Deshacer', () => {
          if (!state.lastDeletedAch) return;
          const { item, index } = state.lastDeletedAch;
          state.achievements.splice(Math.min(index, state.achievements.length), 0, item);
          const uRes = persistAchievements();
          state.lastDeletedAch = null;
          renderAchievements();
          showToast(uRes.ok ? 'Creación restaurada.' : `Restaurada solo en pantalla (${uRes.error}).`);
        }, 5500);
      });

      acts.appendChild(toggleBtn);
      acts.appendChild(waBtn);
      acts.appendChild(delBtn);
      card.appendChild(acts);
      els.achievementsList.appendChild(card);
    });
  }

  /* ---------- SALA 4: Mensajes + WhatsApp + Postal ---------- */
  function getTimeSlot() {
    const h = new Date().getHours();
    if (h >= 5 && h < 12) return { cat: 'manana', label: 'Buenos días' };
    if (h >= 12 && h < 19) return { cat: 'tarde', label: 'Buenas tardes' };
    return { cat: 'noche', label: 'Buenas noches' };
  }

  function getActiveMessagePool() {
    if (state.quoteCat === 'momento') {
      const slot = getTimeSlot();
      return Data.MESSAGES.filter((m) => m.cat === slot.cat);
    }
    if (state.quoteCat === 'mias') {
      return state.customQuotes;
    }
    return Data.MESSAGES.filter((m) => m.cat === state.quoteCat);
  }

  function currentQuoteObj() {
    if (state.customQuoteText) return { text: state.customQuoteText, author: 'Horizonte 2027', cat: 'momento' };
    const pool = getActiveMessagePool();
    if (!pool.length) return state.quoteCat === 'mias' ? null : Data.MESSAGES[0];
    return pool[state.quoteIdx % pool.length];
  }

  function renderQuotePills() {
    els.quoteCategoryPills.replaceChildren();
    Data.MESSAGE_CATEGORIES.forEach((c) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'pill-btn' + (c.id === state.quoteCat ? ' is-active' : '');
      btn.textContent = c.id === 'mias' ? `Mis frases (${state.customQuotes.length})` : c.label;
      btn.addEventListener('click', () => {
        state.quoteCat = c.id;
        state.quoteIdx = 0;
        state.customQuoteText = null;
        savePrefs();
        renderQuotePills();
        renderQuote();
        if (state.view === 'mensajes') renderCardPreview();
      });
      els.quoteCategoryPills.appendChild(btn);
    });
  }

  function renderQuote() {
    const slot = getTimeSlot();
    els.momentGreetingEyebrow.textContent = `${slot.label} · Para compartir`;
    const q = currentQuoteObj();
    const catMeta = Data.MESSAGE_CATEGORIES.find((c) => c.id === state.quoteCat);
    els.dailyQuoteTag.textContent = state.quoteCat === 'momento' ? slot.label : (catMeta ? catMeta.label : 'Frase');
    const quoteBtns = [els.btnNewQuote, els.btnShareQuoteWa, els.btnCopyQuote, els.btnSpeakQuote, els.btnUseQuoteOnCard];
    if (!q) {
      els.dailyQuoteText.textContent = 'Aún no tienes frases guardadas. Escribe la primera abajo.';
      els.dailyQuoteAuthor.textContent = '— Mis frases';
      quoteBtns.forEach((b) => { if (b) b.disabled = true; });
      return;
    }
    quoteBtns.forEach((b) => { if (b) b.disabled = false; });
    els.dailyQuoteText.textContent = `“${q.text}”`;
    els.dailyQuoteAuthor.textContent = `— ${q.author || 'Con cariño'}`;
  }

  /* ---------- Carta modal ---------- */
  function renderLetterContent() {
    els.letterBodyHost.replaceChildren();
    Data.RAED_LETTER.paragraphs.forEach((para) => {
      const p = document.createElement('p');
      p.textContent = para;
      els.letterBodyHost.appendChild(p);
    });
    els.letterSignature.textContent = Data.RAED_LETTER.signature;
  }

  function trapFocus(container, event) {
    if (event.key !== 'Tab') return;
    const focusables = Array.from(
      container.querySelectorAll('button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')
    ).filter((el) => el.offsetParent !== null);
    if (!focusables.length) return;
    const first = focusables[0], last = focusables[focusables.length - 1];
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  }

  function openLetterModal() {
    Origami3D.stopAnimateFolding();
    state.lastFocusedBeforeModal = document.activeElement;
    renderLetterContent();
    els.letterModal.hidden = false;
    setBackgroundInert(true);
    setTimeout(() => els.btnCloseLetter.focus(), 20);
  }

  function closeLetterModal() {
    els.letterModal.hidden = true;
    setBackgroundInert(false);
    Speech.stop();
    if (state.lastFocusedBeforeModal && typeof state.lastFocusedBeforeModal.focus === 'function') {
      state.lastFocusedBeforeModal.focus();
    }
  }

  /* ---------- Audio y medios ---------- */
  function renderSoundscapes() {
    const aState = AudioEng.getState();
    els.soundscapeGrid.replaceChildren();
    Data.SOUNDSCAPES.forEach((sc) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'soundscape-card' + (aState.isSynthPlaying && aState.soundscapeId === sc.id ? ' is-active' : '');
      const st = document.createElement('strong');
      st.textContent = sc.name;
      const sp = document.createElement('span');
      sp.textContent = sc.desc;
      btn.appendChild(st);
      btn.appendChild(sp);
      btn.addEventListener('click', () => {
        AudioEng.startSynth(sc.id);
        updateAudioUI();
        renderSoundscapes();
        syncActiveTrackRowHighlight(null, false);
      });
      els.soundscapeGrid.appendChild(btn);
    });
  }

  function updateAudioUI() {
    const aState = AudioEng.getState();
    const active = aState.isSynthPlaying || aState.isTrackPlaying || aState.isBreezeOn;
    els.btnAudioQuick.setAttribute('aria-pressed', String(active));
    els.audioQuickLabel.textContent = active ? 'Sonando' : 'Música';
    els.btnBreezeToggle.setAttribute('aria-pressed', String(aState.isBreezeOn));
    els.btnBreezeToggle.textContent = aState.isBreezeOn ? 'Brisa de otoño: On' : 'Brisa de otoño: Off';
  }

  function formatTime(sec) {
    const s = Math.max(0, Math.floor(sec || 0));
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  }

  function syncActiveTrackRowHighlight(activeId, isPlaying) {
    els.trackList.querySelectorAll('.track-row').forEach((row) => {
      row.classList.toggle('is-active', Boolean(isPlaying && row.dataset.trackId === activeId));
    });
  }

  function renderTrackList() {
    els.trackList.replaceChildren();
    if (!state.tracks.length) {
      const empty = document.createElement('p');
      empty.className = 'muted-sm';
      empty.textContent = 'Sube un MP3/M4A/WAV arriba para tener tu propia música aquí.';
      els.trackList.appendChild(empty);
      return;
    }
    const aState = AudioEng.getState();
    state.tracks.forEach((tr) => {
      const row = document.createElement('div');
      row.className = 'track-row' + (aState.isTrackPlaying && aState.activeTrackId === tr.id ? ' is-active' : '');
      row.dataset.trackId = tr.id;
      row.setAttribute('role', 'listitem');
      const info = document.createElement('div');
      info.className = 'track-row-info';
      const name = document.createElement('span');
      name.className = 'track-row-name';
      name.textContent = tr.name;
      const sub = document.createElement('span');
      sub.className = 'track-row-sub';
      sub.textContent = tr.source === 'preload' ? 'Incluida en el atelier' : (tr.volatile ? 'Temporal (memoria)' : 'Guardada en este teléfono');
      info.appendChild(name);
      info.appendChild(sub);
      info.addEventListener('click', async () => {
        els.trackPlayerBar.hidden = false;
        els.trackCurrentTitle.textContent = tr.name;
        const res = await AudioEng.playTrack(tr);
        if (!res.ok && !res.cancelled) showToast(res.error || 'No se pudo reproducir.');
        renderSoundscapes();
        updateAudioUI();
        syncActiveTrackRowHighlight(tr.id, res.ok);
        els.btnTrackPlayPause.textContent = res.ok ? 'Pausar' : 'Reproducir';
      });
      row.appendChild(info);
      if (tr.source !== 'preload') {
        const del = document.createElement('button');
        del.type = 'button';
        del.className = 'btn btn-ghost btn-sm';
        del.textContent = 'Quitar';
        del.addEventListener('click', async () => {
          const delRes = await Storage.deleteTrack(tr.id);
          if (!delRes.ok) { showToast('No se pudo quitar la canción del almacenamiento.'); return; }
          if (AudioEng.getState().activeTrackId === tr.id) {
            AudioEng.clearActiveTrack(tr.id);
            els.trackPlayerBar.hidden = true;
          }
          state.tracks = state.tracks.filter((x) => x.id !== tr.id);
          renderTrackList();
          updateAudioUI();
        });
        row.appendChild(del);
      }
      els.trackList.appendChild(row);
    });
  }

  async function loadMedia() {
    const manifest = window.MileMediaManifest || { photos: [], tracks: [] };
    const prePhotos = (manifest.photos || []).map((p) => ({ id: `preload-${p.src}`, name: p.name || 'Foto', src: p.src, source: 'preload' }));
    const localPhotos = await Storage.getPhotos();
    state.photos = prePhotos.concat(localPhotos.map((p) => Object.assign({}, p, { source: 'local' })));
    if (!state.selectedPhotoId || !state.photos.some((p) => p.id === state.selectedPhotoId)) {
      state.selectedPhotoId = state.photos.length ? state.photos[0].id : null;
    }

    const preTracks = (manifest.tracks || []).map((t) => ({ id: `preload-${t.src}`, name: t.name || 'Canción', url: t.src, source: 'preload' }));
    const localTracks = await Storage.getTracks();
    state.tracks = preTracks.concat(localTracks.map((t) => Object.assign({}, t, { source: 'local' })));

    const achPhotos = await Storage.getAchPhotos();
    const map = {};
    achPhotos.forEach((p) => { if (p && p.id && p.dataUrl) map[p.id] = p.dataUrl; });
    state.achPhotosMap = map;

    renderPhotoGallery();
    renderAchievements();
    renderTrackList();
  }

  function renderPhotoGallery() {
    els.photoGallery.replaceChildren();
    if (!state.photos.length) {
      const empty = document.createElement('p');
      empty.className = 'empty-state';
      empty.textContent = 'Tu postal luce hermosa solo con origami. Cuando quieras, añade fotos aquí.';
      els.photoGallery.appendChild(empty);
      return;
    }
    state.photos.forEach((ph) => {
      const tile = document.createElement('div');
      tile.className = 'photo-tile' + (ph.id === state.selectedPhotoId ? ' is-selected' : '');
      tile.setAttribute('role', 'listitem');
      tile.setAttribute('tabindex', '0');
      const img = document.createElement('img');
      img.src = ph.src || ph.dataUrl;
      img.alt = ph.name || 'Foto';
      tile.appendChild(img);
      const selectPhoto = () => {
        state.selectedPhotoId = ph.id;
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
      if (ph.source !== 'preload') {
        const rm = document.createElement('button');
        rm.type = 'button';
        rm.className = 'photo-remove-btn';
        rm.textContent = '×';
        rm.setAttribute('aria-label', `Eliminar foto ${ph.name}`);
        rm.addEventListener('click', async (ev) => {
          ev.stopPropagation();
          const delRes = await Storage.deletePhoto(ph.id);
          if (!delRes.ok) { showToast('No se pudo eliminar la foto del almacenamiento.'); return; }
          state.photos = state.photos.filter((x) => x.id !== ph.id);
          if (state.selectedPhotoId === ph.id) state.selectedPhotoId = state.photos.length ? state.photos[0].id : null;
          savePrefs();
          renderPhotoGallery();
          renderCardPreview();
        });
        tile.appendChild(rm);
      }
      els.photoGallery.appendChild(tile);
    });
  }

  function renderCardPreview() {
    const q = currentQuoteObj();
    const selPhoto = state.photos.find((p) => p.id === state.selectedPhotoId);
    CardExport.renderCard(els.cardPreviewCanvas, {
      format: state.cardFormat,
      frameStyle: state.cardFrame,
      figureId: state.figureId,
      quoteText: q ? q.text : '',
      includePhoto: state.includePhoto,
      photoSrc: selPhoto ? (selPhoto.src || selPhoto.dataUrl) : null
    });
  }

  function registerServiceWorker() {
    if (!('serviceWorker' in navigator)) return;
    navigator.serviceWorker.register('./sw.js', { scope: './' }).then((reg) => {
      reg.addEventListener('updatefound', () => {
        const nw = reg.installing;
        if (!nw) return;
        nw.addEventListener('statechange', () => {
          if (nw.state === 'installed' && navigator.serviceWorker.controller) {
            showToast('Hay una versión nueva disponible.', 'Actualizar', () => {
              let reloaded = false;
              const doReload = () => { if (!reloaded) { reloaded = true; window.location.reload(); } };
              navigator.serviceWorker.addEventListener('controllerchange', doReload, { once: true });
              nw.postMessage({ type: 'SKIP_WAITING' });
              setTimeout(doReload, 1500);
            }, 10000);
          }
        });
      });
    }).catch(() => {});
  }

  function bindEvents() {
    els.btnOpenGift.addEventListener('click', () => {
      els.openingOverlay.classList.add('is-hidden');
      setBackgroundInert(false);
      AudioEng.startSynth('porcelana');
      updateAudioUI();
      renderSoundscapes();
      window.dispatchEvent(new Event('resize'));
      Origami3D.burstAt(window.innerWidth / 2, window.innerHeight * 0.42, 24);
    });
    els.btnOpenSilent.addEventListener('click', () => {
      els.openingOverlay.classList.add('is-hidden');
      setBackgroundInert(false);
      window.dispatchEvent(new Event('resize'));
    });
    els.btnReopenCover.addEventListener('click', () => {
      els.openingOverlay.classList.remove('is-hidden');
      setBackgroundInert(true);
      setTimeout(() => els.btnOpenGift.focus(), 20);
    });

    els.btnAudioQuick.addEventListener('click', () => {
      const a = AudioEng.getState();
      if (a.isSynthPlaying || a.isTrackPlaying || a.isBreezeOn) AudioEng.stopAll();
      else AudioEng.startSynth(a.soundscapeId);
      updateAudioUI();
      renderSoundscapes();
      syncActiveTrackRowHighlight(a.activeTrackId, AudioEng.getState().isTrackPlaying);
    });
    els.btnAudioDrawer.addEventListener('click', () => {
      const open = els.audioDrawer.hidden;
      els.audioDrawer.hidden = !open;
      els.btnAudioDrawer.setAttribute('aria-expanded', String(open));
      if (open) {
        renderSoundscapes();
        if (window.scrollY > 40) els.audioDrawer.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    });
    els.btnCloseAudioDrawer.addEventListener('click', () => {
      els.audioDrawer.hidden = true;
      els.btnAudioDrawer.setAttribute('aria-expanded', 'false');
    });
    els.btnContrastToggle.addEventListener('click', () => {
      state.highContrast = !state.highContrast;
      applyContrast();
      savePrefs();
    });
    els.btnOpenLetter.addEventListener('click', openLetterModal);
    els.btnOpenLetterCard.addEventListener('click', openLetterModal);
    els.btnOpenLetterRecuerdo.addEventListener('click', openLetterModal);

    els.btnInstallApp.addEventListener('click', async () => {
      if (!state.deferredInstallPrompt) return;
      state.deferredInstallPrompt.prompt();
      try { await state.deferredInstallPrompt.userChoice; } catch (_err) {}
      state.deferredInstallPrompt = null;
      els.btnInstallApp.hidden = true;
    });
    els.btnInstallCard.addEventListener('click', () => {
      if (state.deferredInstallPrompt) els.btnInstallApp.click();
      else showToast('En Chrome/Safari: menú compartir → “Añadir a pantalla de inicio”.', null, null, 5200);
    });

    els.btnBreezeToggle.addEventListener('click', () => { AudioEng.setBreeze(!AudioEng.getState().isBreezeOn); updateAudioUI(); });
    els.volumeSlider.addEventListener('input', (e) => AudioEng.setVolume(e.target.value));
    els.btnStopAllAudio.addEventListener('click', () => {
      AudioEng.stopAll(); Speech.stop(); updateAudioUI(); renderSoundscapes(); syncActiveTrackRowHighlight(null, false);
    });
    els.btnTrackPlayPause.addEventListener('click', async () => {
      const a = AudioEng.getState();
      if (a.isTrackPlaying) { AudioEng.pauseTrack(true); els.btnTrackPlayPause.textContent = 'Reproducir'; }
      else {
        const tr = state.tracks.find((x) => x.id === a.activeTrackId);
        if (tr) {
          const res = await AudioEng.playTrack(tr);
          if (res.ok) els.btnTrackPlayPause.textContent = 'Pausar';
          else if (!res.cancelled) showToast(res.error || 'No se pudo reanudar.');
        }
      }
      updateAudioUI();
    });
    els.trackSeekSlider.addEventListener('pointerdown', () => { state.isSeekingTrack = true; });
    els.trackSeekSlider.addEventListener('pointerup', () => { state.isSeekingTrack = false; });
    els.trackSeekSlider.addEventListener('change', (e) => { AudioEng.seekTrack(Number(e.target.value)); state.isSeekingTrack = false; });
    els.trackFileInput.addEventListener('change', async (e) => {
      const file = e.target.files && e.target.files[0];
      e.target.value = '';
      if (!file) return;
      if (!Storage.isValidAudioFile(file)) { showToast('Formato no compatible. Elige MP3, M4A, WAV u OGG.'); return; }
      if (file.size > MAX_AUDIO_BYTES) { showToast('La canción supera el límite de 25 MB para este teléfono.'); return; }
      const cleanName = file.name.replace(/\.[^.]+$/, '');
      const rec = { id: `track-${Date.now()}`, name: cleanName, blob: file, addedAt: Date.now() };
      const saved = await Storage.putTrack(rec);
      state.tracks.push(Object.assign({}, saved.record || rec, { source: 'local' }));
      renderTrackList();
      showToast(saved.ok ? `Canción “${cleanName}” guardada.` : `En memoria temporal (${saved.error}).`);
    });

    // Navegación
    document.querySelectorAll('.nav-tab').forEach((btn) => btn.addEventListener('click', () => switchView(btn.dataset.view)));

    // Controles 3D
    Origami3D.setCallbacks({
      onAutoSpinChange: syncSpinButton,
      onAnimStateChange: syncAnimButton
    });
    els.btnSpinToggle.addEventListener('click', () => syncSpinButton(Origami3D.toggleAutoSpin()));
    els.btnAnimateFolds.addEventListener('click', () => {
      if (Origami3D.isAnimating()) {
        Origami3D.stopAnimateFolding();
        return;
      }
      Origami3D.animateFolding((st) => {
        state.fold = st;
        if (!state.visitedFolds.includes(st)) state.visitedFolds.push(st);
        renderFold();
      });
    });
    els.btnReset3d.addEventListener('click', () => {
      Origami3D.resetView();
      syncSpinButton(true);
    });

    // Pliegues
    els.btnPrevFold.addEventListener('click', () => goToFold(state.fold - 1));
    els.btnNextFold.addEventListener('click', () => {
      if (state.fold >= Data.FOLDS.length) openLetterModal();
      else goToFold(state.fold + 1);
    });
    els.btnRestartFolds.addEventListener('click', () => goToFold(1));
    els.btnSpeakFold.addEventListener('click', () => {
      const f = Data.FOLDS.find((x) => x.id === state.fold) || Data.FOLDS[0];
      Speech.speak(`${f.title}. ${f.body} ${f.detail}`);
    });

    // Predicción 2027
    els.birthForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const v = validateBirthInput(els.birthDay.value, els.birthMonth.value, els.birthYear.value);
      if (!v.ok) {
        showToast(v.error);
        return;
      }
      state.birth = { day: v.day, month: v.month, year: v.year };
      Storage.safeJsonSet(LS_BIRTH, state.birth);
      renderForecast(compute2027Forecast(v.day, v.month, v.year));
      showToast('Tu Horizonte 2027 está listo.');
    });
    els.btnApply2027Figure.addEventListener('click', () => {
      if (!state.forecast) return;
      state.figureId = state.forecast.profile.figure;
      savePrefs();
      renderFigureGrid();
      renderFold();
      switchView('origami');
      showToast(`Figura guía ${state.figureId} lista en 3D.`);
    });
    els.btnShare2027Wa.addEventListener('click', () => {
      if (!state.forecast) return;
      const fc = state.forecast;
      openWhatsAppShare(`Mi Horizonte 2027 (${fc.zodiac.name} · Año Personal ${fc.personalNum}): ${fc.profile.title}. “${fc.profile.motto}”`);
    });
    els.btnUse2027OnCard.addEventListener('click', () => {
      if (!state.forecast) return;
      state.customQuoteText = state.forecast.profile.motto;
      renderQuote();
      switchView('mensajes');
      renderCardPreview();
      showToast('Lema 2027 aplicado a tu postal.');
    });

    // Atelier: conversor cm <-> in
    let convLock = false;
    els.convCm.addEventListener('input', () => {
      if (convLock) return;
      convLock = true;
      const v = parseFloat(els.convCm.value);
      els.convIn.value = Number.isFinite(v) ? (v / 2.54).toFixed(2) : '';
      convLock = false;
    });
    els.convIn.addEventListener('input', () => {
      if (convLock) return;
      convLock = true;
      const v = parseFloat(els.convIn.value);
      els.convCm.value = Number.isFinite(v) ? (v * 2.54).toFixed(2) : '';
      convLock = false;
    });

    // Atelier: ficha rápida de medidas
    els.measureForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const client = (els.mClient.value || '').trim();
      const fabric = (els.mFabric.value || '').trim();
      const parts = [];
      if (els.mBusto.value.trim()) parts.push(`Busto: ${els.mBusto.value.trim()}`);
      if (els.mCintura.value.trim()) parts.push(`Cintura: ${els.mCintura.value.trim()}`);
      if (els.mCadera.value.trim()) parts.push(`Cadera: ${els.mCadera.value.trim()}`);
      if (els.mLargo.value.trim()) parts.push(`Largo: ${els.mLargo.value.trim()}`);
      if (!client && !parts.length) { showToast('Escribe al menos el nombre de la prenda o una medida.'); return; }
      const ach = {
        id: `m-${Date.now()}`,
        category: 'costura',
        status: 'en_progreso',
        title: client || 'Ficha de medidas',
        detail: fabric ? `Tela: ${fabric}` : '',
        measures: parts.join(' · '),
        photoId: null,
        createdAt: new Date().toISOString()
      };
      state.achievements.unshift(ach);
      const res = persistAchievements();
      if (!res.ok) {
        state.achievements.shift();
        renderAchievements();
        showToast(`No se pudo guardar la ficha (${res.error}).`);
        return;
      }
      ['mClient', 'mFabric', 'mBusto', 'mCintura', 'mCadera', 'mLargo'].forEach((k) => { els[k].value = ''; });
      renderAchievements();
      showToast('Ficha de medidas guardada en tu Vitrina.');
    });

    // Atelier: logros + foto opcional (foto persistida en IndexedDB, nunca en localStorage)
    els.achPhotoInput.addEventListener('change', async (e) => {
      const file = e.target.files && e.target.files[0];
      e.target.value = '';
      if (!file) return;
      if (!file.type || !file.type.startsWith('image/')) { showToast('Elige un archivo de imagen válido.'); return; }
      if (file.size > MAX_IMAGE_BYTES) { showToast('La imagen supera el límite de 15 MB.'); return; }
      try {
        state.pendingAchPhotoData = await Storage.resizeImageToDataUrl(file, 640);
        els.achPhotoName.textContent = `Foto lista: ${file.name}`;
      } catch (err) {
        showToast(err && err.message ? err.message : 'Imagen no válida.');
      }
    });
    els.achievementForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const title = (els.achTitle.value || '').trim();
      const detail = (els.achDetail.value || '').trim();
      if (!title && !detail) { showToast('Escribe el nombre de tu logro o creación.'); els.achTitle.focus(); return; }
      const achId = `ach-${Date.now()}-${Math.floor(Math.random() * 999)}`;
      let photoId = null;
      let photoSaveNote = '';
      if (state.pendingAchPhotoData) {
        photoId = `achp-${achId}`;
        const pRes = await Storage.putAchPhoto({ id: photoId, dataUrl: state.pendingAchPhotoData, addedAt: Date.now() });
        state.achPhotosMap[photoId] = state.pendingAchPhotoData;
        if (!pRes.ok) photoSaveNote = ` (foto temporal: ${pRes.error})`;
      }
      const ach = {
        id: achId,
        category: els.achCategory.value || 'costura',
        status: els.achStatus.value || 'en_progreso',
        title: title || detail.slice(0, 44),
        detail,
        measures: '',
        photoId,
        createdAt: new Date().toISOString()
      };
      state.achievements.unshift(ach);
      const res = persistAchievements();
      if (!res.ok) {
        state.achievements.shift();
        if (photoId) {
          delete state.achPhotosMap[photoId];
          await Storage.deleteAchPhoto(photoId);
        }
        renderAchievements();
        showToast(`No se pudo guardar el logro (${res.error}).`);
        return;
      }
      els.achTitle.value = '';
      els.achDetail.value = '';
      els.achPhotoName.textContent = '';
      state.pendingAchPhotoData = null;
      renderAchievements();
      showToast(`Logro agregado a tu Vitrina.${photoSaveNote}`);
    });

    // Mensajes + WhatsApp + copiar + frases propias
    els.btnNewQuote.addEventListener('click', () => {
      if (!currentQuoteObj()) return;
      state.customQuoteText = null;
      state.quoteIdx += 1;
      renderQuote();
      if (state.view === 'mensajes') renderCardPreview();
    });
    els.btnShareQuoteWa.addEventListener('click', () => {
      const q = currentQuoteObj();
      if (!q) return;
      openWhatsAppShare(`“${q.text}” — ${q.author || 'Atelier Mile'}`);
    });
    els.btnCopyQuote.addEventListener('click', async () => {
      const q = currentQuoteObj();
      if (!q) return;
      const txt = `“${q.text}” — ${q.author || ''}`;
      try {
        await navigator.clipboard.writeText(txt);
        showToast('Mensaje copiado para pegar en WhatsApp.');
      } catch (_err) {
        showToast('No se pudo copiar automáticamente; mantén presionado el texto.');
      }
    });
    els.btnSpeakQuote.addEventListener('click', () => {
      const q = currentQuoteObj();
      if (q) Speech.speak(q.text);
    });
    els.btnUseQuoteOnCard.addEventListener('click', () => {
      if (!currentQuoteObj()) return;
      renderCardPreview();
      showToast('Mensaje aplicado a la postal.');
    });
    els.customQuoteForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const text = (els.customQuoteInput.value || '').trim();
      if (!text) { showToast('Escribe una frase primero.'); return; }
      const item = { id: `cq-${Date.now()}`, cat: 'mias', text, author: 'Mi frase' };
      state.customQuotes.unshift(item);
      const res = persistCustomQuotes();
      if (!res.ok) {
        state.customQuotes.shift();
        renderQuotePills();
        renderQuote();
        showToast(`No se pudo guardar la frase (${res.error}).`);
        return;
      }
      els.customQuoteInput.value = '';
      state.quoteCat = 'mias';
      state.quoteIdx = 0;
      state.customQuoteText = null;
      renderQuotePills();
      renderQuote();
      if (state.view === 'mensajes') renderCardPreview();
      showToast('Frase guardada en Mis frases.');
    });

    // Postal + fotos
    els.cardFormatPills.querySelectorAll('.pill-btn').forEach((btn) => btn.addEventListener('click', () => {
      state.cardFormat = btn.dataset.format;
      els.cardFormatPills.querySelectorAll('.pill-btn').forEach((b) => b.classList.toggle('is-active', b === btn));
      renderCardPreview();
    }));
    els.cardFramePills.querySelectorAll('.pill-btn').forEach((btn) => btn.addEventListener('click', () => {
      state.cardFrame = btn.dataset.frame;
      els.cardFramePills.querySelectorAll('.pill-btn').forEach((b) => b.classList.toggle('is-active', b === btn));
      renderCardPreview();
    }));
    els.chkIncludePhoto.addEventListener('change', (e) => { state.includePhoto = Boolean(e.target.checked); renderCardPreview(); });
    els.btnDownloadCard.addEventListener('click', () => { CardExport.downloadCanvas(els.cardPreviewCanvas, `Postal_Jamile_Mile_${state.cardFormat}.png`); showToast('Descargando postal PNG...'); });
    els.btnShareCard.addEventListener('click', async () => {
      const res = await CardExport.shareOrDownload(els.cardPreviewCanvas, `Postal_Jamile_Mile_${state.cardFormat}.png`);
      if (res.mode === 'download') showToast('Postal descargada para enviar por WhatsApp.');
    });
    els.photoFileInput.addEventListener('change', async (e) => {
      const file = e.target.files && e.target.files[0];
      e.target.value = '';
      if (!file) return;
      if (!file.type || !file.type.startsWith('image/')) { showToast('Elige un archivo de imagen válido.'); return; }
      if (file.size > MAX_IMAGE_BYTES) { showToast('La imagen supera el límite de 15 MB.'); return; }
      try {
        const dataUrl = await Storage.resizeImageToDataUrl(file, 720);
        const rec = { id: `photo-${Date.now()}`, name: file.name.replace(/\.[^.]+$/, ''), dataUrl, addedAt: Date.now() };
        const saved = await Storage.putPhoto(rec);
        const item = Object.assign({}, saved.record || rec, { source: 'local' });
        state.photos.push(item);
        state.selectedPhotoId = item.id;
        savePrefs();
        renderPhotoGallery();
        renderCardPreview();
        showToast(saved.ok ? 'Foto añadida a tu álbum y postal.' : `En memoria temporal (${saved.error}).`);
      } catch (err) {
        showToast(err && err.message ? err.message : 'No se pudo cargar la foto.');
      }
    });

    // Carta y teclado
    els.btnCloseLetter.addEventListener('click', closeLetterModal);
    els.btnCloseLetterBottom.addEventListener('click', closeLetterModal);
    els.letterModal.addEventListener('click', (e) => { if (e.target === els.letterModal) closeLetterModal(); });
    els.btnSpeakLetter.addEventListener('click', () => Speech.speak(`${Data.RAED_LETTER.title}. ${Data.RAED_LETTER.paragraphs.join(' ')} ${Data.RAED_LETTER.signature}`));
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (!els.letterModal.hidden) { closeLetterModal(); return; }
        if (!els.audioDrawer.hidden) { els.audioDrawer.hidden = true; els.btnAudioDrawer.setAttribute('aria-expanded', 'false'); return; }
        if (!els.openingOverlay.classList.contains('is-hidden')) {
          els.openingOverlay.classList.add('is-hidden'); setBackgroundInert(false);
        }
      } else if (!els.letterModal.hidden) trapFocus(els.letterModal, e);
      else if (!els.openingOverlay.classList.contains('is-hidden')) trapFocus(els.openingOverlay, e);
    });
    document.addEventListener('pointermove', (ev) => {
      if (ev.buttons > 0 || ev.pointerType === 'touch') Origami3D.spawnPointerSpark(ev.clientX, ev.clientY);
    }, { passive: true });

    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault(); state.deferredInstallPrompt = e; els.btnInstallApp.hidden = false;
    });

    AudioEng.setCallbacks({
      onTrackProgress: (info) => {
        if (state.isSeekingTrack || !info.duration) return;
        els.trackSeekSlider.value = String(Math.max(0, Math.min(100, (info.currentTime / info.duration) * 100)));
        els.trackTimeLabel.textContent = `${formatTime(info.currentTime)} / ${formatTime(info.duration)}`;
      },
      onTrackStateChange: (info) => {
        syncActiveTrackRowHighlight(info.id, info.playing);
        els.btnTrackPlayPause.textContent = info.playing ? 'Pausar' : 'Reproducir';
        updateAudioUI();
      }
    });

    window.addEventListener('pagehide', (e) => {
      if (e.persisted) { Origami3D.pauseLoop(); AudioEng.pauseForBfcache(); }
    });
    window.addEventListener('pageshow', (e) => {
      if (e.persisted) { Origami3D.resumeLoop(); AudioEng.resumeAfterBfcache(); }
    });
  }

  /* Exponer cálculo 2027 para pruebas deterministas */
  window.MileForecast = { compute2027Forecast, validateBirthInput, reduceTo1to9, getZodiac };

  function init() {
    cacheElements();
    loadPrefs();
    loadAchievements();
    loadCustomQuotes();
    Origami3D.init(els.porcelainCanvas, els.origami3dCanvas);
    renderFigureGrid();
    renderFold();
    renderAchFilters();
    renderAchievements();
    renderQuotePills();
    renderQuote();
    renderSoundscapes();

    const savedBirth = Storage.safeJsonGet(LS_BIRTH, null);
    if (savedBirth && typeof savedBirth === 'object') {
      const vb = validateBirthInput(savedBirth.day, savedBirth.month, savedBirth.year === undefined ? '' : savedBirth.year);
      if (vb.ok) {
        els.birthDay.value = String(vb.day);
        els.birthMonth.value = String(vb.month);
        if (vb.year !== null) els.birthYear.value = String(vb.year);
        renderForecast(compute2027Forecast(vb.day, vb.month, vb.year));
      }
    }

    bindEvents();
    setBackgroundInert(true);
    setTimeout(() => {
      if (els.btnOpenGift && !els.openingOverlay.classList.contains('is-hidden')) els.btnOpenGift.focus();
    }, 30);
    registerServiceWorker();
    loadGoogleFontsAsync();
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => { if (state.view === 'mensajes') renderCardPreview(); }).catch(() => {});
    }
    loadMedia().then(() => renderCardPreview());
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
