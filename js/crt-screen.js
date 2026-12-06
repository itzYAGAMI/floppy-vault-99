// Handles the 480x360 pixel-art CRT canvas: standby, boot, cozy desktop, & speedrun result screen
window.CRTScreen = (() => {
  const canvas = document.getElementById('crt-canvas');
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;

  const W = CONFIG.CANVAS_W;
  const H = CONFIG.CANVAS_H;

  function drawStandby(time) {
    ctx.fillStyle = '#0b1011';
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = '#2d6b52';
    ctx.font = 'bold 16px "VT323", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('VAULT-CRT 99 // STANDBY', W / 2, H / 2 - 12);

    if (Math.floor(time * 2) % 2 === 0) {
      ctx.fillStyle = '#52e09d';
      ctx.fillText('> INSERT FLOPPY DISK _', W / 2, H / 2 + 16);
    }
    ctx.textAlign = 'left';
  }

  function drawBoot(virusId, progress) {
    ctx.fillStyle = '#080c14';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#5ef29b';
    ctx.font = '18px "VT323", monospace';
    ctx.fillText('VAULT BIOS v1.99 (C) 1999', 20, 36);
    ctx.fillText('CHECKING DRIVE A:\\ ... OK', 20, 62);
    ctx.fillText(`MOUNTING DISK: ${CONFIG.DOSSIERS[virusId].title}`, 20, 88);

    ctx.strokeStyle = '#5ef29b';
    ctx.lineWidth = 2;
    ctx.strokeRect(20, 120, 320, 22);
    ctx.fillRect(24, 124, Math.floor(312 * Math.min(1, progress)), 14);
  }

  function drawCozyDesktop(filesState, bannerText = '', timerSec = null) {
    const wall = ASSETS.get('wallpaper');
    if (wall) {
      ctx.drawImage(wall, 0, 0, W, H);
    } else {
      const grad = ctx.createLinearGradient(0, 0, 0, H - 28);
      grad.addColorStop(0, '#2a4d69');
      grad.addColorStop(0.6, '#4b86b4');
      grad.addColorStop(1, '#adcbe3');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H - 28);

      ctx.fillStyle = '#ffe082';
      ctx.fillRect(340, 52, 48, 48);
      ctx.fillStyle = '#3b6e5c';
      ctx.fillRect(0, 250, W, 90);
      ctx.fillStyle = '#2d5748';
      ctx.fillRect(140, 226, 220, 40);
      ctx.fillRect(300, 200, 180, 60);
    }

    const normalIcon = ASSETS.get('file-icon');
    const badIcon = ASSETS.get('file-corrupted');

    filesState.forEach((f) => {
      if (f.corrupted) {
        if (badIcon) {
          ctx.drawImage(badIcon, f.x + 8, f.y, 32, 32);
        } else {
          ctx.fillStyle = '#ff3b7f';
          ctx.fillRect(f.x + 10, f.y + 4, 28, 24);
          ctx.fillStyle = '#1b0b12';
          ctx.fillRect(f.x + 22, f.y + 4, 4, 24);
          ctx.fillStyle = '#fff';
          ctx.font = 'bold 12px monospace';
          ctx.fillText('!', f.x + 14, f.y + 20);
        }
      } else {
        if (normalIcon) {
          ctx.drawImage(normalIcon, f.x + 8, f.y, 32, 32);
        } else {
          ctx.fillStyle = '#f5f2e6';
          ctx.fillRect(f.x + 12, f.y + 2, 24, 30);
          ctx.strokeStyle = '#1c2430';
          ctx.lineWidth = 2;
          ctx.strokeRect(f.x + 12, f.y + 2, 24, 30);
          ctx.fillStyle = '#738294';
          ctx.fillRect(f.x + 16, f.y + 10, 16, 3);
          ctx.fillRect(f.x + 16, f.y + 16, 12, 3);
          ctx.fillRect(f.x + 16, f.y + 22, 14, 3);
        }
      }

      ctx.fillStyle = 'rgba(0, 0, 0, 0.65)';
      ctx.fillRect(f.x - 4, f.y + 34, 60, 14);
      ctx.fillStyle = f.corrupted ? '#ff85b3' : '#ffffff';
      ctx.font = '12px "VT323", monospace';
      ctx.fillText(f.corrupted ? 'LOVE.VBS' : f.name.slice(0, 10), f.x - 1, f.y + 45);
    });

    // Classic bottom taskbar strip
    ctx.fillStyle = '#c4c0b0';
    ctx.fillRect(0, H - 28, W, 28);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, H - 28, W, 2);
    ctx.fillStyle = '#222';
    ctx.font = 'bold 16px "VT323", monospace';
    ctx.fillText('99-OS', 10, H - 9);

    if (bannerText) {
      ctx.fillStyle = '#b01c1c';
      ctx.fillText(bannerText, 72, H - 9);
    } else {
      ctx.fillStyle = '#1d5e3a';
      ctx.fillText('SYSTEM STATUS: PEACEFUL :)', 72, H - 9);
    }

    // Live speedrun clock on bottom-right of taskbar
    if (timerSec !== null) {
      ctx.fillStyle = '#222';
      ctx.fillRect(W - 70, H - 24, 64, 20);
      ctx.fillStyle = '#5ef29b';
      ctx.font = 'bold 16px "VT323", monospace';
      ctx.textAlign = 'right';
      ctx.fillText(`${timerSec.toFixed(1)}s`, W - 12, H - 9);
      ctx.textAlign = 'left';
    }
  }

  function drawResultOverlay(result) {
    const { won, title, subtitle, timeSec, rank, isNewBest } = result;

    ctx.fillStyle = won ? 'rgba(10, 48, 30, 0.91)' : 'rgba(12, 28, 120, 0.94)';
    ctx.fillRect(0, 0, W, H);

    ctx.strokeStyle = won ? '#69f0ae' : '#ff6b6b';
    ctx.lineWidth = 4;
    ctx.strokeRect(20, 24, W - 40, H - 48);

    ctx.textAlign = 'center';
    ctx.fillStyle = won ? '#69f0ae' : '#ffffff';
    ctx.font = 'bold 21px "Press Start 2P", monospace';
    ctx.fillText(won ? 'VIRUS PURGED!' : 'SYSTEM CRASHED', W / 2, 74);

    ctx.fillStyle = '#ffe066';
    ctx.font = '24px "VT323", monospace';
    ctx.fillText(title, W / 2, 108);

    ctx.fillStyle = '#e8eef5';
    ctx.font = '19px "VT323", monospace';
    ctx.fillText(subtitle, W / 2, 134);

    if (won && rank) {
      // Speedrun Time + Rank Stamp Box
      const rankColors = { S: '#ffd43b', A: '#5ef29b', B: '#74c0fc', C: '#ffa94d' };
      const col = rankColors[rank] || '#fff';

      ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
      ctx.fillRect(W / 2 - 155, 150, 310, 74);
      ctx.strokeStyle = col;
      ctx.lineWidth = 3;
      ctx.strokeRect(W / 2 - 155, 150, 310, 74);

      ctx.fillStyle = '#cfd8dc';
      ctx.font = '20px "VT323", monospace';
      ctx.fillText(`CLEAR TIME: ${timeSec.toFixed(2)}s`, W / 2 - 48, 182);

      if (isNewBest) {
        ctx.fillStyle = '#ffd43b';
        ctx.font = 'bold 16px "VT323", monospace';
        ctx.fillText('★ NEW BEST RECORD! ★', W / 2 - 48, 208);
      } else {
        ctx.fillStyle = '#90a4ae';
        ctx.font = '16px "VT323", monospace';
        ctx.fillText('BEAT YOUR TIME FOR S-RANK', W / 2 - 48, 208);
      }

      // Giant Rank Letter
      ctx.fillStyle = col;
      ctx.font = 'bold 42px "Press Start 2P", monospace';
      ctx.fillText(rank, W / 2 + 106, 204);
    } else {
      ctx.fillStyle = '#ff9999';
      ctx.font = '22px "VT323", monospace';
      ctx.fillText(`SURVIVED: ${timeSec.toFixed(1)}s`, W / 2, 188);
    }

    // Action button
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(W / 2 - 122, 244, 244, 34);
    ctx.fillStyle = '#111';
    ctx.font = 'bold 11px "Press Start 2P", monospace';
    ctx.fillText(won ? 'CLICK: EJECT DISK' : 'CLICK: RETRY DISK', W / 2, 266);

    ctx.fillStyle = '#b6c4d6';
    ctx.font = '17px "VT323", monospace';
    ctx.fillText('Or press ESC / EJECT on the monitor bezel', W / 2, 304);
    ctx.textAlign = 'left';
  }

  return {
    canvas,
    ctx,
    W,
    H,
    drawStandby,
    drawBoot,
    drawCozyDesktop,
    drawResultOverlay
  };
})();