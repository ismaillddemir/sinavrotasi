'use strict';

// Progressive Web App lifecycle: registration, update prompts, install prompts,
// and bounded cache management. Safe no-op on file:// and minimal test contexts.
(function (root) {
  if (!root || typeof document === 'undefined' || typeof navigator === 'undefined') return;

  const isLocalFile = root.location && root.location.protocol === 'file:';
  const hasSW = !isLocalFile && 'serviceWorker' in navigator;

  let deferredInstallPrompt = null;
  let waitingWorker = null;
  let refreshing = false;

  function isStandalone() {
    return Boolean(
      (root.matchMedia && root.matchMedia('(display-mode: standalone)').matches) ||
      navigator.standalone === true
    );
  }

  function isIOS() {
    const ua = navigator.userAgent || '';
    return /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  }

  function ensureBar() {
    let bar = document.getElementById('sr-pwa-bar');
    if (bar) return bar;
    bar = document.createElement('div');
    bar.id = 'sr-pwa-bar';
    bar.className = 'sr-pwa-bar';
    bar.hidden = true;
    bar.setAttribute('role', 'status');
    bar.setAttribute('aria-live', 'polite');
    document.body.appendChild(bar);
    return bar;
  }

  function hideBar() {
    const bar = document.getElementById('sr-pwa-bar');
    if (bar) {
      bar.hidden = true;
      bar.innerHTML = '';
    }
  }

  function showUpdateBar() {
    const bar = ensureBar();
    bar.innerHTML =
      '<span>Yeni sürüm hazır. Güncellemek için dokunun.</span>' +
      '<span class="sr-pwa-actions">' +
      '<button type="button" class="sr-pwa-btn" id="sr-pwa-update">Güncelle</button>' +
      '<button type="button" class="sr-pwa-close" id="sr-pwa-dismiss" aria-label="Kapat">✕</button>' +
      '</span>';
    bar.hidden = false;
    const btn = document.getElementById('sr-pwa-update');
    const close = document.getElementById('sr-pwa-dismiss');
    if (btn) btn.onclick = applyUpdate;
    if (close) close.onclick = hideBar;
  }

  function showInstallBar(mode) {
    try {
      if (typeof localStorage !== 'undefined' && localStorage.getItem('sr-pwa-install-dismissed') === '1') {
        return;
      }
    } catch {}
    if (isStandalone() || waitingWorker) return;

    const bar = ensureBar();
    if (mode === 'android' && deferredInstallPrompt) {
      bar.innerHTML =
        '<span>Sınav Rotası’nı ana ekrana ekleyerek uygulama gibi kullanabilirsin.</span>' +
        '<span class="sr-pwa-actions">' +
        '<button type="button" class="sr-pwa-btn" id="sr-pwa-install">Yükle</button>' +
        '<button type="button" class="sr-pwa-close" id="sr-pwa-dismiss" aria-label="Kapat">✕</button>' +
        '</span>';
      bar.hidden = false;
      const btn = document.getElementById('sr-pwa-install');
      const close = document.getElementById('sr-pwa-dismiss');
      if (btn) btn.onclick = promptInstall;
      if (close) {
        close.onclick = () => {
          try { localStorage.setItem('sr-pwa-install-dismissed', '1'); } catch {}
          hideBar();
        };
      }
    } else if (mode === 'ios') {
      bar.innerHTML =
        '<span>iPhone/iPad’e eklemek için alttaki <b>Paylaş</b> simgesinden <b>Ana Ekrana Ekle</b>’yi seçin.</span>' +
        '<span class="sr-pwa-actions">' +
        '<button type="button" class="sr-pwa-close" id="sr-pwa-dismiss" aria-label="Kapat">✕</button>' +
        '</span>';
      bar.hidden = false;
      const close = document.getElementById('sr-pwa-dismiss');
      if (close) {
        close.onclick = () => {
          try { localStorage.setItem('sr-pwa-install-dismissed', '1'); } catch {}
          hideBar();
        };
      }
    }
  }

  async function promptInstall() {
    if (!deferredInstallPrompt) return false;
    deferredInstallPrompt.prompt();
    const choice = await deferredInstallPrompt.userChoice.catch(() => ({ outcome: 'dismissed' }));
    deferredInstallPrompt = null;
    hideBar();
    return choice && choice.outcome === 'accepted';
  }

  function applyUpdate() {
    if (waitingWorker) {
      waitingWorker.postMessage({ type: 'SKIP_WAITING' });
    }
  }

  function sendSwMessage(payload) {
    return new Promise((resolve, reject) => {
      if (!hasSW || !navigator.serviceWorker.controller || typeof MessageChannel === 'undefined') {
        resolve(null);
        return;
      }
      const channel = new MessageChannel();
      channel.port1.onmessage = e => resolve(e.data);
      try {
        navigator.serviceWorker.controller.postMessage(payload, [channel.port2]);
      } catch (err) {
        reject(err);
      }
    });
  }

  function registerSW() {
    if (!hasSW) return;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (refreshing) return;
      refreshing = true;
      root.location.reload();
    });

    navigator.serviceWorker.register('./sw.js', { scope: './' }).then(reg => {
      if (reg.waiting) {
        waitingWorker = reg.waiting;
        showUpdateBar();
      }
      reg.addEventListener('updatefound', () => {
        const worker = reg.installing;
        if (!worker) return;
        worker.addEventListener('statechange', () => {
          if (worker.state === 'installed' && navigator.serviceWorker.controller) {
            waitingWorker = worker;
            showUpdateBar();
          }
        });
      });

      setInterval(() => {
        if (document.visibilityState === 'visible') {
          reg.update().catch(() => {});
        }
      }, 60 * 60 * 1000);
    }).catch(() => {});
  }

  root.addEventListener('beforeinstallprompt', event => {
    event.preventDefault();
    deferredInstallPrompt = event;
    showInstallBar('android');
  });

  root.addEventListener('appinstalled', () => {
    deferredInstallPrompt = null;
    hideBar();
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      registerSW();
      if (!isLocalFile && isIOS() && !isStandalone()) {
        setTimeout(() => showInstallBar('ios'), 2500);
      }
    });
  } else {
    registerSW();
    if (!isLocalFile && isIOS() && !isStandalone()) {
      setTimeout(() => showInstallBar('ios'), 2500);
    }
  }

  root.srPWA = {
    isSupported: () => hasSW,
    isStandalone,
    isInstallable: () => Boolean(deferredInstallPrompt),
    promptInstall,
    applyUpdate,
    getCacheStats: () => sendSwMessage({ type: 'GET_CACHE_STATS' }),
    clearMediaCache: () => sendSwMessage({ type: 'CLEAR_MEDIA_CACHE' })
  };
})(typeof window !== 'undefined' ? window : null);
