'use strict';

// Future-ready membership and server-side access control adapter.
// Default mode is 'open': all 3,314 questions and features remain unlocked locally.
(function (root) {
  const DEFAULT_CONFIG = {
    mode: 'open', // 'open' | 'freemium' | 'subscription'
    apiBaseUrl: null,
    tokenStorageKey: 'sr_auth_session',
    entitlementCacheKey: 'sr_entitlement_cache'
  };

  let config = { ...DEFAULT_CONFIG, ...(root && root.SR_ACCESS_CONFIG ? root.SR_ACCESS_CONFIG : {}) };
  let customAdapter = null;

  function safeStorageGet(key) {
    try {
      return typeof localStorage !== 'undefined' ? localStorage.getItem(key) : null;
    } catch {
      return null;
    }
  }

  function safeStorageSet(key, value) {
    try {
      if (typeof localStorage !== 'undefined') {
        if (value === null) localStorage.removeItem(key);
        else localStorage.setItem(key, value);
      }
    } catch {}
  }

  function getSession() {
    if (customAdapter && typeof customAdapter.getSession === 'function') {
      return customAdapter.getSession();
    }
    const raw = safeStorageGet(config.tokenStorageKey);
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          return {
            authenticated: Boolean(parsed.authenticated),
            plan: parsed.plan || 'local-open',
            tier: parsed.tier || 'full',
            expiresAt: parsed.expiresAt || null,
            userId: parsed.userId || null
          };
        }
      } catch {}
    }
    return {
      authenticated: false,
      plan: 'local-open',
      tier: 'full',
      expiresAt: null,
      userId: null
    };
  }

  function canAccessQuestion(questionRow, context) {
    if (customAdapter && typeof customAdapter.canAccessQuestion === 'function') {
      return customAdapter.canAccessQuestion(questionRow, context);
    }
    if (config.mode === 'open') {
      return { allowed: true, reason: 'open-mode' };
    }
    const session = getSession();
    if (session.authenticated && session.tier === 'full') {
      if (!session.expiresAt || Date.parse(session.expiresAt) > Date.now()) {
        return { allowed: true, reason: 'active-subscription' };
      }
    }
    return { allowed: false, reason: 'membership-required' };
  }

  function canAccessFeature(featureKey) {
    if (customAdapter && typeof customAdapter.canAccessFeature === 'function') {
      return customAdapter.canAccessFeature(featureKey);
    }
    if (config.mode === 'open') {
      return { allowed: true, reason: 'open-mode' };
    }
    const session = getSession();
    return {
      allowed: Boolean(session.authenticated && session.tier === 'full'),
      reason: session.authenticated ? 'tier-check' : 'membership-required'
    };
  }

  async function verifyEntitlementWithServer(fetchImpl) {
    if (customAdapter && typeof customAdapter.verifyEntitlementWithServer === 'function') {
      return customAdapter.verifyEntitlementWithServer(fetchImpl);
    }
    if (!config.apiBaseUrl) {
      return { ok: true, mode: config.mode, session: getSession(), source: 'local' };
    }
    const doFetch = fetchImpl || (typeof fetch === 'function' ? fetch.bind(root) : null);
    if (!doFetch) {
      return { ok: false, error: 'fetch-unavailable', session: getSession(), source: 'offline' };
    }
    const session = getSession();
    const headers = { Accept: 'application/json' };
    const tokenRaw = safeStorageGet(config.tokenStorageKey);
    if (tokenRaw) {
      try {
        const parsed = JSON.parse(tokenRaw);
        if (parsed && parsed.accessToken) {
          headers.Authorization = 'Bearer ' + parsed.accessToken;
        }
      } catch {}
    }
    const url = config.apiBaseUrl.replace(/\/+$/, '') + '/api/v1/entitlements/me';
    const response = await doFetch(url, { method: 'GET', headers, cache: 'no-store' });
    if (!response.ok) {
      return { ok: false, status: response.status, session, source: 'server' };
    }
    const data = await response.json();
    safeStorageSet(config.entitlementCacheKey, JSON.stringify({ ...data, syncedAt: Date.now() }));
    return { ok: true, data, source: 'server' };
  }

  function setAdapter(adapter) {
    customAdapter = adapter || null;
  }

  function configure(nextConfig) {
    config = { ...config, ...(nextConfig || {}) };
    return { ...config };
  }

  function clearProtectedCaches() {
    safeStorageSet(config.entitlementCacheKey, null);
    if (root && root.srPWA && typeof root.srPWA.clearMediaCache === 'function') {
      root.srPWA.clearMediaCache().catch(() => {});
    }
  }

  function openParentUpgradeModal(planInfo) {
    if (!root || typeof document === 'undefined') return false;
    const dlg = document.querySelector('dialog');
    if (!dlg || typeof dlg.showModal !== 'function') return false;
    const info = planInfo || {};
    const title = String(info.planTitle || 'Sınav Rotası Premium').replace(/[<>&]/g, '');
    const monthlyText = info.monthlyPriceTry > 0 ? `Aylık: ${info.monthlyPriceTry} TL` : 'Aylık: Belirlenecek';
    const yearlyText = info.yearlyPriceTry > 0 ? `Yıllık: ${info.yearlyPriceTry} TL` : 'Yıllık: Belirlenecek';
    const oneTimeText = info.oneTimePriceTry > 0 ? `Tek Seferlik: ${info.oneTimePriceTry} TL` : (info.priceTry > 0 ? `Tek Seferlik: ${info.priceTry} TL` : 'Tek Seferlik: Belirlenecek');
    const limit = Number.isInteger(info.freeSampleLimit) ? info.freeSampleLimit : 20;
    dlg.className = 'profile';
    dlg.innerHTML =
      `<div class="row"><h2>${title}</h2><button class="mark" aria-label="Kapat" onclick="this.closest('dialog').close()">✕</button></div>` +
      `<p class="modeTag" style="display:inline-block;margin:8px 0">Veli Bilgilendirmesi · Yalnızca Ebeveynler İçin</p>` +
      `<p>Ücretsiz deneme kapsamında <b>${limit} örnek soru</b> açıktır. Tüm arşiv sınavlarına, çözümlere ve kitapçık sayfalarına erişim yalnızca veli hesabı üzerinden tanımlanır.</p>` +
      `<div class="panel" style="margin:12px 0;padding:14px"><b>Plan Seçenekleri</b><br><small>${oneTimeText} · ${monthlyText} · ${yearlyText}<br>İndirim/promosyon kodu destekli · En fazla 3 cihaz · Kart bilgisi sunucumuzda saklanmaz</small></div>` +
      `<p><small>Not: Üyelik süresi sona erse veya iptal edilse bile öğrencinizin çözdüğü sorular, yıldızları ve gelişim kayıtları silinmez.</small></p>` +
      `<div class="row" style="justify-content:flex-end;margin-top:12px"><button class="primary" onclick="this.closest('dialog').close()">Anladım</button></div>`;
    dlg.showModal();
    return true;
  }

  const api = {
    getConfig: () => ({ ...config }),
    configure,
    setAdapter,
    getSession,
    canAccessQuestion,
    canAccessFeature,
    verifyEntitlementWithServer,
    clearProtectedCaches,
    openParentUpgradeModal
  };

  if (root) root.SRAccess = api;
})(typeof window !== 'undefined' ? window : typeof globalThis !== 'undefined' ? globalThis : null);
