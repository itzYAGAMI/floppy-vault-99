// Pure Web Audio API 1999 retro synthesizer (zero external audio files needed)
window.SFX = (() => {
  let ctx = null;
  let muted = false;

  function init() {
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      ctx = new AudioCtx();
    }
    if (ctx.state === 'suspended') ctx.resume();
  }

  function tone(freq, duration, type = 'square', vol = 0.08, delay = 0) {
    if (muted) return;
    init();
    const t = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    gain.gain.setValueAtTime(vol, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + duration);
  }

  function noise(duration, vol = 0.08, delay = 0) {
    if (muted) return;
    init();
    const bufferSize = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;

    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const gain = ctx.createGain();
    const t = ctx.currentTime + delay;
    gain.gain.setValueAtTime(vol, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + duration);
    src.connect(gain);
    gain.connect(ctx.destination);
    src.start(t);
  }

  return {
    toggleMute() {
      muted = !muted;
      return muted;
    },
    floppyInsert() {
      tone(140, 0.07, 'sawtooth', 0.12, 0);
      tone(95, 0.09, 'square', 0.1, 0.08);
      noise(0.18, 0.05, 0.14);
      tone(220, 0.06, 'square', 0.05, 0.35);
      tone(260, 0.06, 'square', 0.05, 0.45);
    },
    floppyEject() {
      tone(180, 0.06, 'sawtooth', 0.1, 0);
      tone(110, 0.1, 'triangle', 0.12, 0.06);
    },
    bootChime() {
      tone(392, 0.25, 'triangle', 0.09, 0);
      tone(523, 0.25, 'triangle', 0.09, 0.12);
      tone(659, 0.35, 'triangle', 0.09, 0.24);
      tone(784, 0.45, 'triangle', 0.09, 0.36);
    },
    alertDetonate() {
      tone(880, 0.1, 'sawtooth', 0.1, 0);
      tone(620, 0.1, 'sawtooth', 0.1, 0.11);
      tone(880, 0.15, 'sawtooth', 0.1, 0.22);
    },
    idiotLaugh() {
      tone(540, 0.06, 'square', 0.08, 0);
      tone(700, 0.06, 'square', 0.08, 0.06);
      tone(480, 0.08, 'square', 0.08, 0.12);
      tone(660, 0.07, 'square', 0.08, 0.19);
    },
    popupDing() {
      tone(523, 0.08, 'triangle', 0.11, 0);
      tone(392, 0.14, 'triangle', 0.1, 0.07);
    },
    fakeTrap() {
      tone(190, 0.12, 'sawtooth', 0.13, 0);
      tone(135, 0.18, 'sawtooth', 0.13, 0.1);
    },
    bonk() {
      tone(340, 0.05, 'triangle', 0.14, 0);
      tone(680, 0.07, 'square', 0.08, 0.04);
    },
    armorCrack() {
      tone(190, 0.06, 'square', 0.12, 0);
      noise(0.06, 0.09, 0.02);
      tone(420, 0.05, 'sawtooth', 0.08, 0.05);
    },
    waveAlarm() {
      tone(780, 0.08, 'square', 0.09, 0);
      tone(980, 0.08, 'square', 0.09, 0.09);
      tone(780, 0.08, 'square', 0.09, 0.18);
      tone(1180, 0.14, 'square', 0.1, 0.27);
    },
    hitBoss() {
      tone(660, 0.07, 'square', 0.11, 0);
      tone(990, 0.12, 'square', 0.11, 0.06);
    },
    fileCorrupt() {
      tone(220, 0.12, 'sawtooth', 0.11, 0);
      tone(140, 0.18, 'sawtooth', 0.11, 0.1);
    },
    degauss() {
      if (muted) return;
      init();
      const t = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(115, t);
      osc.frequency.exponentialRampToValueAtTime(48, t + 0.55);
      gain.gain.setValueAtTime(0.22, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.6);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.6);
      noise(0.14, 0.12, 0);
    },
    win() {
      [523, 659, 784, 1046].forEach((f, i) => {
        tone(f, 0.18, 'square', 0.09, i * 0.1);
      });
    },
    crash() {
      tone(300, 0.18, 'sawtooth', 0.14, 0);
      tone(210, 0.22, 'sawtooth', 0.14, 0.18);
      tone(110, 0.45, 'sawtooth', 0.16, 0.4);
      noise(0.35, 0.08, 0.35);
    }
  };
})();