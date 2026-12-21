(function () {
  const KEY = 'unindra_ukm_anggota';
  const MIGRATED_KEY = 'unindra_anggota_migrated_v1';

  function getLocalIsoDate() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function getUkmList() {
    if (typeof StorageDB !== 'undefined' && typeof StorageDB.getUKM === 'function') {
      const list = StorageDB.getUKM();
      return Array.isArray(list) ? list : [];
    }
    return [];
  }

  function getPendaftarList() {
    if (typeof StorageDB !== 'undefined' && typeof StorageDB.getPendaftar === 'function') {
      const list = StorageDB.getPendaftar();
      return Array.isArray(list) ? list : [];
    }
    return [];
  }

  function resolveUkmMeta(rawUkm, ukmList) {
    const raw = String(rawUkm || '').trim();
    const lower = raw.toLowerCase();
    const list = Array.isArray(ukmList) ? ukmList : getUkmList();
    const found = list.find((u) => {
      const id = String(u.id || '').toLowerCase();
      const nama = String(u.nama || '').toLowerCase();
      return (id && id === lower) || (nama && nama === lower) || (id && lower.includes(id));
    });
    if (found) {
      return {
        ukmId: String(found.id || lower),
        ukmNama: String(found.nama || raw)
      };
    }
    return {
      ukmId: lower.replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'umum',
      ukmNama: raw || 'Umum'
    };
  }

  function normalizeKey(npm, ukmId) {
    return `${String(npm || '').trim().toLowerCase()}::${String(ukmId || '').trim().toLowerCase()}`;
  }

  function getAll() {
    try {
      const raw = localStorage.getItem(KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (_) {
      return [];
    }
  }

  function saveAll(list) {
    localStorage.setItem(KEY, JSON.stringify(Array.isArray(list) ? list : []));
  }

  function migrateFromPendaftarOnce() {
    if (localStorage.getItem(MIGRATED_KEY) === '1') return;

    const ukmList = getUkmList();
    const pendaftar = getPendaftarList();
    const current = getAll();
    const existingKeys = new Set(
      current.map((a) => normalizeKey(a.npm, a.ukmId))
    );

    let changed = false;
    pendaftar.forEach((p) => {
      if ((p.status || '').toLowerCase() !== 'diterima') return;
      const meta = resolveUkmMeta(p.ukm, ukmList);
      const key = normalizeKey(p.npm, meta.ukmId);
      if (existingKeys.has(key)) return;

      existingKeys.add(key);
      current.push({
        id: 'agt_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7),
        npm: String(p.npm || '').trim(),
        nama: String(p.nama || '').trim(),
        prodi: String(p.prodi || '-').trim(),
        whatsapp: String(p.whatsapp || '').trim(),
        ukmId: meta.ukmId,
        ukmNama: meta.ukmNama,
        tanggalGabung: getLocalIsoDate(),
        statusAnggota: 'Aktif'
      });
      changed = true;
    });

    if (changed) saveAll(current);
    localStorage.setItem(MIGRATED_KEY, '1');
  }

  function getQuotaInfo(ukmObj, list) {
    const anggotaList = Array.isArray(list) ? list : getAll();
    const kuotaRaw = ukmObj ? (ukmObj.kuota ?? ukmObj.quota ?? 0) : 0;
    const kuota = Math.max(0, Number(kuotaRaw) || 0);
    const targetId = String((ukmObj && ukmObj.id) || '').toLowerCase();
    const targetNama = String((ukmObj && ukmObj.nama) || '').toLowerCase();

    const aktif = anggotaList.filter((a) => {
      if ((a.statusAnggota || 'Aktif') !== 'Aktif') return false;
      const aId = String(a.ukmId || '').toLowerCase();
      const aNama = String(a.ukmNama || '').toLowerCase();
      return (targetId && aId === targetId) || (targetNama && aNama === targetNama);
    }).length;

    return {
      kuota,
      aktif,
      sisa: kuota > 0 ? Math.max(0, kuota - aktif) : null,
      isFull: kuota > 0 && aktif >= kuota
    };
  }

  function upsertFromPendaftar(pendaftar) {
    if (!pendaftar) return null;
    migrateFromPendaftarOnce();

    const ukmList = getUkmList();
    const meta = resolveUkmMeta(pendaftar.ukm, ukmList);
    const key = normalizeKey(pendaftar.npm, meta.ukmId);
    const current = getAll();

    let found = current.find((a) => normalizeKey(a.npm, a.ukmId) === key);
    let isNew = false;

    if (found) {
      found.nama = String(pendaftar.nama || found.nama).trim();
      found.prodi = String(pendaftar.prodi || found.prodi || '-').trim();
      if (pendaftar.whatsapp) {
        found.whatsapp = String(pendaftar.whatsapp).trim();
      }
      found.ukmId = meta.ukmId;
      found.ukmNama = meta.ukmNama;
      found.statusAnggota = 'Aktif';
    } else {
      isNew = true;
      found = {
        id: 'agt_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7),
        npm: String(pendaftar.npm || '').trim(),
        nama: String(pendaftar.nama || '').trim(),
        prodi: String(pendaftar.prodi || '-').trim(),
        whatsapp: String(pendaftar.whatsapp || '').trim(),
        ukmId: meta.ukmId,
        ukmNama: meta.ukmNama,
        tanggalGabung: getLocalIsoDate(),
        statusAnggota: 'Aktif'
      };
      current.push(found);
    }

    saveAll(current);
    const ukmObj = ukmList.find((u) => String(u.id || '').toLowerCase() === meta.ukmId.toLowerCase());
    return {
      item: found,
      isNew,
      quotaInfo: getQuotaInfo(ukmObj, current)
    };
  }

  function removeByPendaftar(pendaftar) {
    if (!pendaftar) return false;
    const ukmList = getUkmList();
    const meta = resolveUkmMeta(pendaftar.ukm, ukmList);
    const npmLower = String(pendaftar.npm || '').trim().toLowerCase();
    const namaLower = meta.ukmNama.toLowerCase();
    const key = normalizeKey(pendaftar.npm, meta.ukmId);

    const current = getAll();
    const filtered = current.filter((a) => {
      const sameKey = normalizeKey(a.npm, a.ukmId) === key;
      const sameNpmAndName =
        String(a.npm || '').trim().toLowerCase() === npmLower &&
        String(a.ukmNama || '').trim().toLowerCase() === namaLower;
      return !(sameKey || sameNpmAndName);
    });

    if (filtered.length !== current.length) {
      saveAll(filtered);
      return true;
    }
    return false;
  }

  function toggleStatus(id) {
    const current = getAll();
    const target = current.find((a) => a.id === id);
    if (!target) return null;
    target.statusAnggota =
      (target.statusAnggota || 'Aktif') === 'Aktif' ? 'Nonaktif' : 'Aktif';
    saveAll(current);
    return target;
  }

  function removeById(id) {
    const current = getAll();
    const idx = current.findIndex((a) => a.id === id);
    if (idx === -1) return null;
    const [removed] = current.splice(idx, 1);
    saveAll(current);
    return removed;
  }

  const store = {
    getAll,
    saveAll,
    resolveUkmMeta,
    migrateFromPendaftarOnce,
    upsertFromPendaftar,
    removeByPendaftar,
    toggleStatus,
    removeById,
    getQuotaInfo
  };

  window.AnggotaStore = store;

  if (typeof StorageDB !== 'undefined') {
    if (typeof StorageDB.getAnggota !== 'function') StorageDB.getAnggota = getAll;
    if (typeof StorageDB.saveAnggota !== 'function') StorageDB.saveAnggota = saveAll;
  }
})();
