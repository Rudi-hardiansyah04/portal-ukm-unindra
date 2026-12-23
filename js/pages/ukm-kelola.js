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

  function escapeHtml(val) {
    return String(val ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function showToast(message) {
    const old = document.getElementById('adminToastNotice');
    if (old) old.remove();

    const toast = document.createElement('div');
    toast.id = 'adminToastNotice';
    toast.textContent = message;
    toast.style.cssText =
      'position:fixed;bottom:1.5rem;left:50%;transform:translateX(-50%);background:#0f172a;color:#fff;padding:0.65rem 1.15rem;border-radius:10px;font-size:0.86rem;font-weight:600;z-index:100000;box-shadow:0 10px 25px rgba(15,23,42,0.28);max-width:90vw;text-align:center;';
    document.body.appendChild(toast);

    setTimeout(() => {
      toast.remove();
    }, 3000);
  }

  function showConfirmModal({
    title,
    message,
    details = [],
    confirmText = 'Ya, Lanjutkan',
    cancelText = 'Batal',
    confirmColor = '#002855',
    showCancel = true,
    onConfirm
  }) {
    const old = document.getElementById('ukmModalOverlay');
    if (old) old.remove();

    const overlay = document.createElement('div');
    overlay.id = 'ukmModalOverlay';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.style.cssText =
      'position:fixed;inset:0;background:rgba(15,23,42,0.55);display:flex;align-items:center;justify-content:center;padding:1rem;z-index:99999;';

    const box = document.createElement('div');
    box.style.cssText =
      'background:#ffffff;color:#1e293b;width:100%;max-width:440px;max-height:90vh;overflow-y:auto;border-radius:14px;padding:1.35rem;box-shadow:0 20px 45px rgba(15,23,42,0.3);font-family:inherit;';

    const heading = document.createElement('h3');
    heading.textContent = title;
    heading.style.cssText = 'margin:0 0 0.5rem;font-size:1.1rem;color:#002855;';

    const desc = document.createElement('p');
    desc.textContent = message;
    desc.style.cssText = 'margin:0 0 0.9rem;font-size:0.92rem;color:#475569;line-height:1.5;';

    box.appendChild(heading);
    box.appendChild(desc);

    if (Array.isArray(details) && details.length > 0) {
      const summary = document.createElement('div');
      summary.style.cssText =
        'background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:0.75rem 0.9rem;margin-bottom:1.15rem;display:grid;gap:0.35rem;font-size:0.84rem;';
      details.forEach(([label, value]) => {
        const row = document.createElement('div');
        row.style.cssText = 'display:flex;gap:0.5rem;justify-content:space-between;align-items:flex-start;';
        const k = document.createElement('span');
        k.textContent = label;
        k.style.cssText = 'color:#64748b;font-weight:600;flex-shrink:0;';
        const v = document.createElement('span');
        v.textContent = value;
        v.style.cssText = 'color:#0f172a;font-weight:700;text-align:right;word-break:break-word;';
        row.appendChild(k);
        row.appendChild(v);
        summary.appendChild(row);
      });
      box.appendChild(summary);
    }

    const actions = document.createElement('div');
    actions.style.cssText = 'display:flex;justify-content:flex-end;gap:0.7rem;flex-wrap:wrap;';

    const closeModal = () => {
      document.removeEventListener('keydown', onKeyDown);
      overlay.remove();
    };

    const onKeyDown = (e) => {
      if (e.key === 'Escape') closeModal();
    };

    if (showCancel) {
      const cancelBtn = document.createElement('button');
      cancelBtn.type = 'button';
      cancelBtn.textContent = cancelText;
      cancelBtn.style.cssText =
        'background:#f1f5f9;color:#0f172a;border:1px solid #cbd5e1;border-radius:8px;padding:0.52rem 1.05rem;font-size:0.86rem;font-weight:600;cursor:pointer;';
      cancelBtn.addEventListener('click', closeModal);
      actions.appendChild(cancelBtn);
    }

    const okBtn = document.createElement('button');
    okBtn.type = 'button';
    okBtn.textContent = confirmText;
    okBtn.style.cssText =
      `background:${confirmColor};color:#ffffff;border:none;border-radius:8px;padding:0.52rem 1.15rem;font-size:0.86rem;font-weight:700;cursor:pointer;`;
    okBtn.addEventListener('click', () => {
      closeModal();
      if (typeof onConfirm === 'function') onConfirm();
    });

    actions.appendChild(okBtn);
    box.appendChild(actions);
    overlay.appendChild(box);
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) closeModal();
    });
    document.addEventListener('keydown', onKeyDown);
    document.body.appendChild(overlay);
    okBtn.focus();
  }

  function showAlertModal({ title = 'Informasi', message, buttonText = 'Mengerti' }) {
    showConfirmModal({
      title,
      message,
      confirmText: buttonText,
      confirmColor: '#002855',
      showCancel: false
    });
  }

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

  const session =
    typeof SessionManager !== 'undefined' && typeof SessionManager.getUser === 'function'
      ? SessionManager.getUser()
      : null;

  if (!session) {
    window.location.href = '../auth/login.html';
    return;
  }

  const isAdmin = session.role === 'admin' || session.ukmId === 'all';

  function isOwnedUkm(ukm) {
    if (isAdmin) return true;
    const target = (session.ukmId || '').toLowerCase();
    const id = (ukm.id || '').toLowerCase();
    return Boolean(target && (id === target || id.includes(target)));
  }

  const roleInfo = document.getElementById('adminRoleInfo');
  if (roleInfo) {
    roleInfo.textContent = isAdmin
      ? `Login sebagai: ${session.nama}`
      : `Login sebagai: ${session.nama}`;
  }

  const logoutBtn = document.getElementById('logoutBtn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
      if (typeof SessionManager !== 'undefined') SessionManager.logout();
      window.location.href = '../auth/login.html';
    });
  }

  const tbody = document.getElementById('ukmTableBody');
  const formCard = document.getElementById('ukmFormCard');
  const form = document.getElementById('ukmManageForm');
  const formTitle = document.getElementById('formUkmTitle');
  const namaInput = document.getElementById('ukmNama');
  const cancelBtn = document.getElementById('cancelEditBtn');

  function resetFormState() {
    form.reset();
    document.getElementById('editUkmId').value = '';
    cancelBtn.style.display = 'none';
    formTitle.classList.remove('is-editing');
    if (isAdmin) {
      form.style.display = '';
      namaInput.readOnly = false;
      formTitle.textContent = 'Tambah / Edit Data UKM';
    } else {
      form.style.display = 'none';
      namaInput.readOnly = true;
      formTitle.textContent = 'Klik tombol Edit pada UKM Anda untuk memperbarui data.';
    }
  }

  function setEditTitle(ukmNama) {
    formTitle.innerHTML = '';
    const textSpan = document.createElement('span');
    textSpan.textContent = `Edit Data: ${ukmNama}`;
    const pill = document.createElement('span');
    pill.className = 'ukm-edit-pill';
    pill.textContent = 'Mode Edit';
    formTitle.appendChild(textSpan);
    formTitle.appendChild(pill);
    formTitle.classList.add('is-editing');
  }

  function renderTable() {
    const list = loadUkmList().filter(isOwnedUkm);

    if (!list.length) {
      tbody.innerHTML =
        '<tr><td colspan="6" style="padding:1rem;text-align:center;color:#64748b;">Belum ada data UKM yang dapat dikelola.</td></tr>';
      return;
    }

    tbody.innerHTML = list
      .map(
        (u) => `
        <tr style="border-bottom:1px solid #e2e8f0;">
          <td style="padding:0.65rem;font-weight:700;color:#002855;">${escapeHtml(u.nama)}</td>
          <td style="padding:0.65rem;">${escapeHtml(u.kategori || '-')}</td>
          <td style="padding:0.65rem;font-size:0.84rem;">${escapeHtml(u.jadwal || '-')}<br><span style="color:#64748b;">${escapeHtml(u.lokasi || '')}</span></td>
          <td style="padding:0.65rem;">${escapeHtml(u.kuota || 0)} mhs</td>
          <td style="padding:0.65rem;">
            <span style="padding:0.2rem 0.6rem;border-radius:999px;font-size:0.78rem;font-weight:700;background:${u.status === 'Ditutup' ? '#fee2e2;color:#991b1b' : '#dcfce7;color:#166534'};">
              ${escapeHtml(u.status || 'Terbuka')}
            </span>
          </td>
          <td style="padding:0.65rem;display:flex;gap:0.45rem;flex-wrap:wrap;">
            <button type="button" class="btn btn-outline btn-edit-ukm" data-id="${escapeHtml(u.id)}" style="padding:0.3rem 0.65rem;font-size:0.8rem;">Edit</button>
            ${
              isAdmin
                ? `<button type="button" class="btn btn-outline btn-del-ukm" data-id="${escapeHtml(u.id)}" style="padding:0.3rem 0.65rem;font-size:0.8rem;border-color:#ef4444;color:#dc2626;">Hapus</button>`
                : ''
            }
          </td>
        </tr>`
      )
      .join('');

    tbody.querySelectorAll('.btn-edit-ukm').forEach((btn) => {
      btn.addEventListener('click', () => {
        const item = loadUkmList().find((x) => x.id === btn.dataset.id);
        if (!item || !isOwnedUkm(item)) return;

        document.getElementById('editUkmId').value = item.id;
        namaInput.value = item.nama;
        namaInput.readOnly = !isAdmin;
        document.getElementById('ukmKategori').value = item.kategori || 'Olahraga';
        document.getElementById('ukmJadwal').value = item.jadwal || '';
        document.getElementById('ukmLokasi').value = item.lokasi || '';
        document.getElementById('ukmKuota').value = item.kuota || 45;
        document.getElementById('ukmStatus').value = item.status || 'Terbuka';
        document.getElementById('ukmDeskripsi').value = item.deskripsi || '';
        setEditTitle(item.nama);
        form.style.display = '';
        cancelBtn.style.display = 'inline-flex';
        if (formCard) {
          formCard.scrollIntoView({ behavior: 'smooth', block: 'start' });
        } else {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      });
    });

    if (isAdmin) {
      tbody.querySelectorAll('.btn-del-ukm').forEach((btn) => {
        btn.addEventListener('click', () => {
          const item = loadUkmList().find((x) => x.id === btn.dataset.id);
          if (!item) return;

          showConfirmModal({
            title: 'Hapus Data UKM',
            message: `Yakin ingin menghapus "${item.nama}" dari daftar UKM?`,
            confirmText: 'Ya, Hapus',
            confirmColor: '#dc2626',
            onConfirm: () => {
              const updated = loadUkmList().filter((x) => x.id !== item.id);
              saveUkmList(updated);
              if (document.getElementById('editUkmId').value === item.id) {
                resetFormState();
              }
              renderTable();
              showToast(`Data UKM "${item.nama}" berhasil dihapus.`);
            }
          });
        });
      });
    }
  }

  cancelBtn.addEventListener('click', resetFormState);

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const list = loadUkmList();
    const editId = document.getElementById('editUkmId').value;
    const idx = editId ? list.findIndex((x) => x.id === editId) : -1;

    if (!isAdmin && (!editId || idx === -1 || !isOwnedUkm(list[idx]))) {
      showAlertModal({
        title: 'Akses Ditolak',
        message: 'Pengurus hanya dapat mengedit data UKM miliknya sendiri.'
      });
      return;
    }

    const rawNama = !isAdmin && idx !== -1 ? list[idx].nama : namaInput.value.trim();
    if (!rawNama) {
      showAlertModal({
        title: 'Data Belum Lengkap',
        message: 'Nama UKM wajib diisi.'
      });
      namaInput.focus();
      return;
    }

    let targetId = editId || rawNama.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    if (!targetId) targetId = 'ukm-' + Date.now();
    if (!editId && list.some((x) => x.id === targetId)) {
      targetId = `${targetId}-${Date.now().toString().slice(-4)}`;
    }

    const payload = {
      id: targetId,
      nama: rawNama,
      kategori: document.getElementById('ukmKategori').value,
      jadwal: document.getElementById('ukmJadwal').value.trim(),
      lokasi: document.getElementById('ukmLokasi').value.trim(),
      kuota: Number(document.getElementById('ukmKuota').value),
      status: document.getElementById('ukmStatus').value,
      deskripsi: document.getElementById('ukmDeskripsi').value.trim()
    };

    const isEditing = idx !== -1;
    showConfirmModal({
      title: isEditing ? 'Konfirmasi Simpan Perubahan' : 'Konfirmasi Tambah UKM Baru',
      message: isEditing
        ? 'Pastikan perubahan data UKM berikut sudah benar sebelum disimpan:'
        : 'Pastikan data UKM baru berikut sudah benar sebelum disimpan:',
      details: [
        ['Nama UKM', payload.nama],
        ['Kategori', payload.kategori],
        ['Jadwal', payload.jadwal],
        ['Lokasi', payload.lokasi],
        ['Kuota', `${payload.kuota} mahasiswa`],
        ['Status', payload.status]
      ],
      confirmText: 'Ya, Simpan',
      confirmColor: '#002855',
      onConfirm: () => {
        const latestList = loadUkmList();
        const latestIdx = editId ? latestList.findIndex((x) => x.id === editId) : -1;

        if (latestIdx !== -1) {
          latestList[latestIdx] = { ...latestList[latestIdx], ...payload };
        } else if (isAdmin) {
          latestList.push(payload);
        } else {
          showAlertModal({
            title: 'Akses Ditolak',
            message: 'Pengurus hanya dapat mengedit data UKM miliknya sendiri.'
          });
          return;
        }

        saveUkmList(latestList);
        resetFormState();
        renderTable();
        showToast(
          isEditing
            ? `Data UKM "${payload.nama}" berhasil diperbarui.`
            : `UKM baru "${payload.nama}" berhasil ditambahkan.`
        );
      }
    });
  });

  resetFormState();
  renderTable();
});
