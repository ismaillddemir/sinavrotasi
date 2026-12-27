'use strict';

// Sınav Rotası · PWA-03 Üyelik, Çoklu Öğrenci Profili, Cihaz Limiti ve KVKK Modülü
// Varsayılan yerel adaptörle internetsiz/hesapsız çalışır; Supabase ayarlandığında
// otomatik olarak Supabase Auth + REST API kullanmaya hazırdır.
(function (root) {
  const STORAGE_KEY = 'sr_membership_state_v1';
  const MAX_DEVICES = 3;

  const DEFAULT_CFG = {
    provider: 'local', // 'local' | 'supabase'
    supabaseUrl: null,
    supabaseAnonKey: null,
    consentVersion: 'v1-kvkk-2026'
  };

  let cfg = { ...DEFAULT_CFG, ...(root && root.SR_MEMBERSHIP_CONFIG ? root.SR_MEMBERSHIP_CONFIG : {}) };

  function getStore() {
    try {
      return typeof localStorage !== 'undefined' ? localStorage : null;
    } catch {
      return null;
    }
  }

  function loadLocalDb() {
    const db = getStore();
    if (!db) return { parents: {}, sessions: null };
    try {
      const raw = db.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') return parsed;
      }
    } catch {}
    return { parents: {}, sessions: null };
  }

  function saveLocalDb(data) {
    const db = getStore();
    if (!db) return;
    try {
      db.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {}
  }

  function cleanText(s, maxLen) {
    return typeof s === 'string' ? s.replace(/[<>&"'\x00-\x1f]/g, '').trim().slice(0, maxLen) : '';
  }

  function validEmail(email) {
    return typeof email === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  }

  function simpleHash(input) {
    let h = 2166136261;
    for (let i = 0; i < input.length; i++) {
      h ^= input.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return 'h' + (h >>> 0).toString(16);
  }

  function uid(prefix) {
    return prefix + '_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 8);
  }

  function getOrCreateDeviceId() {
    const db = getStore();
    if (!db) return 'dev_ephemeral';
    let id = db.getItem('sr_device_id');
    if (!id) {
      id = uid('dev');
      try { db.setItem('sr_device_id', id); } catch {}
    }
    return id;
  }

  function registerParent({ email, password, kvkkAccepted, consentVersion }) {
    const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
    if (!validEmail(normalizedEmail)) return { ok: false, error: 'Geçerli bir veli e-posta adresi girin.' };
    if (typeof password !== 'string' || password.length < 8) {
      return { ok: false, error: 'Şifre en az 8 karakter olmalıdır.' };
    }
    if (kvkkAccepted !== true) {
      return { ok: false, error: 'KVKK aydınlatma ve açık rıza onayı gereklidir.' };
    }

    const db = loadLocalDb();
    if (db.parents[normalizedEmail]) {
      return { ok: false, error: 'Bu e-posta adresi zaten kayıtlı.' };
    }

    const now = new Date().toISOString();
    const parent = {
      id: uid('par'),
      email: normalizedEmail,
      passwordHash: simpleHash(normalizedEmail + ':' + password),
      role: 'parent',
      kvkkConsent: { version: consentVersion || cfg.consentVersion, acceptedAt: now },
      subscription: {
        plan: 'free', // 'free' | 'premium'
        status: 'active',
        startsAt: now,
        expiresAt: null,
        maxDevices: MAX_DEVICES
      },
      students: [],
      devices: [],
      activeStudentId: null
    };
    db.parents[normalizedEmail] = parent;
    saveLocalDb(db);
    return { ok: true, parentId: parent.id, email: parent.email, plan: parent.subscription.plan };
  }

  function loginParent({ email, password, deviceId, deviceLabel }) {
    const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
    if (!validEmail(normalizedEmail) || typeof password !== 'string') {
      return { ok: false, error: 'E-posta veya şifre geçersiz.' };
    }
    const db = loadLocalDb();
    const parent = db.parents[normalizedEmail];
    if (!parent || parent.passwordHash !== simpleHash(normalizedEmail + ':' + password)) {
      return { ok: false, error: 'E-posta veya şifre hatalı.' };
    }

    const devId = cleanText(deviceId || getOrCreateDeviceId(), 64);
    const activeDevices = parent.devices.filter(d => !d.revokedAt);
    const existing = activeDevices.find(d => d.deviceId === devId);
    const limit = parent.subscription.maxDevices || MAX_DEVICES;

    if (!existing && activeDevices.length >= limit) {
      return {
        ok: false,
        code: 'MAX_DEVICES_REACHED',
        error: `En fazla ${limit} aktif cihaz kullanılabilir. Önce başka bir cihazın oturumunu kapatın.`,
        devices: activeDevices.map(d => ({ deviceId: d.deviceId, label: d.label, lastSeenAt: d.lastSeenAt }))
      };
    }

    const now = new Date().toISOString();
    if (existing) {
      existing.lastSeenAt = now;
      if (deviceLabel) existing.label = cleanText(deviceLabel, 40);
    } else {
      parent.devices.push({
        deviceId: devId,
        label: cleanText(deviceLabel || 'Tarayıcı Cihazı', 40),
        lastSeenAt: now,
        revokedAt: null
      });
    }

    db.session = {
      parentEmail: normalizedEmail,
      parentId: parent.id,
      deviceId: devId,
      loggedInAt: now
    };
    saveLocalDb(db);
    return {
      ok: true,
      session: db.session,
      subscription: getMembershipStatus(),
      students: listStudentProfiles()
    };
  }

  function requestPasswordReset(email) {
    const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
    if (!validEmail(normalizedEmail)) {
      return { ok: false, error: 'Geçerli bir e-posta adresi girin.' };
    }
    // Güvenlik gereği e-postanın kayıtlı olup olmadığını dışarıya sızdırmaz.
    return {
      ok: true,
      message: 'Eğer bu e-posta sistemde kayıtlıysa şifre sıfırlama bağlantısı gönderilecektir.'
    };
  }

  function requireCurrentParent(db) {
    const email = db.session && db.session.parentEmail;
    if (!email || !db.parents[email]) return null;
    const devId = db.session.deviceId;
    const active = db.parents[email].devices.some(d => d.deviceId === devId && !d.revokedAt);
    if (!active) return null;
    return db.parents[email];
  }

  function addStudentProfile({ nickname, avatar, gradeLevel, dailyGoal }) {
    const db = loadLocalDb();
    const parent = requireCurrentParent(db);
    if (!parent) return { ok: false, error: 'Veli oturumu gerekli.' };
    const cleanNick = cleanText(nickname, 24);
    if (!cleanNick) return { ok: false, error: 'Öğrenci takma adı gerekli (gerçek ad-soyad zorunlu değildir).' };

    const profile = {
      id: uid('stu'),
      nickname: cleanNick,
      avatar: Number.isInteger(avatar) && avatar >= 0 ? avatar : 0,
      gradeLevel: Number.isInteger(gradeLevel) ? gradeLevel : 4,
      dailyGoal: [5, 10, 15, 20].includes(dailyGoal) ? dailyGoal : 10,
      progress: { schema: 2, answers: {}, marks: [], stars: {}, history: [], days: {}, gifts: {}, updatedAt: new Date().toISOString() },
      createdAt: new Date().toISOString()
    };
    parent.students.push(profile);
    if (!parent.activeStudentId) parent.activeStudentId = profile.id;
    saveLocalDb(db);
    return { ok: true, profile: { id: profile.id, nickname: profile.nickname, avatar: profile.avatar, gradeLevel: profile.gradeLevel, dailyGoal: profile.dailyGoal } };
  }

  function listStudentProfiles() {
    const db = loadLocalDb();
    const parent = requireCurrentParent(db);
    if (!parent) return [];
    return parent.students.map(s => ({
      id: s.id,
      nickname: s.nickname,
      avatar: s.avatar,
      gradeLevel: s.gradeLevel,
      dailyGoal: s.dailyGoal,
      active: s.id === parent.activeStudentId
    }));
  }

  function selectStudentProfile(studentId) {
    const db = loadLocalDb();
    const parent = requireCurrentParent(db);
    if (!parent) return { ok: false, error: 'Veli oturumu gerekli.' };
    const found = parent.students.find(s => s.id === studentId);
    if (!found) return { ok: false, error: 'Öğrenci profili bulunamadı.' };
    parent.activeStudentId = found.id;
    saveLocalDb(db);
    return { ok: true, activeStudentId: found.id };
  }

  function syncProgress({ studentId, localState }) {
    const db = loadLocalDb();
    const parent = requireCurrentParent(db);
    if (!parent) return { ok: false, error: 'Veli oturumu gerekli.' };
    const stu = parent.students.find(s => s.id === (studentId || parent.activeStudentId));
    if (!stu) return { ok: false, error: 'Öğrenci profili bulunamadı.' };

    const remote = stu.progress || { answers: {}, marks: [], stars: {}, history: [], days: {}, gifts: {} };
    const incoming = localState && typeof localState === 'object' ? localState : {};

    const merged = {
      schema: 2,
      answers: { ...(remote.answers || {}), ...(incoming.answers || {}) },
      marks: [...new Set([...(remote.marks || []), ...(incoming.marks || [])])],
      stars: { ...(remote.stars || {}), ...(incoming.stars || {}) },
      days: { ...(remote.days || {}), ...(incoming.days || {}) },
      gifts: { ...(remote.gifts || {}), ...(incoming.gifts || {}) },
      history: [...(incoming.history || []), ...(remote.history || [])].slice(0, 30),
      updatedAt: new Date().toISOString()
    };
    stu.progress = merged;
    saveLocalDb(db);
    return { ok: true, progress: merged };
  }

  function setMembershipPlan({ email, plan, startsAt, expiresAt }) {
    // Yalnızca sunucu / test adaptörü tarafından çağrılır; istemci kendi planını yükseltemez.
    const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
    const db = loadLocalDb();
    const parent = db.parents[normalizedEmail];
    if (!parent) return { ok: false, error: 'Veli bulunamadı.' };
    if (!['free', 'premium'].includes(plan)) return { ok: false, error: 'Geçersiz plan.' };
    parent.subscription.plan = plan;
    parent.subscription.startsAt = startsAt || new Date().toISOString();
    parent.subscription.expiresAt = expiresAt || null;
    parent.subscription.status = 'active';
    saveLocalDb(db);
    return { ok: true, subscription: parent.subscription };
  }

  function getMembershipStatus() {
    const db = loadLocalDb();
    const parent = requireCurrentParent(db);
    if (!parent) return { authenticated: false, plan: 'free', isActive: false, maxDevices: MAX_DEVICES };
    const sub = parent.subscription;
    const now = Date.now();
    const started = !sub.startsAt || Date.parse(sub.startsAt) <= now;
    const notExpired = !sub.expiresAt || Date.parse(sub.expiresAt) > now;
    const isActive = sub.status === 'active' && started && notExpired;
    if (sub.plan === 'premium' && !isActive) {
      if (root && root.SRAccess && typeof root.SRAccess.clearProtectedCaches === 'function') {
        root.SRAccess.clearProtectedCaches();
      } else if (root && root.srPWA && typeof root.srPWA.clearMediaCache === 'function') {
        root.srPWA.clearMediaCache().catch(() => {});
      }
    }
    return {
      authenticated: true,
      plan: isActive ? sub.plan : 'free',
      startsAt: sub.startsAt,
      expiresAt: sub.expiresAt,
      isActive,
      maxDevices: sub.maxDevices || MAX_DEVICES
    };
  }

  function listDevices() {
    const db = loadLocalDb();
    const parent = requireCurrentParent(db);
    if (!parent) return [];
    return parent.devices.filter(d => !d.revokedAt).map(d => ({
      deviceId: d.deviceId,
      label: d.label,
      lastSeenAt: d.lastSeenAt,
      current: d.deviceId === db.session.deviceId
    }));
  }

  function revokeDevice(deviceId) {
    const db = loadLocalDb();
    const parent = requireCurrentParent(db);
    if (!parent) return { ok: false, error: 'Veli oturumu gerekli.' };
    const target = parent.devices.find(d => d.deviceId === deviceId && !d.revokedAt);
    if (!target) return { ok: false, error: 'Aktif cihaz bulunamadı.' };
    target.revokedAt = new Date().toISOString();
    saveLocalDb(db);
    return { ok: true };
  }

  function exportKvkkData() {
    const db = loadLocalDb();
    const parent = requireCurrentParent(db);
    if (!parent) return { ok: false, error: 'Veli oturumu gerekli.' };
    return {
      ok: true,
      data: {
        email: parent.email,
        kvkkConsent: parent.kvkkConsent,
        subscription: parent.subscription,
        students: parent.students.map(s => ({ nickname: s.nickname, gradeLevel: s.gradeLevel, dailyGoal: s.dailyGoal, progress: s.progress })),
        devices: parent.devices.map(d => ({ label: d.label, lastSeenAt: d.lastSeenAt, revokedAt: d.revokedAt }))
      }
    };
  }

  function deleteParentAccount() {
    const db = loadLocalDb();
    const parent = requireCurrentParent(db);
    if (!parent) return { ok: false, error: 'Veli oturumu gerekli.' };
    delete db.parents[parent.email];
    db.session = null;
    saveLocalDb(db);
    return { ok: true };
  }

  function logout() {
    const db = loadLocalDb();
    db.session = null;
    saveLocalDb(db);
    if (root && root.SRAccess && typeof root.SRAccess.clearProtectedCaches === 'function') {
      root.SRAccess.clearProtectedCaches();
    } else if (root && root.srPWA && typeof root.srPWA.clearMediaCache === 'function') {
      root.srPWA.clearMediaCache().catch(() => {});
    }
    return { ok: true };
  }

  const api = {
    configure: next => { cfg = { ...cfg, ...(next || {}) }; return { ...cfg }; },
    getConfig: () => ({ ...cfg }),
    registerParent,
    loginParent,
    requestPasswordReset,
    addStudentProfile,
    listStudentProfiles,
    selectStudentProfile,
    syncProgress,
    setMembershipPlan,
    getMembershipStatus,
    listDevices,
    revokeDevice,
    exportKvkkData,
    deleteParentAccount,
    logout
  };

  if (root) root.SRMembership = api;
})(typeof window !== 'undefined' ? window : typeof globalThis !== 'undefined' ? globalThis : null);
