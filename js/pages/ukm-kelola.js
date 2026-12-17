document.addEventListener('DOMContentLoaded', () => {
  const STORAGE_KEY = 'unindra_ukm_list_v1';

  const defaultData = [
    {
      id: 'bavera',
      nama: 'UKM Bavera (Badminton)',
      kategori: 'Olahraga',
      jadwal: 'Selasa & Jumat, 16.00 - 19.00 WIB',
      lokasi: 'GOR Kampus B UNINDRA Gedong',
      kuota: 45,
      status: 'Terbuka',
      deskripsi: 'Unit Kegiatan Mahasiswa bulutangkis UNINDRA untuk latihan rutin dan turnamen antar-kampus.'
    },
    {
      id: 'ldk',
      nama: 'LDK Al-Ikhlas UNINDRA',
      kategori: 'Kerohanian',
      jadwal: 'Kamis, 15.30 - 17.30 WIB',
      lokasi: 'Masjid Kampus A Nangka',
      kuota: 60,
      status: 'Terbuka',
      deskripsi: 'Lembaga Dakwah Kampus pembinaan karakter islami dan kegiatan sosial mahasiswa.'
    },
    {
      id: 'mapala',
      nama: 'Mapala Rafflesia UNINDRA',
      kategori: 'Pecinta Alam & Sosial',
      jadwal: 'Sabtu, 09.00 - 14.00 WIB',
      lokasi: 'Sekretariat UKM Kampus Gedong',
      kuota: 35,
      status: 'Terbuka',
      deskripsi: 'Organisasi mahasiswa pecinta alam, konservasi lingkungan, dan ekspedisi gunung hutan.'
    }
  ];

  function loadUkmList() {
    if (typeof StorageDB !== 'undefined' && typeof StorageDB.getUKM === 'function') {
      const data = StorageDB.getUKM();
      if (Array.isArray(data) && data.length > 0) return data;
    }
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if (Array.isArray(saved) && saved.length > 0) return saved;
    } catch (_) {}
    localStorage.setItem(STORAGE_KEY, JSON.stringify(defaultData));
    return defaultData;
  }

  function saveUkmList(list) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    if (typeof StorageDB !== 'undefined' && typeof StorageDB.saveUKM === 'function') {
      StorageDB.saveUKM(list);
    }
  }

  const session = typeof SessionManager !== 'undefined' ? SessionManager.getSession() : null;
  const roleInfo = document.getElementById('adminRoleInfo');
  if (session && roleInfo) {
    roleInfo.textContent = `Login sebagai: ${session.nama} (${session.role.toUpperCase()})`;
  }

  const logoutBtn = document.getElementById('logoutBtn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
      if (typeof SessionManager !== 'undefined') SessionManager.logout();
      window.location.href = '../auth/login.html';
    });
  }

  const tbody = document.getElementById('ukmTableBody');
  const form = document.getElementById('ukmManageForm');
  const cancelBtn = document.getElementById('cancelEditBtn');

  function renderTable() {
    let list = loadUkmList();
    // Jika login sebagai pengurus UKM Bavera, tampilkan Bavera; jika admin kampus, tampilkan semua
    if (session && session.ukmId && session.ukmId !== 'all') {
      list = list.filter((u) => (u.id || '').toLowerCase().includes(session.ukmId.toLowerCase()));
    }

    if (!list.length) {
      tbody.innerHTML = '<tr><td colspan="6" style="padding:1rem;text-align:center;color:#64748b;">Belum ada data UKM. Tambahkan melalui form di atas.</td></tr>';
      return;
    }

    tbody.innerHTML = list
      .map(
        (u) => `
        <tr style="border-bottom:1px solid #e2e8f0;">
          <td style="padding:0.65rem;font-weight:700;color:#002855;">${u.nama}</td>
          <td style="padding:0.65rem;">${u.kategori || '-'}</td>
          <td style="padding:0.65rem;font-size:0.84rem;">${u.jadwal || '-'}<br><span style="color:#64748b;">${u.lokasi || ''}</span></td>
          <td style="padding:0.65rem;">${u.kuota || 0} mhs</td>
          <td style="padding:0.65rem;">
            <span style="padding:0.2rem 0.6rem;border-radius:999px;font-size:0.78rem;font-weight:700;background:${u.status === 'Ditutup' ? '#fee2e2;color:#991b1b' : '#dcfce7;color:#166534'};">
              ${u.status || 'Terbuka'}
            </span>
          </td>
          <td style="padding:0.65rem;display:flex;gap:0.4rem;flex-wrap:wrap;">
            <button type="button" class="btn btn-outline btn-edit-ukm" data-id="${u.id}" style="padding:0.3rem 0.65rem;font-size:0.8rem;">Edit</button>
            <button type="button" class="btn btn-outline btn-del-ukm" data-id="${u.id}" style="padding:0.3rem 0.65rem;font-size:0.8rem;border-color:#ef4444;color:#dc2626;">Hapus</button>
          </td>
        </tr>`
      )
      .join('');

    tbody.querySelectorAll('.btn-edit-ukm').forEach((btn) => {
      btn.addEventListener('click', () => {
        const item = loadUkmList().find((x) => x.id === btn.dataset.id);
        if (!item) return;
        document.getElementById('editUkmId').value = item.id;
        document.getElementById('ukmNama').value = item.nama;
        document.getElementById('ukmKategori').value = item.kategori || 'Olahraga';
        document.getElementById('ukmJadwal').value = item.jadwal || '';
        document.getElementById('ukmLokasi').value = item.lokasi || '';
        document.getElementById('ukmKuota').value = item.kuota || 45;
        document.getElementById('ukmStatus').value = item.status || 'Terbuka';
        document.getElementById('ukmDeskripsi').value = item.deskripsi || '';
        document.getElementById('formUkmTitle').textContent = 'Edit Data: ' + item.nama;
        cancelBtn.style.display = 'inline-block';
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    });

    tbody.querySelectorAll('.btn-del-ukm').forEach((btn) => {
      btn.addEventListener('click', () => {
        const updated = loadUkmList().filter((x) => x.id !== btn.dataset.id);
        saveUkmList(updated);
        renderTable();
      });
    });
  }

  cancelBtn.addEventListener('click', () => {
    form.reset();
    document.getElementById('editUkmId').value = '';
    document.getElementById('formUkmTitle').textContent = 'Tambah / Edit Data UKM';
    cancelBtn.style.display = 'none';
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const list = loadUkmList();
    const editId = document.getElementById('editUkmId').value;
    const payload = {
      id: editId || document.getElementById('ukmNama').value.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      nama: document.getElementById('ukmNama').value.trim(),
      kategori: document.getElementById('ukmKategori').value,
      jadwal: document.getElementById('ukmJadwal').value.trim(),
      lokasi: document.getElementById('ukmLokasi').value.trim(),
      kuota: Number(document.getElementById('ukmKuota').value),
      status: document.getElementById('ukmStatus').value,
      deskripsi: document.getElementById('ukmDeskripsi').value.trim()
    };

    const idx = list.findIndex((x) => x.id === editId);
    if (idx !== -1) {
      list[idx] = payload;
    } else {
      list.push(payload);
    }

    saveUkmList(list);
    form.reset();
    document.getElementById('editUkmId').value = '';
    document.getElementById('formUkmTitle').textContent = 'Tambah / Edit Data UKM';
    cancelBtn.style.display = 'none';
    renderTable();
  });

  renderTable();
});
