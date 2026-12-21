(function () {
  const MONTH_ID = [
    'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun',
    'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'
  ];

  function escapeHtml(val) {
    return String(val ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function normalizeWaDigits(raw) {
    let digits = String(raw || '').replace(/\D/g, '');
    if (!digits) return '';
    if (digits.startsWith('0')) {
      digits = '62' + digits.slice(1);
    } else if (digits.startsWith('8')) {
      digits = '62' + digits;
    }
    return digits;
  }

  function formatWaDisplay(raw) {
    const wa = normalizeWaDigits(raw);
    if (!wa) return '';
    return wa.startsWith('62') ? '0' + wa.slice(2) : '+' + wa;
  }

  function buildWaCellHtml(member) {
    const digits = normalizeWaDigits(member.whatsapp);
    if (!digits) return '<span class="wa-empty">-</span>';

    const display = formatWaDisplay(digits);
    const nama = String(member.nama || 'Anggota').trim();
    const ukmNama = String(member.ukmNama || member.ukmId || 'UKM').trim();
    const message = `Halo ${nama}, kami dari Pengurus ${ukmNama} UNINDRA. `;
    const href = `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;

    return `
      <div class="wa-cell">
        <span class="wa-number">${escapeHtml(display)}</span>
        <a href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer" class="btn-wa">Chat WA</a>
      </div>
    `;
  }

  function formatIndoDate(iso) {
    if (!iso || typeof iso !== 'string') return '-';
    const parts = iso.split('-');
    if (parts.length !== 3) return escapeHtml(iso);
    const y = parts[0];
    const mIdx = Number(parts[1]) - 1;
    const d = Number(parts[2]);
    if (Number.isNaN(mIdx) || mIdx < 0 || mIdx > 11 || Number.isNaN(d)) {
      return escapeHtml(iso);
    }
    return `${d} ${MONTH_ID[mIdx]} ${y}`;
  }

  function getActiveUser() {
    if (typeof SessionManager !== 'undefined' && typeof SessionManager.getUser === 'function') {
      return SessionManager.getUser();
    }
    try {
      const raw = localStorage.getItem('unindra_admin_session');
      if (!raw || raw === 'false' || raw === 'null' || raw === 'active') return null;
      return JSON.parse(raw);
    } catch (_) {
      return null;
    }
  }

  function isAdminUser(user) {
    return Boolean(user && (user.role === 'admin' || user.ukmId === 'all'));
  }

  function matchMemberToUser(member, user, ukmList) {
    if (isAdminUser(user)) return true;
    if (!user || !user.ukmId) return false;
    const targetId = String(user.ukmId).toLowerCase();
    const matchedUkm = ukmList.find((u) => String(u.id || '').toLowerCase() === targetId);
    const mId = String(member.ukmId || '').toLowerCase();
    const mNama = String(member.ukmNama || '').toLowerCase();
    return (
      mId === targetId ||
      mId.includes(targetId) ||
      (matchedUkm && mNama === String(matchedUkm.nama || '').toLowerCase()) ||
      mNama.includes(targetId)
    );
  }

  function showToast(message) {
    const old = document.getElementById('adminToastNotice');
    if (old) old.remove();

    const toast = document.createElement('div');
    toast.id = 'adminToastNotice';
    toast.textContent = message;
    toast.style.cssText =
      'position:fixed;bottom:1.5rem;left:50%;transform:translateX(-50%);background:#0f172a;color:#fff;padding:0.65rem 1.1rem;border-radius:10px;font-size:0.86rem;font-weight:600;z-index:100000;box-shadow:0 10px 25px rgba(15,23,42,0.28);max-width:90vw;text-align:center;';
    document.body.appendChild(toast);

    setTimeout(() => {
      toast.remove();
    }, 2800);
  }

  function showConfirmModal({
    title,
    message,
    confirmText = 'Ya, Lanjutkan',
    confirmColor = '#dc2626',
    onConfirm
  }) {
    const old = document.getElementById('adminConfirmOverlay');
    if (old) old.remove();

    const overlay = document.createElement('div');
    overlay.id = 'adminConfirmOverlay';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.style.cssText =
      'position:fixed;inset:0;background:rgba(15,23,42,0.55);display:flex;align-items:center;justify-content:center;padding:1rem;z-index:99999;';

    const box = document.createElement('div');
    box.style.cssText =
      'background:#ffffff;color:#1e293b;width:100%;max-width:420px;max-height:90vh;overflow-y:auto;border-radius:14px;padding:1.35rem;box-shadow:0 20px 45px rgba(15,23,42,0.3);font-family:inherit;';

    const heading = document.createElement('h3');
    heading.textContent = title;
    heading.style.cssText = 'margin:0 0 0.5rem;font-size:1.1rem;color:#002855;';

    const desc = document.createElement('p');
    desc.textContent = message;
    desc.style.cssText = 'margin:0 0 1.25rem;font-size:0.92rem;color:#475569;line-height:1.5;';

    const actions = document.createElement('div');
    actions.style.cssText = 'display:flex;justify-content:flex-end;gap:0.6rem;flex-wrap:wrap;';

    const cancelBtn = document.createElement('button');
    cancelBtn.type = 'button';
    cancelBtn.textContent = 'Batal';
    cancelBtn.style.cssText =
      'background:#f1f5f9;color:#0f172a;border:1px solid #cbd5e1;border-radius:8px;padding:0.5rem 1rem;font-size:0.86rem;font-weight:600;cursor:pointer;';

    const okBtn = document.createElement('button');
    okBtn.type = 'button';
    okBtn.textContent = confirmText;
    okBtn.style.cssText =
      `background:${confirmColor};color:#ffffff;border:none;border-radius:8px;padding:0.5rem 1rem;font-size:0.86rem;font-weight:700;cursor:pointer;`;

    const closeModal = () => {
      document.removeEventListener('keydown', onKeyDown);
      overlay.remove();
    };

    const onKeyDown = (e) => {
      if (e.key === 'Escape') closeModal();
    };

    cancelBtn.addEventListener('click', closeModal);
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) closeModal();
    });
    okBtn.addEventListener('click', () => {
      closeModal();
      if (typeof onConfirm === 'function') onConfirm();
    });

    document.addEventListener('keydown', onKeyDown);

    actions.appendChild(cancelBtn);
    actions.appendChild(okBtn);
    box.appendChild(heading);
    box.appendChild(desc);
    box.appendChild(actions);
    overlay.appendChild(box);
    document.body.appendChild(overlay);
  }

  function initAnggotaPage() {
    if (typeof StorageDB === 'undefined' || typeof AnggotaStore === 'undefined') return;

    const user = getActiveUser();
    if (!user) {
      window.location.href = '../auth/login.html';
      return;
    }

    AnggotaStore.migrateFromPendaftarOnce();

    const adminMode = isAdminUser(user);
    const welcomeEl = document.getElementById('welcomeUser');
    const filterUkmWrap = document.getElementById('filterUkmWrap');
    const filterUkmEl = document.getElementById('filterUkm');
    const filterStatusEl = document.getElementById('filterStatus');
    const searchEl = document.getElementById('searchAnggota');
    const tbody = document.getElementById('anggotaTableBody');
    const countInfoEl = document.getElementById('anggotaCountInfo');
    const quotaCardEl = document.getElementById('quotaSummaryCard');
    const quotaBoxEl = document.getElementById('quotaSummaryBox');

    const statTotalEl = document.getElementById('statTotalAnggota');
    const statAktifEl = document.getElementById('statAnggotaAktif');
    const statNonaktifEl = document.getElementById('statAnggotaNonaktif');
    const statKuotaValueEl = document.getElementById('statKuotaValue');
    const statKuotaLabelEl = document.getElementById('statKuotaLabel');

    const logoutBtn = document.getElementById('btnAdminLogout');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', (e) => {
        e.preventDefault();
        localStorage.removeItem('unindra_admin_session');
        sessionStorage.removeItem('unindra_admin_session');
        window.location.href = '../auth/login.html';
      });
    }

    let selectedUkmId = adminMode ? 'all' : String(user.ukmId || '').toLowerCase();

    function populateUkmFilter(ukmList) {
      if (!adminMode) {
        if (filterUkmWrap) filterUkmWrap.style.display = 'none';
        return;
      }
      if (!filterUkmEl) return;

      const options = ['<option value="all">Semua UKM</option>'];
      ukmList.forEach((u) => {
        const id = String(u.id || '').toLowerCase();
        options.push(
          `<option value="${escapeHtml(id)}">${escapeHtml(u.nama || u.id)}</option>`
        );
      });
      filterUkmEl.innerHTML = options.join('');
      filterUkmEl.value = selectedUkmId;
    }

    function render() {
      const ukmList = StorageDB.getUKM() || [];
      const allAnggota = AnggotaStore.getAll();

      const visibleUkm = adminMode
        ? ukmList
        : ukmList.filter((u) =>
            String(u.id || '').toLowerCase().includes(String(user.ukmId || '').toLowerCase())
          );

      if (welcomeEl) {
        const roleLabel = adminMode
          ? `${user.nama} (ADMIN KAMPUS • Semua UKM)`
          : `${user.nama} (PENGURUS • Khusus ${visibleUkm[0]?.nama || user.ukmId})`;
        welcomeEl.textContent = `Login sebagai: ${roleLabel}`;
      }

      const scopedMembers = allAnggota.filter((a) =>
        matchMemberToUser(a, user, ukmList)
      );

      const ukmFilteredMembers =
        adminMode && selectedUkmId !== 'all'
          ? scopedMembers.filter((a) => {
              const targetUkm = ukmList.find(
                (u) => String(u.id || '').toLowerCase() === selectedUkmId
              );
              const aId = String(a.ukmId || '').toLowerCase();
              const aNama = String(a.ukmNama || '').toLowerCase();
              return (
                aId === selectedUkmId ||
                (targetUkm && aNama === String(targetUkm.nama || '').toLowerCase())
              );
            })
          : scopedMembers;

      const aktifCount = ukmFilteredMembers.filter(
        (a) => (a.statusAnggota || 'Aktif') === 'Aktif'
      ).length;
      const nonaktifCount = ukmFilteredMembers.length - aktifCount;

      statTotalEl.textContent = ukmFilteredMembers.length;
      statAktifEl.textContent = aktifCount;
      statNonaktifEl.textContent = nonaktifCount;

      const kuotaUkmSet =
        adminMode && selectedUkmId !== 'all'
          ? ukmList.filter((u) => String(u.id || '').toLowerCase() === selectedUkmId)
          : visibleUkm;

      const totalKuota = kuotaUkmSet.reduce(
        (sum, u) => sum + Math.max(0, Number(u.kuota ?? u.quota ?? 0) || 0),
        0
      );

      if (totalKuota > 0) {
        const sisa = Math.max(0, totalKuota - aktifCount);
        statKuotaValueEl.textContent = `${aktifCount} / ${totalKuota}`;
        statKuotaLabelEl.textContent =
          aktifCount >= totalKuota ? 'Kuota penuh' : `Sisa ${sisa} kursi`;
      } else {
        statKuotaValueEl.textContent = `${aktifCount}`;
        statKuotaLabelEl.textContent = 'Kuota belum diatur';
      }

      if (adminMode && quotaCardEl && quotaBoxEl && ukmList.length > 0) {
        quotaCardEl.style.display = 'block';
        const allChipClass = selectedUkmId === 'all' ? 'quota-chip active' : 'quota-chip';
        const chipsHtml = [
          `<button type="button" class="${allChipClass}" data-ukm="all">Semua UKM <span>(${scopedMembers.filter((a) => (a.statusAnggota || 'Aktif') === 'Aktif').length})</span></button>`
        ];

        ukmList.forEach((u) => {
          const uId = String(u.id || '').toLowerCase();
          const info = AnggotaStore.getQuotaInfo(u, allAnggota);
          const classes = ['quota-chip'];
          if (selectedUkmId === uId) classes.push('active');
          if (info.isFull) classes.push('is-full');
          const countLabel = info.kuota > 0 ? `${info.aktif}/${info.kuota}` : `${info.aktif}`;
          chipsHtml.push(
            `<button type="button" class="${classes.join(' ')}" data-ukm="${escapeHtml(uId)}">${escapeHtml(u.nama || u.id)} <span>${countLabel}</span></button>`
          );
        });

        quotaBoxEl.innerHTML = chipsHtml.join('');
        quotaBoxEl.querySelectorAll('.quota-chip').forEach((chip) => {
          chip.addEventListener('click', () => {
            selectedUkmId = chip.dataset.ukm || 'all';
            if (filterUkmEl) filterUkmEl.value = selectedUkmId;
            render();
          });
        });
      }

      const statusFilter = filterStatusEl ? filterStatusEl.value : 'all';
      const query = (searchEl ? searchEl.value : '').trim().toLowerCase();

      const displayed = ukmFilteredMembers.filter((a) => {
        const st = a.statusAnggota || 'Aktif';
        if (statusFilter !== 'all' && st !== statusFilter) return false;
        if (!query) return true;
        return (
          String(a.nama || '').toLowerCase().includes(query) ||
          String(a.npm || '').toLowerCase().includes(query) ||
          String(a.prodi || '').toLowerCase().includes(query) ||
          String(a.whatsapp || '').toLowerCase().includes(query) ||
          String(a.ukmNama || '').toLowerCase().includes(query)
        );
      });

      if (countInfoEl) {
        countInfoEl.textContent = `${displayed.length} data ditampilkan`;
      }

      if (displayed.length === 0) {
        const msg =
          ukmFilteredMembers.length === 0
            ? 'Belum ada anggota terdaftar. Terima pendaftar di menu Data Pendaftar untuk menambah anggota otomatis.'
            : 'Tidak ada anggota yang cocok dengan pencarian atau filter.';
        tbody.innerHTML = `<tr><td colspan="9" style="text-align:center; padding:1.25rem; color:var(--muted);">${msg}</td></tr>`;
        return;
      }

      tbody.innerHTML = displayed
        .map((a, idx) => {
          const isAktif = (a.statusAnggota || 'Aktif') === 'Aktif';
          const badgeClass = isAktif ? 'status-badge--aktif' : 'status-badge--nonaktif';
          const toggleLabel = isAktif ? 'Nonaktifkan' : 'Aktifkan';
          const toggleClass = isAktif ? 'btn-act--warn' : 'btn-act--ok';
          const deleteBtn = adminMode
            ? `<button type="button" class="btn-act btn-act--danger" data-id="${escapeHtml(a.id)}" data-act="hapus">Hapus</button>`
            : '';

          return `
            <tr>
              <td>${idx + 1}</td>
              <td>${escapeHtml(a.npm)}</td>
              <td><strong>${escapeHtml(a.nama)}</strong></td>
              <td>${escapeHtml(a.prodi || '-')}</td>
              <td>${buildWaCellHtml(a)}</td>
              <td>${escapeHtml(a.ukmNama || a.ukmId)}</td>
              <td>${formatIndoDate(a.tanggalGabung)}</td>
              <td><span class="status-badge ${badgeClass}">${isAktif ? 'Aktif' : 'Nonaktif'}</span></td>
              <td style="display:flex; gap:0.35rem; flex-wrap:wrap;">
                <button type="button" class="btn-act ${toggleClass}" data-id="${escapeHtml(a.id)}" data-act="toggle">${toggleLabel}</button>
                ${deleteBtn}
              </td>
            </tr>
          `;
        })
        .join('');

      tbody.querySelectorAll('button[data-id]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = btn.dataset.id;
          const act = btn.dataset.act;
          const current = AnggotaStore.getAll().find((a) => a.id === id);
          if (!current || !matchMemberToUser(current, user, StorageDB.getUKM())) return;

          if (act === 'toggle') {
            const isAktif = (current.statusAnggota || 'Aktif') === 'Aktif';
            showConfirmModal({
              title: isAktif ? 'Nonaktifkan Anggota' : 'Aktifkan Kembali Anggota',
              message: isAktif
                ? `Tandai "${current.nama}" (${current.npm}) sebagai Nonaktif / Keluar dari ${current.ukmNama}?`
                : `Aktifkan kembali "${current.nama}" (${current.npm}) di ${current.ukmNama}?`,
              confirmText: isAktif ? 'Ya, Nonaktifkan' : 'Ya, Aktifkan',
              confirmColor: isAktif ? '#d97706' : '#16a34a',
              onConfirm: () => {
                const updated = AnggotaStore.toggleStatus(id);
                if (updated) {
                  showToast(`Status "${updated.nama}" diubah menjadi ${updated.statusAnggota}.`);
                  render();
                }
              }
            });
            return;
          }

          if (act === 'hapus') {
            if (!adminMode) return;
            showConfirmModal({
              title: 'Hapus Anggota Terdaftar',
              message: `Hapus "${current.nama}" (${current.npm}) secara permanen dari daftar Anggota ${current.ukmNama}?`,
              confirmText: 'Ya, Hapus',
              confirmColor: '#dc2626',
              onConfirm: () => {
                const removed = AnggotaStore.removeById(id);
                if (removed) {
                  showToast(`Anggota "${removed.nama}" berhasil dihapus.`);
                  render();
                }
              }
            });
          }
        });
      });
    }

    populateUkmFilter(StorageDB.getUKM() || []);

    if (filterUkmEl) {
      filterUkmEl.addEventListener('change', () => {
        selectedUkmId = filterUkmEl.value || 'all';
        render();
      });
    }

    if (filterStatusEl) {
      filterStatusEl.addEventListener('change', render);
    }

    if (searchEl) {
      searchEl.addEventListener('input', render);
    }

    render();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAnggotaPage);
  } else {
    initAnggotaPage();
  }
})();
