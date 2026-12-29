/* Orquestador Principal — JAMILE · Origami de Porcelana y Oro */
(function () {
  const LS_PREFS = 'mile_prefs_v1';
  const LS_NOTES = 'mile_notes_v1';
  const LS_NOTES_INIT = 'mile_notes_seeded_v1';
  const MAX_AUDIO_BYTES = 25 * 1024 * 1024;

  const Data = window.MileData;
  const Storage = window.MileStorage;
  const AudioEng = window.MileAudio;
  const Speech = window.MileSpeech;
  const Origami = window.MileOrigami;
  const CardExport = window.MileCardExport;

  const state = {
    view: 'historia',
    fold: 1,
    visitedFolds: [1],
    figureId: 'grulla',
    quoteCat: 'fuerza',
    quoteIdx: 0,
    noteFilter: 'todas',
    cardFormat: '9x16',
    cardFrame: 'oro',
    includePhoto: true,
    selectedPhotoId: null,
    highContrast: false,
    breathActive: false,
    breathTimer: null,
    breathPhaseIdx: 0,
    breathSecLeft: 0,
    notes: [],
    photos: [],
    tracks: [],
    isSeekingTrack: false,
    deferredInstallPrompt: null,
    lastFocusedBeforeModal: null,
    toastTimer: null,
    lastDeletedNote: null
  };

  const els = {};

  function $(id) {
    return document.getElementById(id);
  }

  function cacheElements() {
    [
      'porcelainCanvas', 'openingOverlay', 'btnOpenGift', 'btnOpenSilent',
      'btnReopenCover', 'btnAudioQuick', 'audioQuickLabel', 'btnAudioDrawer',
      'btnContrastToggle', 'btnOpenLetter', 'btnInstallApp', 'audioDrawer',
      'btnCloseAudioDrawer', 'soundscapeGrid', 'btnBreezeToggle', 'volumeSlider',
      'btnStopAllAudio', 'trackFileInput', 'trackPlayerBar', 'btnTrackPlayPause',
      'trackCurrentTitle', 'trackTimeLabel', 'trackSeekSlider', 'trackList',
      'origamiStage', 'activeFigureBadge', 'stageFoldBadge', 'origamiSvgHost',
      'activeFigureNote', 'figureGrid', 'foldStepLabel', 'foldDots', 'foldTitle',
      'foldSubtitle', 'foldBody', 'foldDetail', 'btnPrevFold', 'btnNextFold',
      'btnSpeakFold', 'btnRestartFolds', 'btnOpenLetterCard',
      'dailyQuoteTag', 'quoteCategoryPills', 'dailyQuoteText', 'dailyQuoteAuthor',
      'btnNewQuote', 'btnSpeakQuote', 'btnUseQuoteOnCard', 'breathPetals',
      'breathPhase', 'breathCount', 'btnBreathToggle', 'notesCountBadge',
      'noteForm', 'noteCategory', 'noteTitle', 'noteBody', 'noteFilterPills',
      'notesList', 'cardFormatPills', 'cardFramePills', 'chkIncludePhoto',
      'cardPreviewCanvas', 'btnDownloadCard', 'btnShareCard', 'btnCycleCardQuote',
      'photoFileInput', 'photoGallery', 'btnOpenLetterRecuerdo', 'btnInstallCard',
      'letterModal', 'btnCloseLetter', 'btnCloseLetterBottom', 'btnSpeakLetter',
      'letterBodyHost', 'letterSignature', 'toast', 'toastText', 'toastAction'
    ].forEach((id) => { els[id] = $(id); });
  }

  function showToast(msg, actionLabel, actionFn, durationMs) {
    if (!els.toast || !els.toastText) return;
    if (state.toastTimer) {
      clearTimeout(state.toastTimer);
      state.toastTimer = null;
    }
    els.toastText.textContent = msg;
    if (actionLabel && typeof actionFn === 'function') {
      els.toastAction.textContent = actionLabel;
      els.toastAction.hidden = false;
      els.toastAction.onclick = () => {
        els.toast.hidden = true;
        actionFn();
      };
    } else {
      els.toastAction.hidden = true;
      els.toastAction.onclick = null;
    }
    els.toast.hidden = false;
    state.toastTimer = setTimeout(() => {
      els.toast.hidden = true;
    }, durationMs || 3800);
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

  function savePrefs() {
    Storage.safeJsonSet(LS_PREFS, {
      figureId: state.figureId,
      highContrast: state.highContrast,
      quoteCat: state.quoteCat,
      selectedPhotoId: state.selectedPhotoId
    });
  }

  function loadPrefs() {
    const prefs = Storage.safeJsonGet(LS_PREFS, {});
    if (prefs && typeof prefs === 'object') {
      if (Data.FIGURES.some((f) => f.id === prefs.figureId)) state.figureId = prefs.figureId;
      if (typeof prefs.highContrast === 'boolean') state.highContrast = prefs.highContrast;
      if (Data.MESSAGE_CATEGORIES.some((c) => c.id === prefs.quoteCat)) state.quoteCat = prefs.quoteCat;
      if (typeof prefs.selectedPhotoId === 'string') state.selectedPhotoId = prefs.selectedPhotoId;
    }
    applyContrast();
  }

  function loadNotes() {
    const seeded = Storage.safeJsonGet(LS_NOTES_INIT, false);
    const saved = Storage.safeArrayGet(LS_NOTES, null);
    if (Array.isArray(saved)) {
      state.notes = saved.filter((n) => n && typeof n.id === 'string' && typeof n.title === 'string');
    } else {
      state.notes = [];
    }
    if (!seeded && state.notes.length === 0) {
      state.notes = [Object.assign({}, Data.SAMPLE_NOTE)];
      Storage.safeJsonSet(LS_NOTES_INIT, true);
      Storage.safeJsonSet(LS_NOTES, state.notes);
    }
  }

  function persistNotes() {
    return Storage.safeJsonSet(LS_NOTES, state.notes);
  }

  function applyContrast() {
    document.body.classList.toggle('high-contrast', state.highContrast);
    if (els.btnContrastToggle) {
      els.btnContrastToggle.setAttribute('aria-pressed', String(state.highContrast));
    }
  }

  function switchView(viewId) {
    state.view = viewId;
    document.querySelectorAll('.nav-tab').forEach((btn) => {
      const active = btn.dataset.view === viewId;
      btn.classList.toggle('is-active', active);
      if (active) btn.setAttribute('aria-current', 'page');
      else btn.removeAttribute('aria-current');
    });
    ['historia', 'refugio', 'recuerdo'].forEach((id) => {
      const sec = $(`view-${id}`);
      if (!sec) return;
      const active = id === viewId;
      sec.hidden = !active;
      sec.classList.toggle('is-active', active);
    });
    if (viewId === 'recuerdo') {
      renderCardPreview();
    }
  }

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
        state.figureId = fig.id;
        savePrefs();
        renderFigureGrid();
        renderFold();
        renderCardPreview();
        const rect = els.origamiStage.getBoundingClientRect();
        Origami.burstAt(rect.left + rect.width / 2, rect.top + rect.height / 2, 16);
        AudioEng.playTouchChime(Math.random());
      });
      els.figureGrid.appendChild(btn);
    });
  }

  function renderFold() {
    const foldObj = Data.FOLDS.find((f) => f.id === state.fold) || Data.FOLDS[0];
    const fig = Data.FIGURES.find((f) => f.id === state.figureId) || Data.FIGURES[0];

    els.foldStepLabel.textContent = foldObj.stepLabel;
    els.stageFoldBadge.textContent = foldObj.stepLabel;
    els.activeFigureBadge.textContent = fig.name;
    els.activeFigureNote.textContent = fig.subtitle;
    els.foldTitle.textContent = foldObj.title;
    els.foldSubtitle.textContent = foldObj.subtitle;
    els.foldBody.textContent = foldObj.body;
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

    Origami.renderFigureSvg(els.origamiSvgHost, state.figureId, state.fold);
  }

  function goToFold(step) {
    const next = Math.max(1, Math.min(Data.FOLDS.length, step));
    state.fold = next;
    if (!state.visitedFolds.includes(next)) state.visitedFolds.push(next);
    renderFold();
    const rect = els.origamiStage.getBoundingClientRect();
    Origami.burstAt(rect.left + rect.width / 2, rect.top + rect.height / 2, 14);
    AudioEng.playTouchChime((next - 1) / Data.FOLDS.length);
  }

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
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  function openLetterModal() {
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

  function getCategoryMessages(cat) {
    return Data.MESSAGES.filter((m) => m.cat === cat);
  }

  function currentQuoteObj() {
    const list = getCategoryMessages(state.quoteCat);
    if (!list.length) return Data.MESSAGES[0];
    return list[state.quoteIdx % list.length];
  }

  function renderQuotePills() {
    els.quoteCategoryPills.replaceChildren();
    Data.MESSAGE_CATEGORIES.forEach((c) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'pill-btn' + (c.id === state.quoteCat ? ' is-active' : '');
      btn.textContent = c.label;
      btn.addEventListener('click', () => {
        state.quoteCat = c.id;
        state.quoteIdx = 0;
        savePrefs();
        renderQuotePills();
        renderQuote();
      });
      els.quoteCategoryPills.appendChild(btn);
    });
  }

  function renderQuote() {
    const q = currentQuoteObj();
    const catMeta = Data.MESSAGE_CATEGORIES.find((c) => c.id === q.cat);
    els.dailyQuoteTag.textContent = catMeta ? catMeta.label : 'Para Mile';
    els.dailyQuoteText.textContent = `“${q.text}”`;
    els.dailyQuoteAuthor.textContent = `— ${q.author}`;
  }

  function stopBreathing() {
    state.breathActive = false;
    if (state.breathTimer) {
      clearInterval(state.breathTimer);
      state.breathTimer = null;
    }
    els.btnBreathToggle.setAttribute('aria-pressed', 'false');
    els.btnBreathToggle.textContent = 'Iniciar pausa';
    els.breathPhase.textContent = 'Lista para pausar';
    els.breathCount.textContent = '4 · 4 · 6';
    els.breathPetals.setAttribute('transform', 'translate(90 90) scale(1)');
  }

  function startBreathing() {
    const phases = [
      { key: 'inhala', label: 'Inhala suave', secs: 4, scale: 1.18 },
      { key: 'sosten', label: 'Sostén en calma', secs: 4, scale: 1.18 },
      { key: 'exhala', label: 'Exhala despacio', secs: 6, scale: 0.78 }
    ];
    state.breathActive = true;
    state.breathPhaseIdx = 0;
    state.breathSecLeft = phases[0].secs;
    els.btnBreathToggle.setAttribute('aria-pressed', 'true');
    els.btnBreathToggle.textContent = 'Detener pausa';

    const paint = () => {
      const ph = phases[state.breathPhaseIdx];
      els.breathPhase.textContent = ph.label;
      els.breathCount.textContent = `${state.breathSecLeft} s`;
      els.breathPetals.setAttribute('transform', `translate(90 90) scale(${ph.scale})`);
    };
    AudioEng.playBreathCue(phases[0].key);
    paint();

    state.breathTimer = setInterval(() => {
      state.breathSecLeft -= 1;
      if (state.breathSecLeft <= 0) {
        state.breathPhaseIdx = (state.breathPhaseIdx + 1) % phases.length;
        state.breathSecLeft = phases[state.breathPhaseIdx].secs;
        AudioEng.playBreathCue(phases[state.breathPhaseIdx].key);
      }
      paint();
    }, 1000);
  }

  function renderNoteFilters() {
    els.noteFilterPills.replaceChildren();
    Data.NOTE_CATEGORIES.forEach((c) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'pill-btn' + (c.id === state.noteFilter ? ' is-active' : '');
      btn.textContent = c.label;
      btn.addEventListener('click', () => {
        state.noteFilter = c.id;
        renderNoteFilters();
        renderNotes();
      });
      els.noteFilterPills.appendChild(btn);
    });
  }

  function renderNotes() {
    const filtered = state.noteFilter === 'todas'
      ? state.notes
      : state.notes.filter((n) => n.category === state.noteFilter);

    els.notesCountBadge.textContent = `${state.notes.length} ${state.notes.length === 1 ? 'nota' : 'notas'}`;
    els.notesList.replaceChildren();

    if (!filtered.length) {
      const empty = document.createElement('p');
      empty.className = 'empty-state';
      empty.textContent = 'Aún no hay apuntes en esta etiqueta. Escribe arriba tu primera medida, receta o nota.';
      els.notesList.appendChild(empty);
      return;
    }

    const catLabels = { costura: 'Costura', recetas: 'Receta', notas: 'Nota' };
    filtered.forEach((n) => {
      const card = document.createElement('article');
      card.className = 'note-item';
      card.setAttribute('role', 'listitem');

      const head = document.createElement('div');
      head.className = 'note-item-head';

      const tag = document.createElement('span');
      tag.className = `note-cat-tag cat-${n.category || 'notas'}`;
      tag.textContent = catLabels[n.category] || 'Nota';

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'note-del-btn';
      delBtn.textContent = 'Eliminar';
      delBtn.addEventListener('click', () => {
        const idx = state.notes.findIndex((x) => x.id === n.id);
        if (idx === -1) return;
        const removed = state.notes.splice(idx, 1)[0];
        const delRes = persistNotes();
        if (!delRes.ok) {
          state.notes.splice(idx, 0, removed);
          showToast(`No se pudo eliminar en disco (${delRes.error}).`);
          return;
        }
        state.lastDeletedNote = { item: removed, index: idx };
        renderNotes();
        showToast('Apunte eliminado.', 'Deshacer', () => {
          if (!state.lastDeletedNote) return;
          const { item, index } = state.lastDeletedNote;
          state.notes.splice(Math.min(index, state.notes.length), 0, item);
          const undoRes = persistNotes();
          if (!undoRes.ok) {
            showToast(`Restaurado solo en pantalla (${undoRes.error}).`);
          } else {
            showToast('Apunte restaurado.');
          }
          state.lastDeletedNote = null;
          renderNotes();
        }, 5500);
      });

      head.appendChild(tag);
      head.appendChild(delBtn);

      const title = document.createElement('h3');
      title.className = 'note-item-title';
      title.textContent = n.title;

      const body = document.createElement('p');
      body.className = 'note-item-body';
      body.textContent = n.body || '';

      card.appendChild(head);
      card.appendChild(title);
      if (n.body) card.appendChild(body);
      els.notesList.appendChild(card);
    });
  }

  /* Sonidos y música extra */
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
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${m}:${String(r).padStart(2, '0')}`;
  }

  /* Actualiza solo clases activas sin reconstruir la lista (0 DOM thrash) */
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
      empty.textContent = 'Todavía no hay canciones extra. Sube un MP3/M4A/WAV arriba para tener tu música aquí.';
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
      sub.textContent = tr.source === 'preload' ? 'Incluida en el regalo' : (tr.volatile ? 'Temporal (memoria)' : 'Guardada en este teléfono');
      info.appendChild(name);
      info.appendChild(sub);

      info.addEventListener('click', async () => {
        els.trackPlayerBar.hidden = false;
        els.trackCurrentTitle.textContent = tr.name;
        const res = await AudioEng.playTrack(tr);
        if (!res.ok) {
          showToast(res.error || 'No se pudo reproducir la canción.');
        }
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
          if (!delRes.ok) {
            showToast('No se pudo quitar la canción del almacenamiento.');
            return;
          }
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
    const prePhotos = (manifest.photos || []).map((p) => ({
      id: `preload-${p.src}`,
      name: p.name || 'Foto',
      src: p.src,
      source: 'preload'
    }));
    const localPhotos = await Storage.getPhotos();
    state.photos = prePhotos.concat(localPhotos.map((p) => Object.assign({}, p, { source: 'local' })));
    if (!state.selectedPhotoId || !state.photos.some((p) => p.id === state.selectedPhotoId)) {
      state.selectedPhotoId = state.photos.length ? state.photos[0].id : null;
    }

    const preTracks = (manifest.tracks || []).map((t) => ({
      id: `preload-${t.src}`,
      name: t.name || 'Canción',
      url: t.src,
      source: 'preload'
    }));
    const localTracks = await Storage.getTracks();
    state.tracks = preTracks.concat(localTracks.map((t) => Object.assign({}, t, { source: 'local' })));

    renderPhotoGallery();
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
      tile.setAttribute('aria-label', `Usar foto ${ph.name}`);

      const img = document.createElement('img');
      img.src = ph.src || ph.dataUrl;
      img.alt = ph.name || 'Foto de recuerdo';
      tile.appendChild(img);

      tile.addEventListener('click', () => {
        state.selectedPhotoId = ph.id;
        savePrefs();
        renderPhotoGallery();
        renderCardPreview();
      });
      tile.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          tile.click();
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
          if (!delRes.ok) {
            showToast('No se pudo eliminar la foto del almacenamiento.');
            return;
          }
          state.photos = state.photos.filter((x) => x.id !== ph.id);
          if (state.selectedPhotoId === ph.id) {
            state.selectedPhotoId = state.photos.length ? state.photos[0].id : null;
          }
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
        const newWorker = reg.installing;
        if (!newWorker) return;
        newWorker.addEventListener('statechange', () => {
          if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
            showToast('Hay una versión nueva disponible.', 'Actualizar', () => {
              let reloaded = false;
              const doReload = () => {
                if (reloaded) return;
                reloaded = true;
                window.location.reload();
              };
              navigator.serviceWorker.addEventListener('controllerchange', doReload, { once: true });
              newWorker.postMessage({ type: 'SKIP_WAITING' });
              setTimeout(doReload, 1500);
            }, 10000);
          }
        });
      });
    }).catch(() => {});
  }

  function bindEvents() {
    // Portada
    els.btnOpenGift.addEventListener('click', () => {
      els.openingOverlay.classList.add('is-hidden');
      setBackgroundInert(false);
      AudioEng.startSynth('porcelana');
      updateAudioUI();
      renderSoundscapes();
      Origami.burstAt(window.innerWidth / 2, window.innerHeight * 0.42, 26);
    });
    els.btnOpenSilent.addEventListener('click', () => {
      els.openingOverlay.classList.add('is-hidden');
      setBackgroundInert(false);
      Origami.burstAt(window.innerWidth / 2, window.innerHeight * 0.42, 16);
    });
    els.btnReopenCover.addEventListener('click', () => {
      els.openingOverlay.classList.remove('is-hidden');
      setBackgroundInert(true);
      setTimeout(() => els.btnOpenGift.focus(), 20);
    });

    // Topbar
    els.btnAudioQuick.addEventListener('click', () => {
      const a = AudioEng.getState();
      if (a.isSynthPlaying || a.isTrackPlaying || a.isBreezeOn) {
        AudioEng.stopAll();
      } else {
        AudioEng.startSynth(a.soundscapeId);
      }
      updateAudioUI();
      renderSoundscapes();
      syncActiveTrackRowHighlight(a.activeTrackId, AudioEng.getState().isTrackPlaying);
    });
    els.btnAudioDrawer.addEventListener('click', () => {
      const open = els.audioDrawer.hidden;
      els.audioDrawer.hidden = !open;
      els.btnAudioDrawer.setAttribute('aria-expanded', String(open));
      if (open) renderSoundscapes();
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
      if (state.deferredInstallPrompt) {
        els.btnInstallApp.click();
      } else {
        showToast('En Chrome/Safari: menú compartir → “Añadir a pantalla de inicio”.', null, null, 5200);
      }
    });

    // Audio drawer controls
    els.btnBreezeToggle.addEventListener('click', () => {
      AudioEng.setBreeze(!AudioEng.getState().isBreezeOn);
      updateAudioUI();
    });
    els.volumeSlider.addEventListener('input', (e) => AudioEng.setVolume(e.target.value));
    els.btnStopAllAudio.addEventListener('click', () => {
      AudioEng.stopAll();
      Speech.stop();
      updateAudioUI();
      renderSoundscapes();
      syncActiveTrackRowHighlight(null, false);
    });

    els.btnTrackPlayPause.addEventListener('click', async () => {
      const a = AudioEng.getState();
      if (a.isTrackPlaying) {
        AudioEng.pauseTrack(true);
        els.btnTrackPlayPause.textContent = 'Reproducir';
      } else {
        const tr = state.tracks.find((x) => x.id === a.activeTrackId);
        if (tr) {
          const res = await AudioEng.playTrack(tr);
          if (res.ok) els.btnTrackPlayPause.textContent = 'Pausar';
          else if (!res.cancelled) showToast(res.error || 'No se pudo reanudar la canción.');
        }
      }
      updateAudioUI();
    });

    els.trackSeekSlider.addEventListener('pointerdown', () => { state.isSeekingTrack = true; });
    els.trackSeekSlider.addEventListener('pointerup', () => { state.isSeekingTrack = false; });
    els.trackSeekSlider.addEventListener('change', (e) => {
      AudioEng.seekTrack(Number(e.target.value));
      state.isSeekingTrack = false;
    });

    els.trackFileInput.addEventListener('change', async (e) => {
      const file = e.target.files && e.target.files[0];
      e.target.value = '';
      if (!file) return;
      if (!Storage.isValidAudioFile(file)) {
        showToast('Formato no compatible. Elige MP3, M4A, WAV u OGG.');
        return;
      }
      if (file.size > MAX_AUDIO_BYTES) {
        showToast('La canción supera el límite de 25 MB para este teléfono.');
        return;
      }
      const cleanName = file.name.replace(/\.[^.]+$/, '');
      const rec = {
        id: `track-${Date.now()}`,
        name: cleanName,
        blob: file,
        addedAt: Date.now()
      };
      const saved = await Storage.putTrack(rec);
      const item = Object.assign({}, saved.record || rec, { source: 'local' });
      state.tracks.push(item);
      renderTrackList();
      showToast(saved.ok ? `Canción “${cleanName}” guardada.` : `Cargada en memoria temporal (${saved.error}).`);
    });

    // Navegación
    document.querySelectorAll('.nav-tab').forEach((btn) => {
      btn.addEventListener('click', () => switchView(btn.dataset.view));
    });

    // Escenario Origami
    els.origamiStage.addEventListener('click', (ev) => {
      Origami.burstAt(ev.clientX, ev.clientY, 20);
      AudioEng.playTouchChime(ev.clientX / Math.max(1, window.innerWidth));
    });
    els.origamiStage.addEventListener('keydown', (ev) => {
      if (ev.key === 'Enter' || ev.key === ' ') {
        ev.preventDefault();
        const rect = els.origamiStage.getBoundingClientRect();
        Origami.burstAt(rect.left + rect.width / 2, rect.top + rect.height / 2, 20);
        AudioEng.playTouchChime(Math.random());
      }
    });
    document.addEventListener('pointermove', (ev) => {
      if (ev.buttons > 0 || ev.pointerType === 'touch') {
        Origami.spawnPointerSpark(ev.clientX, ev.clientY);
      }
    }, { passive: true });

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

    // Refugio
    els.btnNewQuote.addEventListener('click', () => {
      state.quoteIdx += 1;
      renderQuote();
    });
    els.btnSpeakQuote.addEventListener('click', () => {
      const q = currentQuoteObj();
      Speech.speak(`${q.text}`);
    });
    els.btnUseQuoteOnCard.addEventListener('click', () => {
      switchView('recuerdo');
      renderCardPreview();
      showToast('Frase aplicada a tu postal.');
    });
    els.btnBreathToggle.addEventListener('click', () => {
      if (state.breathActive) stopBreathing();
      else startBreathing();
    });

    // Notas del Costurero
    els.noteForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const title = (els.noteTitle.value || '').trim();
      const body = (els.noteBody.value || '').trim();
      if (!title && !body) {
        showToast('Escribe un título o un detalle antes de guardar.');
        els.noteTitle.focus();
        return;
      }
      const note = {
        id: `n-${Date.now()}-${Math.floor(Math.random() * 999)}`,
        category: els.noteCategory.value || 'notas',
        title: title || body.slice(0, 42),
        body,
        createdAt: new Date().toISOString()
      };
      state.notes.unshift(note);
      const res = persistNotes();
      els.noteTitle.value = '';
      els.noteBody.value = '';
      renderNotes();
      showToast(res.ok ? 'Apunte guardado en tu teléfono.' : 'No se pudo persistir en disco.');
    });

    // Postal y fotos
    els.cardFormatPills.querySelectorAll('.pill-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.cardFormat = btn.dataset.format;
        els.cardFormatPills.querySelectorAll('.pill-btn').forEach((b) => b.classList.toggle('is-active', b === btn));
        renderCardPreview();
      });
    });
    els.cardFramePills.querySelectorAll('.pill-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.cardFrame = btn.dataset.frame;
        els.cardFramePills.querySelectorAll('.pill-btn').forEach((b) => b.classList.toggle('is-active', b === btn));
        renderCardPreview();
      });
    });
    els.chkIncludePhoto.addEventListener('change', (e) => {
      state.includePhoto = Boolean(e.target.checked);
      renderCardPreview();
    });
    els.btnCycleCardQuote.addEventListener('click', () => {
      state.quoteIdx += 1;
      renderQuote();
      renderCardPreview();
    });
    els.btnDownloadCard.addEventListener('click', () => {
      CardExport.downloadCanvas(els.cardPreviewCanvas, `Postal_Jamile_Mile_${state.cardFormat}.png`);
      showToast('Descargando postal PNG...');
    });
    els.btnShareCard.addEventListener('click', async () => {
      const res = await CardExport.shareOrDownload(els.cardPreviewCanvas, `Postal_Jamile_Mile_${state.cardFormat}.png`);
      if (res.mode === 'download') showToast('Postal descargada para enviar por WhatsApp.');
    });

    els.photoFileInput.addEventListener('change', async (e) => {
      const file = e.target.files && e.target.files[0];
      e.target.value = '';
      if (!file) return;
      try {
        const dataUrl = await Storage.resizeImageToDataUrl(file, 720);
        const rec = {
          id: `photo-${Date.now()}`,
          name: file.name.replace(/\.[^.]+$/, ''),
          dataUrl,
          addedAt: Date.now()
        };
        const saved = await Storage.putPhoto(rec);
        const item = Object.assign({}, saved.record || rec, { source: 'local' });
        state.photos.push(item);
        state.selectedPhotoId = item.id;
        savePrefs();
        renderPhotoGallery();
        renderCardPreview();
        showToast(saved.ok ? 'Foto añadida a tu álbum y postal.' : `Foto en memoria temporal (${saved.error}).`);
      } catch (err) {
        showToast(err && err.message ? err.message : 'No se pudo cargar la foto.');
      }
    });

    // Modal carta
    els.btnCloseLetter.addEventListener('click', closeLetterModal);
    els.btnCloseLetterBottom.addEventListener('click', closeLetterModal);
    els.letterModal.addEventListener('click', (e) => {
      if (e.target === els.letterModal) closeLetterModal();
    });
    els.btnSpeakLetter.addEventListener('click', () => {
      Speech.speak(`${Data.RAED_LETTER.title}. ${Data.RAED_LETTER.paragraphs.join(' ')} ${Data.RAED_LETTER.signature}`);
    });

    // Teclado (Escape + Focus trap)
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (!els.letterModal.hidden) { closeLetterModal(); return; }
        if (!els.audioDrawer.hidden) {
          els.audioDrawer.hidden = true;
          els.btnAudioDrawer.setAttribute('aria-expanded', 'false');
          return;
        }
        if (!els.openingOverlay.classList.contains('is-hidden')) {
          els.openingOverlay.classList.add('is-hidden');
          setBackgroundInert(false);
        }
      } else if (!els.letterModal.hidden) {
        trapFocus(els.letterModal, e);
      } else if (!els.openingOverlay.classList.contains('is-hidden')) {
        trapFocus(els.openingOverlay, e);
      }
    });

    // Instalador PWA
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      state.deferredInstallPrompt = e;
      els.btnInstallApp.hidden = false;
    });

    // Callbacks de audio desacoplados
    AudioEng.setCallbacks({
      onTrackProgress: (info) => {
        if (state.isSeekingTrack || !info.duration) return;
        const pct = Math.max(0, Math.min(100, (info.currentTime / info.duration) * 100));
        els.trackSeekSlider.value = String(pct);
        els.trackTimeLabel.textContent = `${formatTime(info.currentTime)} / ${formatTime(info.duration)}`;
      },
      onTrackStateChange: (info) => {
        syncActiveTrackRowHighlight(info.id, info.playing);
        els.btnTrackPlayPause.textContent = info.playing ? 'Pausar' : 'Reproducir';
        updateAudioUI();
      }
    });

    // Resiliencia bfcache
    window.addEventListener('pagehide', (e) => {
      if (e.persisted) {
        Origami.pauseLoop();
        AudioEng.pauseForBfcache();
      }
    });
    window.addEventListener('pageshow', (e) => {
      if (e.persisted) {
        Origami.resumeLoop();
        AudioEng.resumeAfterBfcache();
      }
    });
  }

  function init() {
    cacheElements();
    loadPrefs();
    loadNotes();
    Origami.init(els.porcelainCanvas);
    renderFigureGrid();
    renderFold();
    renderQuotePills();
    renderQuote();
    renderNoteFilters();
    renderNotes();
    renderSoundscapes();
    bindEvents();
    setBackgroundInert(true);
    setTimeout(() => {
      if (els.btnOpenGift && !els.openingOverlay.classList.contains('is-hidden')) {
        els.btnOpenGift.focus();
      }
    }, 30);
    registerServiceWorker();
    loadGoogleFontsAsync();
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        if (state.view === 'recuerdo') renderCardPreview();
      }).catch(() => {});
    }
    loadMedia().then(() => renderCardPreview());
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
