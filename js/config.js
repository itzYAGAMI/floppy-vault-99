// Tweak difficulty, speedrun rank thresholds, and dossiers here!
window.CONFIG = {
  CANVAS_W: 480,
  CANVAS_H: 360,
  BOOT_DELAY_MS: 1700, // Peaceful desktop time before virus detonates

  DESKTOP_FILES: [
    { name: 'HOMEWORK.TXT', x: 18, y: 20 },
    { name: 'CAT_PIC.JPG', x: 18, y: 82 },
    { name: 'GAMES.ZIP', x: 18, y: 144 },
    { name: 'DIARY.DOC', x: 18, y: 206 },
    { name: 'MIXTAPE.MP3', x: 18, y: 268 }
  ],

  DOSSIERS: {
    idiot: {
      id: 'idiot',
      title: 'IDIOT.EXE',
      year: '2002 • YOUAREANIDIOT',
      desc: 'Infamous prank worm that multiplied bouncing popups when closed. Watch out for fake crowns & bogus antivirus boxes!',
      hint: 'GOAL: Hit the GOLD crown boss 5x! Ignore silver decoys & fake AV.',
      winHits: 5,
      maxWindows: 20,
      stealthSec: 1.5,
      autoSpawnSec: 4.0,
      ranks: { S: 9.5, A: 13.5, B: 18.5 }
    },
    iloveyou: {
      id: 'iloveyou',
      title: 'ILOVEYOU.VBS',
      year: '2000 • LOVE BUG WORM',
      desc: 'Infected 45M PCs in one day. Corrupted files mutate and spit out baby worms—do NOT let them chain-infect!',
      hint: 'GOAL: Swat 25 letters! Mash popups & crack red URGENT envelopes 2x.',
      targetSwats: 30,
      finalWaveAt: 17,
      ranks: { S: 17.5, A: 21.5, B: 26.5 }
    },
    melt: {
      id: 'melt',
      title: 'MELT.SYS',
      year: '1999 • CIH / MEMZ',
      desc: 'Melted CRT buffers into goo, spawned glitch decoys, and hijacked cursors with Windows error trails.',
      hint: 'GOAL: Smash DEGAUSS (Space) to un-melt & stun, then zap the REAL gremlin 3x!',
      winHits: 3,
      degaussCooldownSec: 4.0,
      stunDurationSec: 1.0,
      ranks: { S: 9.8, A: 13.5, B: 18.0 }
    }
  }
};