// All 3 upgraded, chaotic 1999 virus minigames!
window.VIRUSES = (() => {
  const W = CONFIG.CANVAS_W;
  const H = CONFIG.CANVAS_H;

  function drawHud(ctx, text, color = '#ffe066', width = 220) {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.82)';
    ctx.fillRect(W - width - 8, 8, width, 26);
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.strokeRect(W - width - 8, 8, width, 26);
    ctx.fillStyle = color;
    ctx.font = 'bold 18px "VT323", monospace';
    ctx.textAlign = 'right';
    ctx.fillText(text, W - 16, 26);
    ctx.textAlign = 'left';
  }

  // =========================================================
  // DISK 1: IDIOT.EXE (Shell Game, Fake Crown, Fake AV Bait!)
  // =========================================================
  function createIdiot() {
    const cfg = CONFIG.DOSSIERS.idiot;
    const windows = [];
    const popupsText = [];
    let bossHits = 0;
    let flashTimer = 0;
    let stealthTimer = 0;
    let autoSpawnTimer = cfg.autoSpawnSec;
    let fakeAv = null;
    let fakeAvCooldown = 6.5;

    function spawnWindow(isBoss = false, speedMult = 1, nearX = null, nearY = null) {
      const w = isBoss ? 88 : 82;
      const h = isBoss ? 68 : 62;
      const angle = Math.random() * Math.PI * 2;
      const speed = (isBoss ? 128 : 96) * speedMult;
      const x = nearX !== null
        ? Math.max(10, Math.min(W - w - 10, nearX + (Math.random() - 0.5) * 60))
        : 60 + Math.random() * (W - w - 80);
      const y = nearY !== null
        ? Math.max(30, Math.min(H - h - 40, nearY + (Math.random() - 0.5) * 60))
        : 32 + Math.random() * (H - h - 70);

      windows.push({
        x, y, w, h,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        isBoss,
        isDecoy: false,
        hitFlash: 0
      });
    }

    function assignDecoyCrown() {
      windows.forEach((w) => { w.isDecoy = false; });
      const normals = windows.filter((w) => !w.isBoss);
      if (normals.length > 0) {
        normals[Math.floor(Math.random() * normals.length)].isDecoy = true;
      }
    }

    function spawnFakeAv() {
      SFX.popupDing();
      fakeAv = {
        x: 115 + Math.random() * 80,
        y: 80 + Math.random() * 75,
        w: 224,
        h: 112,
        life: 6.5
      };
    }

    // Start with 5 clones + 1 Boss (mixed into array for natural layering)
    for (let i = 0; i < 3; i++) spawnWindow(false, 1);
    spawnWindow(true, 1);
    for (let i = 0; i < 2; i++) spawnWindow(false, 1.05);
    assignDecoyCrown();

    return {
      id: 'idiot',
      update(dt, state) {
        flashTimer += dt;
        if (stealthTimer > 0) stealthTimer = Math.max(0, stealthTimer - dt);

        // Auto-replication pressure: boss drops a clone every 4s!
        autoSpawnTimer -= dt;
        if (autoSpawnTimer <= 0) {
          autoSpawnTimer = Math.max(2.7, cfg.autoSpawnSec - bossHits * 0.25);
          const boss = windows.find((w) => w.isBoss);
          if (boss) {
            spawnWindow(false, 1 + bossHits * 0.08, boss.x, boss.y);
            popupsText.push({ x: boss.x, y: boss.y, text: '+1 CLONE', color: '#ffa94d', life: 0.7 });
          }
        }

        // Fake "Antivirus 99" bait popup
        if (fakeAv) {
          fakeAv.life -= dt;
          if (fakeAv.life <= 0) fakeAv = null;
        } else {
          fakeAvCooldown -= dt;
          if (fakeAvCooldown <= 0) {
            spawnFakeAv();
            fakeAvCooldown = 8.5;
          }
        }

        windows.forEach((win) => {
          win.x += win.vx * dt;
          win.y += win.vy * dt;
          if (win.hitFlash > 0) win.hitFlash -= dt;

          if (win.x < 0) { win.x = 0; win.vx = Math.abs(win.vx); }
          if (win.x + win.w > W) { win.x = W - win.w; win.vx = -Math.abs(win.vx); }
          if (win.y < 0) { win.y = 0; win.vy = Math.abs(win.vy); }
          if (win.y + win.h > H - 28) { win.y = H - 28 - win.h; win.vy = -Math.abs(win.vy); }
        });

        for (let i = popupsText.length - 1; i >= 0; i--) {
          popupsText[i].y -= 38 * dt;
          popupsText[i].life -= dt;
          if (popupsText[i].life <= 0) popupsText.splice(i, 1);
        }

        if (windows.length >= cfg.maxWindows) {
          state.finish(false, 'RAM OVERFLOW!', 'IDIOT.EXE filled the screen with 20 bouncing clones.');
        }
      },

      render(ctx, filesState, state) {
        const status = stealthTimer > 0
          ? 'BOSS HIDING CROWN... WATCH CLOSELY!'
          : `CLONES: ${windows.length}/${cfg.maxWindows} | HIT GOLD CROWN!`;
        CRTScreen.drawCozyDesktop(filesState, status, state.playTime);

        const invert = Math.floor(flashTimer * 4) % 2 === 0;
        const faceImg = ASSETS.get('idiot-face');

        // Natural z-order! Clones can pass right over the Boss!
        windows.forEach((win) => {
          const bossRevealed = win.isBoss && stealthTimer <= 0;
          const bg = win.hitFlash > 0 ? '#5ef29b' : (invert ? '#111111' : '#ffffff');
          const fg = invert ? '#ffffff' : '#111111';

          ctx.fillStyle = bg;
          ctx.fillRect(win.x, win.y, win.w, win.h);
          ctx.strokeStyle = bossRevealed ? '#ff3b3b' : '#444';
          ctx.lineWidth = bossRevealed ? 3 : 2;
          ctx.strokeRect(win.x, win.y, win.w, win.h);

          // Title bar
          ctx.fillStyle = bossRevealed ? '#c92a2a' : (win.isDecoy ? '#5a3d7a' : '#1c3d8a');
          ctx.fillRect(win.x, win.y, win.w, 15);
          ctx.fillStyle = '#fff';
          ctx.font = 'bold 11px monospace';
          const title = bossRevealed ? 'BOSS.EXE' : (win.isDecoy ? 'B0SS.EXE' : 'IDIOT.EXE');
          ctx.fillText(title, win.x + 4, win.y + 11);

          // Red X trap
          ctx.fillStyle = '#e03131';
          ctx.fillRect(win.x + win.w - 13, win.y + 2, 11, 11);
          ctx.fillStyle = '#fff';
          ctx.fillText('x', win.x + win.w - 10, win.y + 11);

          if (faceImg) {
            ctx.drawImage(faceImg, win.x + win.w / 2 - 18, win.y + 19, 36, 36);
          } else {
            ctx.fillStyle = fg;
            ctx.font = 'bold 20px monospace';
            ctx.textAlign = 'center';
            ctx.fillText(':D', win.x + win.w / 2, win.y + 42);
            ctx.font = '10px monospace';
            ctx.fillText('u r an idiot', win.x + win.w / 2, win.y + 56);
            ctx.textAlign = 'left';
          }

          // Real GOLD Crown (hidden during 1.5s stealth shuffle!)
          if (bossRevealed) {
            const cx = win.x + win.w / 2;
            const cy = win.y - 2;
            ctx.fillStyle = '#ffd43b';
            ctx.fillRect(cx - 14, cy - 10, 28, 10);
            ctx.fillRect(cx - 14, cy - 15, 6, 6);
            ctx.fillRect(cx - 3, cy - 17, 6, 8);
            ctx.fillRect(cx + 8, cy - 15, 6, 6);
            ctx.fillStyle = '#ff3b3b';
            ctx.fillRect(cx - 2, cy - 8, 4, 4);
          }

          // Fake Glitchy SILVER Crown Bait!
          if (win.isDecoy) {
            const cx = win.x + win.w / 2 + (Math.sin(flashTimer * 40) > 0.6 ? 2 : 0);
            const cy = win.y - 2;
            ctx.fillStyle = Math.floor(flashTimer * 10) % 2 === 0 ? '#ced4da' : '#66d9e8';
            ctx.fillRect(cx - 13, cy - 9, 26, 9);
            ctx.fillRect(cx - 13, cy - 14, 5, 5);
            ctx.fillRect(cx - 2, cy - 15, 5, 6);
            ctx.fillRect(cx + 8, cy - 14, 5, 5);
          }
        });

        // Draw Fake Antivirus 99 Bait Popup on top
        if (fakeAv) {
          const av = fakeAv;
          ctx.fillStyle = '#d4d0c8';
          ctx.fillRect(av.x, av.y, av.w, av.h);
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 2;
          ctx.strokeRect(av.x, av.y, av.w, av.h);
          ctx.strokeStyle = '#404040';
          ctx.strokeRect(av.x + 2, av.y + 2, av.w - 4, av.h - 4);

          ctx.fillStyle = '#0a246a';
          ctx.fillRect(av.x + 4, av.y + 4, av.w - 8, 18);
          ctx.fillStyle = '#fff';
          ctx.font = 'bold 12px monospace';
          ctx.fillText('ANTIVIRUS 99 SHIELD', av.x + 10, av.y + 17);

          // Tiny safe close X
          ctx.fillStyle = '#c0c0c0';
          ctx.fillRect(av.x + av.w - 20, av.y + 6, 14, 14);
          ctx.fillStyle = '#111';
          ctx.fillText('x', av.x + av.w - 16, av.y + 16);

          ctx.fillStyle = '#111';
          ctx.font = 'bold 16px "VT323", monospace';
          ctx.fillText('! VIRUS DETECTED !', av.x + 56, av.y + 44);
          ctx.font = '15px "VT323", monospace';
          ctx.fillText('Click OK to delete all clones!', av.x + 26, av.y + 63);

          // Tempting shiny [OK] trap button
          ctx.fillStyle = '#2b8a3e';
          ctx.fillRect(av.x + 58, av.y + 74, 108, 26);
          ctx.strokeStyle = '#111';
          ctx.strokeRect(av.x + 58, av.y + 74, 108, 26);
          ctx.fillStyle = '#fff';
          ctx.font = 'bold 16px "VT323", monospace';
          ctx.fillText('[ OK - CLEAN ]', av.x + 70, av.y + 92);
        }

        popupsText.forEach((p) => {
          ctx.fillStyle = p.color;
          ctx.font = 'bold 17px "VT323", monospace';
          ctx.fillText(p.text, p.x, p.y);
        });

        drawHud(ctx, `GOLD BOSS: ${bossHits} / ${cfg.winHits}`, '#ffd43b', 180);
      },

      onClick(x, y, state) {
        // 1. Check Fake Antivirus popup first
        if (fakeAv && x >= fakeAv.x && x <= fakeAv.x + fakeAv.w && y >= fakeAv.y && y <= fakeAv.y + fakeAv.h) {
          // Tiny safe X button in top-right corner
          if (x >= fakeAv.x + fakeAv.w - 24 && y <= fakeAv.y + 24) {
            SFX.bonk();
            popupsText.push({ x, y, text: 'NICE DODGE!', color: '#5ef29b', life: 0.8 });
            fakeAv = null;
            return;
          }
          // Clicking anywhere else / [OK] triggers the bait trap!
          SFX.fakeTrap();
          SFX.idiotLaugh();
          popupsText.push({ x: fakeAv.x + 30, y: fakeAv.y + 30, text: 'HAHA! FAKE AV! +3!', color: '#ff4d4d', life: 1.1 });
          for (let k = 0; k < 3; k++) spawnWindow(false, 1.2, fakeAv.x + 80, fakeAv.y + 40);
          fakeAv = null;
          return;
        }

        // 2. Check windows in reverse render order (topmost visible window gets clicked!)
        for (let i = windows.length - 1; i >= 0; i--) {
          const win = windows[i];
          if (x >= win.x && x <= win.x + win.w && y >= win.y && y <= win.y + win.h) {
            if (win.isBoss) {
              bossHits++;
              SFX.hitBoss();
              win.hitFlash = 0.25;
              popupsText.push({ x, y, text: `BOSS HIT ${bossHits}/${cfg.winHits}!`, color: '#5ef29b', life: 0.9 });

              if (bossHits >= cfg.winHits) {
                state.finish(true, 'IDIOT.EXE TERMINATED!', 'You survived the shell game, decoys, and fake antivirus.');
                return;
              }

              // Shell Game: teleport boss, spawn 2 clones at old spot, hide crown 1.5s, shuffle z-order!
              const oldX = win.x;
              const oldY = win.y;
              win.x = 50 + Math.random() * (W - win.w - 70);
              win.y = 30 + Math.random() * (H - win.h - 70);
              const spd = Math.min(230, Math.hypot(win.vx, win.vy) * 1.12);
              const ang = Math.random() * Math.PI * 2;
              win.vx = Math.cos(ang) * spd;
              win.vy = Math.sin(ang) * spd;

              stealthTimer = cfg.stealthSec;
              spawnWindow(false, 1.12 + bossHits * 0.05, oldX, oldY);
              spawnWindow(false, 1.18 + bossHits * 0.05, oldX, oldY);

              // Re-insert boss into middle of stack so clones naturally overlap it
              windows.splice(i, 1);
              const midIdx = Math.floor(windows.length * 0.45);
              windows.splice(midIdx, 0, win);

              assignDecoyCrown();
            } else {
              // Trap: normal clone or fake silver decoy!
              SFX.idiotLaugh();
              const msg = win.isDecoy ? 'FAKE CROWN! +2!' : 'HAHAHA +2!';
              popupsText.push({ x, y, text: msg, color: '#ff5d5d', life: 0.9 });
              spawnWindow(false, 1.18, win.x, win.y);
              spawnWindow(false, 1.24, win.x, win.y);
            }
            return;
          }
        }
      }
    };
  }

  // =========================================================
  // DISK 2: ILOVEYOU.VBS (Chain Infection, Armored & Spam!)
  // =========================================================
  function createILoveYou() {
    const cfg = CONFIG.DOSSIERS.iloveyou;
    const bugs = [];
    const swats = [];
    let spawnTimer = 0.25;
    let swatted = 0;
    let finalWaveTriggered = false;
    let spamPopup = null;
    let spamCooldown = 6.5;

    // Track per-file chain-infection spawner timers
    const fileInfectTimers = new Array(CONFIG.DESKTOP_FILES.length).fill(3.2);

    function pickAliveTarget(filesState) {
      const alive = filesState.filter((f) => !f.corrupted);
      if (!alive.length) return null;
      return alive[Math.floor(Math.random() * alive.length)];
    }

    function spawnBug(filesState, forceType = null, originX = null, originY = null) {
      const target = pickAliveTarget(filesState);
      if (!target) return;

      const isFinal = swatted >= cfg.finalWaveAt;
      let type = forceType;
      if (!type) {
        const r = Math.random();
        if (swatted >= 4 && r < (isFinal ? 0.3 : 0.22)) type = 'armored';
        else type = 'normal';
      }

      // Spawn from Right, Top, or Bottom edges (away from left-side files)
      let x = originX;
      let y = originY;
      if (x === null || y === null) {
        const edge = Math.random();
        if (edge < 0.55) {
          x = W + 18;
          y = 26 + Math.random() * (H - 80);
        } else if (edge < 0.78) {
          x = 140 + Math.random() * (W - 150);
          y = -24;
        } else {
          x = 140 + Math.random() * (W - 150);
          y = H - 14;
        }
      }

      const baseSpd = isFinal ? 95 : 74 + swatted * 1.8;
      const spec = {
        normal:  { w: 52, h: 37, hp: 1, speed: baseSpd + Math.random() * 30, amp: 2.2 },
        armored: { w: 48, h: 34, hp: 2, speed: baseSpd * 0.76 + Math.random() * 14, amp: 0.9 },
        baby:    { w: 26, h: 18, hp: 1, speed: baseSpd * 1.38 + Math.random() * 24, amp: 3.1 }
      }[type];

      bugs.push({
        type,
        x, y,
        w: spec.w,
        h: spec.h,
        hp: spec.hp,
        maxHp: spec.hp,
        speed: spec.speed,
        amp: spec.amp,
        target,
        chewing: 0,
        wobble: Math.random() * 6
      });
    }

    function spawnSpamPopup() {
      SFX.popupDing();
      spamPopup = {
        x: 135 + Math.random() * 90,
        y: 78 + Math.random() * 80,
        w: 204,
        h: 108,
        clicksLeft: 3,
        shake: 0
      };
    }

    return {
      id: 'iloveyou',
      update(dt, state) {
        const files = state.files;
        const isFinal = swatted >= cfg.finalWaveAt;

        if (isFinal && !finalWaveTriggered) {
          finalWaveTriggered = true;
          SFX.waveAlarm();
          // Immediate burst for final wave!
          spawnBug(files, 'normal');
          spawnBug(files, 'armored');
        }

        // Main wave spawner
        spawnTimer -= dt;
        if (spawnTimer <= 0) {
          spawnBug(files);
          if (isFinal && Math.random() < 0.45) spawnBug(files, 'baby');
          spawnTimer = isFinal
            ? 0.46
            : Math.max(0.55, 1.02 - swatted * 0.022);
        }

        // CHAIN INFECTION: Corrupted files spit out baby worms!
        files.forEach((f, idx) => {
          if (f.corrupted) {
            fileInfectTimers[idx] -= dt;
            if (fileInfectTimers[idx] <= 0) {
              fileInfectTimers[idx] = 3.4;
              if (bugs.length < 18) {
                spawnBug(files, 'baby', f.x + 36, f.y + 10);
              }
            }
          }
        });

        // Blocking "DO YOU LOVE ME?" Spam Popups
        if (spamPopup) {
          if (spamPopup.shake > 0) spamPopup.shake -= dt;
        } else {
          spamCooldown -= dt;
          if (spamCooldown <= 0) {
            spawnSpamPopup();
            spamCooldown = isFinal ? 6.5 : 8.2;
          }
        }

        // Move bugs in sine-wave zigzags toward files
        for (let i = bugs.length - 1; i >= 0; i--) {
          const b = bugs[i];
          b.wobble += dt * 9;

          if (b.target.corrupted) {
            const next = pickAliveTarget(files);
            if (!next) break;
            b.target = next;
            b.chewing = 0;
          }

          const tx = b.target.x + 14;
          const ty = b.target.y + 8;
          const dx = tx - b.x;
          const dy = ty - b.y;
          const dist = Math.hypot(dx, dy);

          if (dist > 14) {
            const nx = dx / dist;
            const ny = dy / dist;
            // Perpendicular zigzag wave
            const wave = Math.sin(b.wobble) * b.amp;
            b.x += (nx * b.speed - ny * wave * 18) * dt;
            b.y += (ny * b.speed + nx * wave * 18) * dt;
          } else {
            b.chewing += dt;
            if (b.chewing >= 1.2) {
              b.target.corrupted = true;
              SFX.fileCorrupt();
              bugs.splice(i, 1);
            }
          }
        }

        for (let i = swats.length - 1; i >= 0; i--) {
          swats[i].life -= dt;
          if (swats[i].life <= 0) swats.splice(i, 1);
        }

        const aliveCount = files.filter((f) => !f.corrupted).length;
        if (aliveCount === 0) {
          state.finish(false, 'TOTAL CHAIN INFECTION!', 'Your corrupted files multiplied ILOVEYOU.VBS across the drive.');
        }
      },

      render(ctx, filesState, state) {
        const aliveCount = filesState.filter((f) => !f.corrupted).length;
        const isFinal = swatted >= cfg.finalWaveAt;
        const banner = isFinal
          ? '!!! FINAL SPAM WAVE — HOLD ON !!!'
          : `FILES SAFE: ${aliveCount}/5 | CHAIN INFECTION ACTIVE!`;

        CRTScreen.drawCozyDesktop(filesState, banner, state.playTime);

        // Pulsing red alert border during Final Spam Wave
        if (isFinal && Math.floor(state.playTime * 8) % 2 === 0) {
          ctx.strokeStyle = 'rgba(255, 45, 95, 0.75)';
          ctx.lineWidth = 6;
          ctx.strokeRect(3, 3, W - 6, H - 34);
        }

        const letterImg = ASSETS.get('love-letter');

        bugs.forEach((b) => {
          const flap = Math.sin(b.wobble * 1.6) * 4;

          if (b.type === 'armored') {
            // Chonky Red URGENT Armored Envelope
            ctx.fillStyle = b.hp === 2 ? '#c92a2a' : '#ff6b6b';
            ctx.fillRect(b.x, b.y, b.w, b.h);
            ctx.strokeStyle = '#ffd43b';
            ctx.lineWidth = 3;
            ctx.strokeRect(b.x, b.y, b.w, b.h);

            ctx.fillStyle = '#fff';
            ctx.font = 'bold 11px monospace';
            ctx.fillText(b.hp === 2 ? 'URGENT' : 'CRACK!', b.x + 4, b.y + 18);

            // Crack line if hit once
            if (b.hp === 1) {
              ctx.strokeStyle = '#111';
              ctx.lineWidth = 2;
              ctx.beginPath();
              ctx.moveTo(b.x + 12, b.y);
              ctx.lineTo(b.x + 26, b.y + 18);
              ctx.lineTo(b.x + 18, b.y + b.h);
              ctx.stroke();
            }
          } else if (letterImg && b.type === 'normal') {
            ctx.drawImage(letterImg, b.x, b.y + flap * 0.4, b.w, b.h);
          } else {
            // Normal Pink Envelope or Tiny Baby Worm
            ctx.fillStyle = '#fff0f6';
            ctx.fillRect(b.x - 6, b.y + 3 + flap, 8, 6);
            ctx.fillRect(b.x + b.w - 2, b.y + 3 - flap, 8, 6);

            ctx.fillStyle = b.type === 'baby' ? '#ff2a70' : '#ff6ba9';
            ctx.fillRect(b.x, b.y, b.w, b.h);
            ctx.strokeStyle = '#5c0c2c';
            ctx.lineWidth = 2;
            ctx.strokeRect(b.x, b.y, b.w, b.h);

            ctx.beginPath();
            ctx.moveTo(b.x, b.y);
            ctx.lineTo(b.x + b.w / 2, b.y + b.h * 0.55);
            ctx.lineTo(b.x + b.w, b.y);
            ctx.stroke();
          }

          if (b.chewing > 0) {
            ctx.fillStyle = '#ff1744';
            ctx.fillRect(b.x, b.y - 7, b.w * (b.chewing / 1.2), 5);
          }
        });

        // Blocking "DO YOU LOVE ME?" Spam Popup
        if (spamPopup) {
          const sp = spamPopup;
          const ox = sp.shake > 0 ? (Math.random() - 0.5) * 10 : 0;
          const oy = sp.shake > 0 ? (Math.random() - 0.5) * 10 : 0;
          const px = sp.x + ox;
          const py = sp.y + oy;

          ctx.fillStyle = '#ffe3ec';
          ctx.fillRect(px, py, sp.w, sp.h);
          ctx.strokeStyle = '#a61e4d';
          ctx.lineWidth = 3;
          ctx.strokeRect(px, py, sp.w, sp.h);

          ctx.fillStyle = '#d6336c';
          ctx.fillRect(px, py, sp.w, 20);
          ctx.fillStyle = '#fff';
          ctx.font = 'bold 12px monospace';
          ctx.fillText(`LOVE_POPUP.VBS (${sp.clicksLeft}x)`, px + 8, py + 14);

          ctx.fillStyle = '#4a0c23';
          ctx.font = 'bold 20px "VT323", monospace';
          ctx.fillText('DO YOU LOVE ME?? <3', px + 26, py + 50);

          // Twin [YES] buttons to mash!
          ctx.fillStyle = '#ff6ba9';
          ctx.fillRect(px + 18, py + 64, 76, 28);
          ctx.fillRect(px + 110, py + 64, 76, 28);
          ctx.strokeStyle = '#4a0c23';
          ctx.lineWidth = 2;
          ctx.strokeRect(px + 18, py + 64, 76, 28);
          ctx.strokeRect(px + 110, py + 64, 76, 28);

          ctx.fillStyle = '#fff';
          ctx.font = 'bold 18px "VT323", monospace';
          ctx.fillText('[ YES ]', px + 34, py + 84);
          ctx.fillText('[ YES! ]', px + 122, py + 84);
        }

        // Swat rings & text
        swats.forEach((s) => {
          ctx.strokeStyle = s.color;
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(s.x, s.y, (0.34 - s.life) * 75 + 8, 0, Math.PI * 2);
          ctx.stroke();
          if (s.label) {
            ctx.fillStyle = s.color;
            ctx.font = 'bold 16px "VT323", monospace';
            ctx.fillText(s.label, s.x - 18, s.y - 12);
          }
        });

        drawHud(ctx, `SWATTED: ${swatted} / ${cfg.targetSwats}`, isFinal ? '#ff4d6d' : '#ff85b3', 190);
      },

      onClick(x, y, state) {
        // 1. Mash blocking spam popup first!
        if (
          spamPopup &&
          x >= spamPopup.x && x <= spamPopup.x + spamPopup.w &&
          y >= spamPopup.y && y <= spamPopup.y + spamPopup.h
        ) {
          spamPopup.clicksLeft--;
          spamPopup.shake = 0.16;
          SFX.bonk();
          if (spamPopup.clicksLeft <= 0) {
            swats.push({ x, y, color: '#5ef29b', label: 'SMASHED!', life: 0.34 });
            spamPopup = null;
          } else {
            swats.push({ x, y, color: '#ffd43b', label: 'MASH!', life: 0.25 });
          }
          return;
        }

        // 2. Swat envelopes (generous +12px hitbox)
        let hitAny = false;
        for (let i = bugs.length - 1; i >= 0; i--) {
          const b = bugs[i];
          if (x >= b.x - 12 && x <= b.x + b.w + 12 && y >= b.y - 12 && y <= b.y + b.h + 12) {
            hitAny = true;
            if (b.hp > 1) {
              b.hp--;
              b.x = Math.min(W - b.w, b.x + 28); // Knockback
              SFX.armorCrack();
              // Armored crack splits out 1 fast baby envelope!
              spawnBug(state.files, 'baby', b.x, b.y);
              swats.push({ x, y, color: '#ffd43b', label: 'CRACK!', life: 0.34 });
            } else {
              bugs.splice(i, 1);
              swatted++;
              SFX.bonk();
              swats.push({ x, y, color: '#5ef29b', label: 'BONK!', life: 0.34 });
            }
            break;
          }
        }

        if (!hitAny) {
          swats.push({ x, y, color: '#ffffff', label: '', life: 0.26 });
        }

        if (swatted >= cfg.targetSwats) {
          state.finish(true, 'ILOVEYOU.VBS QUARANTINED!', `Swatted ${cfg.targetSwats} worms and stopped the chain outbreak.`);
        }
      }
    };
  }

  // =========================================================
  // DISK 3: MELT.SYS (Melted Gremlin, Fake Holograms, MEMZ!)
  // =========================================================
  function createMelt() {
    const cfg = CONFIG.DOSSIERS.melt;
    const STRIP_W = 8;
    const numStrips = Math.ceil(W / STRIP_W);
    const strips = new Array(numStrips).fill(0);
    const stripSpeeds = Array.from({ length: numStrips }, () => 22 + Math.random() * 56);

    const meltBuffer = document.createElement('canvas');
    meltBuffer.width = W;
    meltBuffer.height = H;
    const meltCtx = meltBuffer.getContext('2d');
    meltCtx.imageSmoothingEnabled = false;

    const gremlin = {
      x: 220, y: 150, size: 46,
      vx: 145, vy: 110,
      stunTimer: 0
    };

    const holograms = [];
    const errorBoxes = [];
    const cursorTrail = [];
    const msgs = [];

    const errorQuotes = [
      'Still using this computer?',
      'Deleting C:\\WINDOWS\\System32...',
      'Keyboard not found. Press F1.',
      'FATAL: Pixel buffer liquefied!',
      'MEMZ.SYS says hello :)'
    ];

    let hits = 0;
    let integrity = 100;
    let glitchClock = 0;
    let errorBoxTimer = 2.5;
    let trailTimer = 0;

    let mousePos = { x: W / 2, y: H / 2 };
    let displayCursor = { x: W / 2, y: H / 2 };

    // Hide browser cursor on CRT so our hijacked MEMZ cursor takes over!
    CRTScreen.canvas.style.cursor = 'none';

    function spawnHolograms() {
      holograms.length = 0;
      for (let i = 0; i < 4; i++) {
        const ang = Math.random() * Math.PI * 2;
        holograms.push({
          x: 70 + Math.random() * (W - 140),
          y: 50 + Math.random() * (H - 130),
          size: 46,
          vx: Math.cos(ang) * 165,
          vy: Math.sin(ang) * 165
        });
      }
    }

    function drawGremlinSprite(ctx, x, y, size, stunned, isFake) {
      const gImg = ASSETS.get('gremlin');
      ctx.save();
      if (isFake) {
        ctx.globalAlpha = stunned ? 0.92 : 0.85;
      } else if (!stunned) {
        ctx.globalAlpha = 0.82; // Slightly ghostly when melting!
      }

      if (gImg) {
        ctx.drawImage(gImg, x, y, size, size);
      } else {
        ctx.fillStyle = isFake ? '#e599f7' : (stunned ? '#74c0fc' : '#a9e34b');
        ctx.fillRect(x + 6, y + 8, 34, 32);
        ctx.fillStyle = isFake ? '#00e5ff' : '#ff3b3b';
        ctx.fillRect(x + 6, y, 8, 10);
        ctx.fillRect(x + 32, y, 8, 10);
        ctx.fillStyle = '#111';
        ctx.fillRect(x + 13, y + 18, 6, 6);
        ctx.fillRect(x + 27, y + 18, 6, 6);
        ctx.fillStyle = '#fff';
        ctx.fillRect(x + 15, y + 30, 16, 4);
      }

      // Glitch scan bars on fake holograms so attentive players can spot them during Degauss!
      if (isFake) {
        ctx.fillStyle = 'rgba(0, 255, 255, 0.55)';
        ctx.fillRect(x, y + ((Math.floor(glitchClock * 24) * 7) % size), size, 4);
        ctx.fillStyle = 'rgba(255, 0, 128, 0.55)';
        ctx.fillRect(x, y + ((Math.floor(glitchClock * 17) * 11) % size), size, 3);
      }

      // Orbiting golden dizzy stars ONLY on the REAL stunned gremlin!
      if (stunned && !isFake) {
        for (let k = 0; k < 3; k++) {
          const ang = glitchClock * 8 + (k * Math.PI * 2) / 3;
          const sx = x + size / 2 + Math.cos(ang) * 20;
          const sy = y - 4 + Math.sin(ang) * 6;
          ctx.fillStyle = '#ffe066';
          ctx.fillRect(sx - 3, sy - 3, 6, 6);
        }
      }
      ctx.restore();
    }

    function moveDodger(ent, dt, speedBonus) {
      const cx = ent.x + ent.size / 2;
      const cy = ent.y + ent.size / 2;
      const dx = cx - displayCursor.x;
      const dy = cy - displayCursor.y;
      const dist = Math.hypot(dx, dy);

      if (dist < 110 && dist > 1) {
        ent.vx += (dx / dist) * 860 * dt;
        ent.vy += (dy / dist) * 860 * dt;
      }

      const maxSpd = 235 + speedBonus;
      const spd = Math.hypot(ent.vx, ent.vy);
      if (spd > maxSpd) {
        ent.vx = (ent.vx / spd) * maxSpd;
        ent.vy = (ent.vy / spd) * maxSpd;
      }

      ent.x += ent.vx * dt;
      ent.y += ent.vy * dt;

      if (ent.x < 10) { ent.x = 10; ent.vx = Math.abs(ent.vx); }
      if (ent.x + ent.size > W - 10) { ent.x = W - 10 - ent.size; ent.vx = -Math.abs(ent.vx); }
      if (ent.y < 36) { ent.y = 36; ent.vy = Math.abs(ent.vy); }
      if (ent.y + ent.size > H - 36) { ent.y = H - 36 - ent.size; ent.vy = -Math.abs(ent.vy); }
    }

    return {
      id: 'melt',
      needsDegaussAlert() {
        return gremlin.stunTimer <= 0;
      },
      onMouseMove(x, y) {
        mousePos.x = x;
        mousePos.y = y;
      },
      onDegauss() {
        // Snap melted columns & error popups away, restore cursor, stun gremlin for 1.8s!
        for (let i = 0; i < numStrips; i++) strips[i] = 0;
        errorBoxes.length = 0;
        cursorTrail.length = 0;
        gremlin.stunTimer = cfg.stunDurationSec;
        integrity = Math.min(100, integrity + 10);
        displayCursor.x = mousePos.x;
        displayCursor.y = mousePos.y;
        msgs.push({ x: gremlin.x - 10, y: gremlin.y - 16, text: 'STUNNED! ZAP THE REAL ONE!', color: '#5ef29b', life: 1.1 });
      },

      update(dt, state) {
        glitchClock += dt;

        // Cursor behavior: Phase 3 (hits >= 2) inverts & lags cursor while screen is melted!
        const cursorHijacked = hits >= 2 && gremlin.stunTimer <= 0;
        if (cursorHijacked) {
          const targetX = W - mousePos.x;
          const targetY = H - mousePos.y;
          displayCursor.x += (targetX - displayCursor.x) * Math.min(1, dt * 7.5);
          displayCursor.y += (targetY - displayCursor.y) * Math.min(1, dt * 7.5);

          trailTimer -= dt;
          if (trailTimer <= 0) {
            trailTimer = 0.06;
            cursorTrail.push({
              x: displayCursor.x,
              y: displayCursor.y,
              kind: Math.random() < 0.5 ? 'err' : 'warn',
              life: 0.7
            });
            if (cursorTrail.length > 20) cursorTrail.shift();
          }
        } else {
          displayCursor.x = mousePos.x;
          displayCursor.y = mousePos.y;
        }

        for (let i = cursorTrail.length - 1; i >= 0; i--) {
          cursorTrail[i].life -= dt;
          if (cursorTrail[i].life <= 0) cursorTrail.splice(i, 1);
        }

        if (gremlin.stunTimer > 0) {
          gremlin.stunTimer -= dt;
        } else {
          // Melt screen downward & scale health drain by how melted the CRT is!
          let meltSum = 0;
          for (let i = 0; i < numStrips; i++) {
            strips[i] = Math.min(H - 32, strips[i] + stripSpeeds[i] * dt * (1 + hits * 0.25));
            meltSum += strips[i];
          }
          const avgMeltRatio = meltSum / (numStrips * H);
          integrity -= (1.9 + avgMeltRatio * 9.5) * dt;

          // Spawn random 90s error boxes that get melted into goo
          errorBoxTimer -= dt;
          if (errorBoxTimer <= 0 && errorBoxes.length < 4) {
            errorBoxTimer = 2.6;
            SFX.popupDing();
            errorBoxes.push({
              x: 40 + Math.random() * (W - 240),
              y: 44 + Math.random() * (H - 150),
              text: errorQuotes[Math.floor(Math.random() * errorQuotes.length)]
            });
          }

          moveDodger(gremlin, dt, hits * 38);
          holograms.forEach((h) => moveDodger(h, dt, hits * 30));
        }

        for (let i = msgs.length - 1; i >= 0; i--) {
          msgs[i].y -= 30 * dt;
          msgs[i].life -= dt;
          if (msgs[i].life <= 0) msgs.splice(i, 1);
        }

        if (integrity <= 0) {
          CRTScreen.canvas.style.cursor = 'crosshair';
          state.finish(false, 'MBR LIQUIFIED!', 'MELT.SYS melted your CRT buffer before you could purge it.');
        }
      },

      render(ctx, filesState, state) {
        const stunned = gremlin.stunTimer > 0;
        const phaseMsg = stunned
          ? 'STUNNED! ZAP THE ONE WITH GOLD STARS!'
          : (hits >= 2 ? 'CURSOR INVERTED! HIT DEGAUSS!' : 'MELTING! HIT DEGAUSS (SPACE)!');

        // 1. Draw base desktop
        CRTScreen.drawCozyDesktop(filesState, phaseMsg, state.playTime);

        // 2. Draw random 90s error popups BEFORE melt so they physically drip downward!
        errorBoxes.forEach((eb) => {
          ctx.fillStyle = '#d4d0c8';
          ctx.fillRect(eb.x, eb.y, 196, 56);
          ctx.strokeStyle = '#333';
          ctx.lineWidth = 2;
          ctx.strokeRect(eb.x, eb.y, 196, 56);
          ctx.fillStyle = '#0a246a';
          ctx.fillRect(eb.x + 2, eb.y + 2, 192, 14);
          ctx.fillStyle = '#fff';
          ctx.font = 'bold 10px monospace';
          ctx.fillText('MEMZ ERROR', eb.x + 6, eb.y + 12);
          ctx.fillStyle = '#b01c1c';
          ctx.font = 'bold 13px "VT323", monospace';
          ctx.fillText(eb.text, eb.x + 8, eb.y + 38);
        });

        // 3. When NOT stunned, draw gremlin & fakes BEFORE melt so they get distorted in the goo!
        if (!stunned) {
          holograms.forEach((h) => drawGremlinSprite(ctx, h.x, h.y, h.size, false, true));
          drawGremlinSprite(ctx, gremlin.x, gremlin.y, gremlin.size, false, false);
        }

        // 4. Apply vertical pixel-melt pass
        const isMelting = strips.some((s) => s > 1);
        if (isMelting) {
          meltCtx.drawImage(CRTScreen.canvas, 0, 0);
          ctx.fillStyle = '#0e0814';
          ctx.fillRect(0, 0, W, H);

          for (let i = 0; i < numStrips; i++) {
            const sx = i * STRIP_W;
            const offset = Math.floor(strips[i]);
            if (offset > 0) {
              ctx.drawImage(meltBuffer, sx, 0, STRIP_W, 4, sx, 0, STRIP_W, offset);
            }
            ctx.drawImage(meltBuffer, sx, 0, STRIP_W, H, sx, offset, STRIP_W, H);
          }

          if (Math.sin(glitchClock * 9.5) > 0.85) {
            ctx.save();
            ctx.globalCompositeOperation = 'difference';
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, W, H);
            ctx.restore();
          }
        }

        // 5. When STUNNED, draw crisp gremlin & glitching holograms cleanly on top!
        if (stunned) {
          holograms.forEach((h) => drawGremlinSprite(ctx, h.x, h.y, h.size, true, true));
          drawGremlinSprite(ctx, gremlin.x, gremlin.y, gremlin.size, true, false);
        }

        // 6. MEMZ Error-Icon Cursor Trails (Phase 3)
        cursorTrail.forEach((t) => {
          ctx.fillStyle = t.kind === 'err' ? '#e03131' : '#ffd43b';
          ctx.fillRect(t.x - 8, t.y - 8, 16, 16);
          ctx.strokeStyle = '#111';
          ctx.lineWidth = 2;
          ctx.strokeRect(t.x - 8, t.y - 8, 16, 16);
          ctx.fillStyle = t.kind === 'err' ? '#fff' : '#111';
          ctx.font = 'bold 12px monospace';
          ctx.fillText(t.kind === 'err' ? 'X' : '!', t.x - 4, t.y + 4);
        });

        // Floating messages
        msgs.forEach((m) => {
          ctx.fillStyle = m.color;
          ctx.font = 'bold 18px "VT323", monospace';
          ctx.fillText(m.text, m.x, m.y);
        });

        // Top-left CRT Health + Degauss Cooldown Readout
        ctx.fillStyle = 'rgba(0,0,0,0.84)';
        ctx.fillRect(8, 8, 180, 44);
        ctx.fillStyle = integrity < 30 ? '#ff4d4d' : '#5ef29b';
        ctx.fillRect(12, 12, Math.max(0, 172 * (integrity / 100)), 16);
        ctx.fillStyle = '#111';
        ctx.font = 'bold 14px "VT323", monospace';
        ctx.fillText(`CRT HEALTH: ${Math.ceil(integrity)}%`, 16, 25);

        const cd = state.degaussCooldown;
        ctx.fillStyle = cd <= 0 ? '#5ef29b' : '#ff8787';
        ctx.font = 'bold 15px "VT323", monospace';
        ctx.fillText(cd <= 0 ? 'DEGAUSS: READY [SPACE]' : `DEGAUSS CD: ${cd.toFixed(1)}s`, 14, 46);

        drawHud(ctx, `ZAPS: ${hits} / ${cfg.winHits}`, '#ffe066', 140);

        // 7. Custom Pixel Cursor (Shows exact hijacked/normal click spot!)
        const cx = displayCursor.x;
        const cy = displayCursor.y;
        ctx.fillStyle = (hits >= 2 && !stunned) ? '#ff4d6d' : '#ffffff';
        ctx.strokeStyle = '#111';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx, cy + 16);
        ctx.lineTo(cx + 5, cy + 12);
        ctx.lineTo(cx + 12, cy + 12);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      },

      onClick(_rawX, _rawY, state) {
        // Click uses the visible (possibly hijacked) cursor position!
        const x = displayCursor.x;
        const y = displayCursor.y;

        // 1. Check Fake Holograms first if clicked
        for (const h of holograms) {
          if (x >= h.x - 8 && x <= h.x + h.size + 8 && y >= h.y - 8 && y <= h.y + h.size + 8) {
            SFX.fakeTrap();
            integrity = Math.max(1, integrity - 10);
            gremlin.stunTimer = 0; // Shakes off stun & explodes extra melt!
            for (let i = 0; i < numStrips; i++) {
              strips[i] = Math.min(H - 32, strips[i] + 35 + Math.random() * 45);
            }
            msgs.push({ x: h.x - 16, y: h.y, text: 'FAKE HOLOGRAM! +MELT!', color: '#ff4d6d', life: 1.1 });
            return;
          }
        }

        // 2. Check REAL Gremlin
        const hitReal =
          x >= gremlin.x - 10 && x <= gremlin.x + gremlin.size + 10 &&
          y >= gremlin.y - 10 && y <= gremlin.y + gremlin.size + 10;

        if (!hitReal) return;

        if (gremlin.stunTimer > 0) {
          hits++;
          SFX.hitBoss();
          gremlin.stunTimer = 0;
          gremlin.x = 60 + Math.random() * (W - 140);
          gremlin.y = 50 + Math.random() * (H - 130);

          if (hits === 1) {
            spawnHolograms(3);
            msgs.push({ x: 90, y: 120, text: 'PHASE 2: FAKE HOLOGRAMS!', color: '#e599f7', life: 1.4 });
          } else if (hits === 2) {
            spawnHolograms(5);
            msgs.push({ x: 70, y: 120, text: 'PHASE 3: CURSOR HIJACKED!', color: '#ff4d6d', life: 1.5 });
          } else if (hits >= cfg.winHits) {
            CRTScreen.canvas.style.cursor = 'crosshair';
            state.finish(true, 'MELT.SYS VAPORIZED!', 'You beat the pixel melt, glitch decoys, and cursor hijack.');
            return;
          }
        } else {
          SFX.idiotLaugh();
          msgs.push({ x, y, text: 'HIT DEGAUSS FIRST!', color: '#ffd43b', life: 0.9 });
        }
      }
    };
  }

  return {
    create(virusId) {
      if (virusId === 'idiot') return createIdiot();
      if (virusId === 'iloveyou') return createILoveYou();
      if (virusId === 'melt') return createMelt();
      return null;
    }
  };
})();