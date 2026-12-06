document.addEventListener('DOMContentLoaded', () => {
  ASSETS.loadAll();

  const stage = document.getElementById('stage');
  const scene = document.getElementById('scene');
  const crtUnit = document.getElementById('crt-unit');
  const driveLed = document.getElementById('drive-led');
  const degaussFlash = document.getElementById('degauss-flash');
  const btnDegauss = document.getElementById('btn-degauss');
  const degaussLed = document.getElementById('degauss-led');
  const btnEject = document.getElementById('btn-eject');
  const btnMute = document.getElementById('btn-mute');
  const floppies = document.querySelectorAll('.floppy');
  const purgedCountEl = document.getElementById('purged-count');
  const deskTrophy = document.getElementById('desk-trophy');

  const stickyTitle = document.getElementById('sticky-title');
  const stickyYear = document.getElementById('sticky-year');
  const stickyBody = document.getElementById('sticky-body');
  const stickyHint = document.getElementById('sticky-hint');

  // Persist speedrun records & purged disks in localStorage
  const STORAGE_KEY = 'floppy_vault_99_records_v2';
  let records = {};
  try {
    records = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
  } catch (_) {
    records = {};
  }

  function saveRecords() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
    } catch (_) {}
  }

  function computeRank(virusId, timeSec) {
    const r = CONFIG.DOSSIERS[virusId].ranks;
    if (timeSec <= r.S) return 'S';
    if (timeSec <= r.A) return 'A';
    if (timeSec <= r.B) return 'B';
    return 'C';
  }

  const state = {
    mode: 'desk', // 'desk' | 'inserting' | 'boot' | 'peaceful' | 'playing' | 'result'
    currentVirusId: null,
    activeVirus: null,
    files: [],
    modeTimer: 0,
    playTime: 0,
    degaussCooldown: 0,
    result: null,

    finish(won, title, subtitle) {
      this.mode = 'result';
      CRTScreen.canvas.style.cursor = 'crosshair';
      driveLed.classList.remove('busy');
      btnDegauss.classList.remove('urgent');

      let rank = null;
      let isNewBest = false;

      if (won) {
        SFX.win();
        rank = computeRank(this.currentVirusId, this.playTime);
        const prev = records[this.currentVirusId];
        if (!prev || this.playTime < prev.time) {
          records[this.currentVirusId] = { time: this.playTime, rank };
          isNewBest = true;
          saveRecords();
        }
        updatePurgedUI();
        setStickyNote(CONFIG.DOSSIERS[this.currentVirusId]);
      } else {
        SFX.crash();
      }

      this.result = {
        won,
        title,
        subtitle,
        timeSec: this.playTime,
        rank,
        isNewBest
      };
    }
  };

  function resetFiles() {
    state.files = CONFIG.DESKTOP_FILES.map((f) => ({ ...f, corrupted: false }));
  }

  const stickyNote = document.getElementById('sticky-note');

  function updatePurgedUI() {
    const purgedCount = Object.keys(records).length;
    purgedCountEl.textContent = purgedCount;
    floppies.forEach((el) => {
      const rec = records[el.dataset.virus];
      if (rec) {
        el.classList.add('purged');
        const stamp = el.querySelector('.purged-stamp');
        if (stamp) stamp.textContent = `RANK ${rec.rank} • ${rec.time.toFixed(1)}s`;
      }
    });
  }

  function setStickyNote(dossier) {
    if (!dossier) {
      stickyNote.classList.remove('visible');
      return;
    }
    stickyTitle.textContent = dossier.title;
    stickyYear.textContent = dossier.year;
    stickyBody.textContent = dossier.desc;

    const rec = records[dossier.id];
    const bestLine = rec
      ? `<br><span style="color:#5ef29b;">★ BEST: ${rec.time.toFixed(2)}s [RANK ${rec.rank}]</span>`
      : '<br><span style="color:#ff8787;">STATUS: UNPURGED</span>';
    stickyHint.innerHTML = `${dossier.hint}${bestLine}`;
    stickyNote.classList.add('visible');
  }

  // Responsive 1280x720 stage fitter
  function fitStage() {
    const scale = Math.min(window.innerWidth / 1280, window.innerHeight / 720);
    stage.style.transform = `scale(${scale})`;
  }
  window.addEventListener('resize', fitStage);

  // ---------------- FULLSCREEN + POWER-ON GATE ----------------
  const powerOverlay = document.getElementById('power-overlay');
  const btnFullscreen = document.getElementById('btn-fullscreen');

  function enterFullscreen() {
    const el = document.documentElement;
    if (!document.fullscreenElement) {
      const req = el.requestFullscreen || el.webkitRequestFullscreen;
      if (req) req.call(el).catch(() => {});
    }
  }

  function toggleFullscreen() {
    if (!document.fullscreenElement) {
      enterFullscreen();
    } else if (document.exitFullscreen) {
      document.exitFullscreen().catch(() => {});
    }
  }

  function updateFullscreenUI() {
    btnFullscreen.textContent = document.fullscreenElement ? '⛶ EXIT FS' : '⛶ FULLSCREEN';
    // Re-fit stage slightly after browser finishes fullscreen transition
    fitStage();
    setTimeout(fitStage, 120);
  }

  powerOverlay.addEventListener('click', () => {
    enterFullscreen();
    SFX.bootChime();
    powerOverlay.classList.add('hidden');
  });

  btnFullscreen.addEventListener('click', toggleFullscreen);
  document.addEventListener('fullscreenchange', updateFullscreenUI);
  document.addEventListener('webkitfullscreenchange', updateFullscreenUI);

  fitStage();
  updatePurgedUI();
  setStickyNote(null);

  // ---------------- FLOPPY INTERACTIONS ----------------
  floppies.forEach((el) => {
    const virusId = el.dataset.virus;

    el.addEventListener('mouseenter', () => {
      if (state.mode === 'desk') setStickyNote(CONFIG.DOSSIERS[virusId]);
    });

    el.addEventListener('mouseleave', () => {
      if (state.mode === 'desk') setStickyNote(null);
    });

    el.addEventListener('click', () => {
      if (state.mode !== 'desk') return;
      insertFloppy(el, virusId);
    });
  });

  function insertFloppy(floppyEl, virusId) {
    state.mode = 'inserting';
    state.currentVirusId = virusId;
    setStickyNote(CONFIG.DOSSIERS[virusId]);
    SFX.floppyInsert();

    const slotRect = document.getElementById('floppy-slot').getBoundingClientRect();
    const flopRect = floppyEl.getBoundingClientRect();
    const stageScale = Math.min(window.innerWidth / 1280, window.innerHeight / 720);
    const dx = (slotRect.left + slotRect.width / 2 - (flopRect.left + flopRect.width / 2)) / stageScale;
    const dy = (slotRect.top - flopRect.top) / stageScale;

    floppies.forEach((f) => {
      if (f !== floppyEl) f.classList.add('disabled');
    });

    floppyEl.classList.add('inserting');
    floppyEl.style.transform = `translate(${dx}px, ${dy}px) scale(0.55) rotateX(60deg)`;
    driveLed.classList.add('busy');

    setTimeout(() => {
      scene.classList.add('zoomed');
      startBootSequence();
    }, 620);
  }

  function startBootSequence() {
    resetFiles();
    CRTScreen.canvas.style.cursor = 'crosshair';
    state.mode = 'boot';
    state.modeTimer = 0;
    state.playTime = 0;
    state.activeVirus = null;
    state.result = null;
    state.degaussCooldown = 0;
    degaussLed.classList.remove('cooldown');
  }

  function ejectFloppy() {
    if (state.mode === 'desk' || state.mode === 'inserting') return;
    SFX.floppyEject();
    CRTScreen.canvas.style.cursor = 'crosshair';
    state.mode = 'desk';
    state.currentVirusId = null;
    state.activeVirus = null;
    driveLed.classList.remove('busy');
    btnDegauss.classList.remove('urgent');
    scene.classList.remove('zoomed');

    floppies.forEach((f) => {
      f.classList.remove('inserting', 'disabled');
      f.style.transform = '';
    });
    setStickyNote(null);
  }

  // ---------------- PHYSICAL BEZEL BUTTONS ----------------
  function triggerDegauss() {
    if (state.degaussCooldown > 0) return;

    SFX.degauss();
    state.degaussCooldown = CONFIG.DOSSIERS.melt.degaussCooldownSec;
    degaussLed.classList.add('cooldown');

    crtUnit.classList.remove('shaking');
    void crtUnit.offsetWidth;
    crtUnit.classList.add('shaking');

    degaussFlash.classList.remove('active');
    void degaussFlash.offsetWidth;
    degaussFlash.classList.add('active');

    if (state.mode === 'playing' && state.activeVirus && state.activeVirus.onDegauss) {
      state.activeVirus.onDegauss();
    }
  }

  btnDegauss.addEventListener('click', triggerDegauss);
  btnEject.addEventListener('click', ejectFloppy);

  btnMute.addEventListener('click', () => {
    const muted = SFX.toggleMute();
    btnMute.textContent = muted ? '🔇 SFX: OFF' : '🔊 SFX: ON';
  });

  window.addEventListener('keydown', (e) => {
    if (e.code === 'Space' && state.mode !== 'desk') {
      e.preventDefault();
      triggerDegauss();
    } else if (e.code === 'Escape' && state.mode !== 'desk') {
      ejectFloppy();
    } else if (e.code === 'KeyF') {
      toggleFullscreen();
    }
  });

  // ---------------- CANVAS POINTER EVENTS ----------------
  function getCanvasCoords(e) {
    const rect = CRTScreen.canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * CRTScreen.W,
      y: ((e.clientY - rect.top) / rect.height) * CRTScreen.H
    };
  }

  CRTScreen.canvas.addEventListener('mousemove', (e) => {
    if (state.mode === 'playing' && state.activeVirus && state.activeVirus.onMouseMove) {
      const p = getCanvasCoords(e);
      state.activeVirus.onMouseMove(p.x, p.y);
    }
  });

  CRTScreen.canvas.addEventListener('mousedown', (e) => {
    const p = getCanvasCoords(e);
    if (state.mode === 'playing' && state.activeVirus && state.activeVirus.onClick) {
      state.activeVirus.onClick(p.x, p.y, state);
    } else if (state.mode === 'result') {
      if (state.result.won) {
        ejectFloppy();
      } else {
        startBootSequence();
      }
    }
  });

  // ---------------- MAIN 60 FPS LOOP ----------------
  let lastTime = performance.now();

  function tick(now) {
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;

    if (state.degaussCooldown > 0) {
      state.degaussCooldown -= dt;
      if (state.degaussCooldown <= 0) {
        state.degaussCooldown = 0;
        degaussLed.classList.remove('cooldown');
      }
    }

    if (state.mode === 'desk' || state.mode === 'inserting') {
      CRTScreen.drawStandby(now / 1000);
    } else if (state.mode === 'boot') {
      state.modeTimer += dt;
      CRTScreen.drawBoot(state.currentVirusId, state.modeTimer / 0.85);
      if (state.modeTimer >= 0.9) {
        state.mode = 'peaceful';
        state.modeTimer = 0;
        SFX.bootChime();
      }
    } else if (state.mode === 'peaceful') {
      state.modeTimer += dt;
      CRTScreen.drawCozyDesktop(state.files);
      if (state.modeTimer >= CONFIG.BOOT_DELAY_MS / 1000) {
        state.mode = 'playing';
        state.playTime = 0;
        state.activeVirus = VIRUSES.create(state.currentVirusId);
        SFX.alertDetonate();
      }
    } else if (state.mode === 'playing' && state.activeVirus) {
      state.playTime += dt;
      state.activeVirus.update(dt, state);
      if (state.mode === 'playing') {
        state.activeVirus.render(CRTScreen.ctx, state.files, state);

        const urgent =
          state.activeVirus.needsDegaussAlert &&
          state.activeVirus.needsDegaussAlert() &&
          state.degaussCooldown <= 0;
        btnDegauss.classList.toggle('urgent', !!urgent);
      }
    } else if (state.mode === 'result' && state.result) {
      CRTScreen.drawResultOverlay(state.result);
    }

    requestAnimationFrame(tick);
  }

  requestAnimationFrame(tick);
});