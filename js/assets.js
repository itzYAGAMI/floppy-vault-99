// Automatically loads your custom pixel art from /assets/.
// If a PNG does not exist yet, the game uses built-in placeholders with zero errors!
window.ASSETS = (() => {
  const manifest = {
    'desk-bg': 'assets/desk-bg.png',
    'crt-monitor': 'assets/crt-monitor.png',
    'floppy-idiot': 'assets/floppy-idiot.png',
    'floppy-iloveyou': 'assets/floppy-iloveyou.png',
    'floppy-melt': 'assets/floppy-melt.png',
    'wallpaper': 'assets/wallpaper.png',
    'idiot-face': 'assets/idiot-face.png',
    'love-letter': 'assets/love-letter.png',
    'gremlin': 'assets/gremlin.png',
    'file-icon': 'assets/file-icon.png',
    'file-corrupted': 'assets/file-corrupted.png'
  };

  const images = {};

  function loadAll() {
    Object.entries(manifest).forEach(([key, path]) => {
      const img = new Image();
      img.onload = () => {
        images[key] = img;
        applyDomArt(key, path);
      };
      img.onerror = () => {
        // Silently keep placeholder until user adds this PNG
      };
      img.src = path;
    });
  }

  function applyDomArt(key, path) {
    if (key === 'desk-bg') {
      document.getElementById('desk-bg-img').src = path;
      document.getElementById('desk-bg').classList.add('has-custom-art');
    } else if (key === 'crt-monitor') {
      document.getElementById('crt-frame-img').src = path;
      document.getElementById('crt-unit').classList.add('has-custom-art');
    } else if (key.startsWith('floppy-')) {
      const imgEl = document.querySelector(`.floppy-custom-img[data-asset="${key}"]`);
      if (imgEl) {
        imgEl.src = path;
        imgEl.closest('.floppy').classList.add('has-custom-art');
      }
    }
  }

  return {
    loadAll,
    get(key) {
      return images[key] || null;
    }
  };
})();