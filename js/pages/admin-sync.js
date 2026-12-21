(function () {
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

  function buildWaCellHtml(item) {
    const digits = normalizeWaDigits(item.whatsapp);
    if (!digits) return '<span class="wa-empty">-</span>';

    const display = formatWaDisplay(digits);
    const nama = String(item.nama || 'Mahasiswa').trim();
    const npm = String(item.npm || '-').trim();
    const ukm = String(item.ukm || 'UKM').trim();
    const status = String(item.status || 'Menunggu').toLowerCase();

    let message = `Halo ${nama}, kami dari Pengurus ${ukm} UNINDRA terkait pendaftaran Anda (NPM ${npm}). `;
    if (status === 'diterima') {
      message = `Halo ${nama}, selamat! Pendaftaran Anda di ${ukm} UNINDRA (NPM ${npm}) telah diterima. `;
    } else if (status === 'ditolak') {
      message = `Halo ${nama}, kami dari Pengurus ${ukm} UNINDRA terkait hasil verifikasi pendaftaran Anda (NPM ${npm}). `;
    }

    const href = `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
    return `
      <div class="wa-cell">
        <span class="wa-number">${escapeHtml(display)}</span>
        <a href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer" class="btn-wa">Chat WA</a>
      </div>
    `;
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

  function matchUkmForUser(itemUkmName, user, ukmList) {
    if (isAdminUser(user)) return true;
    if (!user || !user.ukmId) return false;
    const targetId = user.ukmId.toLowerCase();
    const matchedUkm = ukmList.find((u) => (u.id || '').toLowerCase() === targetId);
    const val = (itemUkmName || '').toLowerCase();
    return (
      (matchedUkm && val === (matchedUkm.nama || '').toLowerCase()) ||
      val.includes(targetId)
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
    }, 3000);
  }

  function showConfirmModal({ title, message, confirmText = 'Ya, Hapus', onConfirm }) {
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
      'background:#dc2626;color:#ffffff;border:none;border-radius:8px;padding:0.5rem 1rem;font-size:0.86rem;font-weight:700;cursor:pointer;';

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

  function renderAdminToolbar(tbody, adminMode, allPendaftar, onChange) {
    const existing = document.getElementById('adminPendaftarToolbar');
    if (!adminMode) {
      if (existing) existing.remove();
      return;
    }

    const tableEl = tbody.closest('table');
    const anchorEl = tbody.closest('.admin-table-wrap') || tableEl;
    if (!anchorEl || !anchorEl.parentNode) return;

    const rejectedCount = allPendaftar.filter(
      (p) => (p.status || '').toLowerCase() === 'ditolak'
    ).length;

    let toolbar = existing;
    if (!toolbar) {
      toolbar = document.createElement('div');
      toolbar.id = 'adminPendaftarToolbar';
      toolbar.style.cssText =
        'display:flex; gap:0.5rem; flex-wrap:wrap; align-items:center; margin:0.5rem 0 0.85rem;';
      anchorEl.parentNode.insertBefore(toolbar, anchorEl);
    }

    toolbar.innerHTML = `
      <button type="button" id="btnHapusDitolak" style="background:#fff; color:#b45309; border:1px solid #d97706; border-radius:8px; padding:0.42rem 0.8rem; font-size:0.8rem; font-weight:600; cursor:pointer;">
        Hapus yang Ditolak (${rejectedCount})
      </button>
      <button type="button" id="btnKosongkanSemua" style="background:#fff; color:#dc2626; border:1px solid #dc2626; border-radius:8px; padding:0.42rem 0.8rem; font-size:0.8rem; font-weight:600; cursor:pointer;">
        Kosongkan Semua Riwayat (${allPendaftar.length})
      </button>
    `;

    const btnRejected = document.getElementById('btnHapusDitolak');
    const btnAll = document.getElementById('btnKosongkanSemua');

    btnRejected.addEventListener('click', () => {
      const current = StorageDB.getPendaftar();
      const filtered = current.filter(
        (p) => (p.status || '').toLowerCase() !== 'ditolak'
      );
      const removed = current.length - filtered.length;
      if (removed === 0) {
        showToast('Tidak ada pendaftar berstatus Ditolak.');
        return;
      }
      showConfirmModal({
        title: 'Hapus Riwayat Ditolak',
        message: `Hapus ${removed} riwayat pendaftar yang berstatus Ditolak?`,
        confirmText: 'Ya, Hapus',
        onConfirm: () => {
          StorageDB.savePendaftar(filtered);
          showToast(`${removed} riwayat pendaftar ditolak berhasil dihapus.`);
          onChange();
        }
      });
    });

    btnAll.addEventListener('click', () => {
      const current = StorageDB.getPendaftar();
      if (current.length === 0) {
        showToast('Riwayat pendaftar sudah kosong.');
        return;
      }
      showConfirmModal({
        title: 'Kosongkan Semua Riwayat',
        message: `Yakin ingin menghapus semua (${current.length}) riwayat pendaftar? Daftar Anggota UKM yang sudah terdaftar tetap aman dan tidak ikut terhapus.`,
        confirmText: 'Kosongkan',
        onConfirm: () => {
          if (typeof AnggotaStore !== 'undefined') {
            AnggotaStore.migrateFromPendaftarOnce();
          }
          StorageDB.savePendaftar([]);
          showToast('Riwayat pendaftar dikosongkan. Anggota UKM tetap aman.');
          onChange();
        }
      });
    });
  }

  function syncDashboardWithBeranda() {
    if (typeof StorageDB === 'undefined') return;
    if (window.location.pathname.includes('ukm-kelola')) return;
    if (window.location.pathname.includes('anggota.html')) return;

    if (typeof AnggotaStore !== 'undefined') {
      AnggotaStore.migrateFromPendaftarOnce();
    }

    const user = getActiveUser();
    if (!user) return;
    const adminMode = isAdminUser(user);

    const ukmList = StorageDB.getUKM();
    const allPendaftar = StorageDB.getPendaftar();

    const visibleUkm = adminMode
      ? ukmList
      : ukmList.filter((u) => (u.id || '').toLowerCase().includes((user.ukmId || '').toLowerCase()));

    const visiblePendaftar = allPendaftar
      .map((item, origIdx) => ({ item, origIdx }))
      .filter(({ item }) => matchUkmForUser(item.ukm, user, ukmList));

    const menungguCount = visiblePendaftar.filter(
      ({ item }) => (item.status || 'Menunggu').toLowerCase() === 'menunggu'
    ).length;

    const roleLabel = adminMode
      ? `${user.nama} (ADMIN KAMPUS • Semua UKM)`
      : `${user.nama} (PENGURUS • Khusus ${visibleUkm[0]?.nama || user.ukmId})`;
    const welcomeEl =
      document.getElementById('welcomeUser') || document.getElementById('adminRoleInfo');
    if (welcomeEl) {
      welcomeEl.textContent = `Login sebagai: ${roleLabel}`;
    }

    const statValues = [visibleUkm.length, visiblePendaftar.length, menungguCount];

    const byIds = [
      document.getElementById('statTotalUkm') || document.getElementById('totalUkm'),
      document.getElementById('statTotalPendaftar') || document.getElementById('totalPendaftar'),
      document.getElementById('statMenunggu') || document.getElementById('totalMenunggu')
    ];

    if (byIds[0] && byIds[1] && byIds[2]) {
      byIds[0].textContent = statValues[0];
      byIds[1].textContent = statValues[1];
      byIds[2].textContent = statValues[2];
    } else {
      const cards = document.querySelectorAll('.stat-card, .card, .summary-card');
      let idx = 0;
      cards.forEach((card) => {
        const numEl = card.querySelector('h2, h3, .stat-number, .value, strong, p:last-child');
        if (numEl && /^\d+$/.test(numEl.textContent.trim()) && idx < 3) {
          numEl.textContent = statValues[idx++];
        }
      });
    }

    const rawTbody =
      document.getElementById('pendaftarTableBody') ||
      document.querySelector('table tbody');
    const tbody = rawTbody && rawTbody.id !== 'ukmTableBody' ? rawTbody : null;

    if (tbody) {
      renderAdminToolbar(tbody, adminMode, allPendaftar, syncDashboardWithBeranda);

      if (visiblePendaftar.length === 0) {
        const emptyText = adminMode
          ? 'Belum ada data pendaftar mahasiswa.'
          : 'Belum ada mahasiswa yang mendaftar ke UKM Anda.';
        tbody.innerHTML = `<tr><td colspan="7" style="text-align:center; padding:1rem; color:var(--muted);">${emptyText}</td></tr>`;
      } else {
        tbody.innerHTML = visiblePendaftar
          .map(({ item, origIdx }) => {
            const status = item.status || 'Menunggu';
            const badgeColor =
              status === 'Diterima'
                ? 'background:#dcfce7; color:#166534;'
                : status === 'Ditolak'
                ? 'background:#fee2e2; color:#991b1b;'
                : 'background:#fef3c7; color:#92400e;';

            const deleteBtn = adminMode
              ? `<button type="button" data-idx="${origIdx}" data-act="Hapus" style="background:#fff; color:#dc2626; border:1px solid #dc2626; border-radius:6px; padding:0.28rem 0.6rem; font-size:0.76rem; font-weight:600; cursor:pointer;">Hapus</button>`
              : '';

            return `
              <tr>
                <td>${escapeHtml(item.npm)}</td>
                <td><strong>${escapeHtml(item.nama)}</strong></td>
                <td>${escapeHtml(item.prodi)}</td>
                <td>${buildWaCellHtml(item)}</td>
                <td>${escapeHtml(item.ukm)}</td>
                <td>
                  <span style="${badgeColor} padding:0.25rem 0.65rem; border-radius:999px; font-size:0.78rem; font-weight:700;">
                    ${escapeHtml(status)}
                  </span>
                </td>
                <td style="display:flex; gap:0.35rem; flex-wrap:wrap;">
                  <button type="button" data-idx="${origIdx}" data-act="Diterima" style="background:#16a34a; color:#fff; border:none; border-radius:6px; padding:0.3rem 0.6rem; font-size:0.76rem; cursor:pointer;">Terima</button>
                  <button type="button" data-idx="${origIdx}" data-act="Ditolak" style="background:#dc2626; color:#fff; border:none; border-radius:6px; padding:0.3rem 0.6rem; font-size:0.76rem; cursor:pointer;">Tolak</button>
                  ${deleteBtn}
                </td>
              </tr>
            `;
          })
          .join('');

        tbody.querySelectorAll('button[data-idx]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const idx = Number(btn.dataset.idx);
            const action = btn.dataset.act;
            const current = StorageDB.getPendaftar();
            const target = current[idx];
            if (!target) return;

            if (action === 'Hapus') {
              if (!adminMode) return;
              const isAccepted = (target.status || '').toLowerCase() === 'diterima';
              const extraNote = isAccepted
                ? ' Data anggota terdaftar di menu Anggota UKM tetap aman.'
                : '';
              showConfirmModal({
                title: 'Hapus Riwayat Pendaftar',
                message: `Hapus riwayat pendaftar "${target.nama}" (${target.npm})?${extraNote}`,
                confirmText: 'Ya, Hapus',
                onConfirm: () => {
                  const latest = StorageDB.getPendaftar();
                  if (!latest[idx]) return;
                  latest.splice(idx, 1);
                  StorageDB.savePendaftar(latest);
                  showToast(`Riwayat "${target.nama}" berhasil dihapus.`);
                  syncDashboardWithBeranda();
                }
              });
              return;
            }

            if (matchUkmForUser(target.ukm, user, StorageDB.getUKM())) {
              const wasAccepted = (target.status || '').toLowerCase() === 'diterima';
              target.status = action;
              StorageDB.savePendaftar(current);

              if (action === 'Diterima' && typeof AnggotaStore !== 'undefined') {
                const res = AnggotaStore.upsertFromPendaftar(target);
                if (res && res.quotaInfo && res.quotaInfo.isFull && res.quotaInfo.aktif > res.quotaInfo.kuota) {
                  showToast(`"${target.nama}" masuk Anggota UKM (catatan: kuota terlampaui ${res.quotaInfo.aktif}/${res.quotaInfo.kuota}).`);
                } else {
                  showToast(`"${target.nama}" diterima & otomatis masuk ke Anggota UKM.`);
                }
              } else if (action === 'Ditolak' && wasAccepted && typeof AnggotaStore !== 'undefined') {
                const removed = AnggotaStore.removeByPendaftar(target);
                showToast(
                  removed
                    ? `"${target.nama}" ditolak & dikeluarkan dari Anggota UKM.`
                    : `Status "${target.nama}" diubah menjadi Ditolak.`
                );
              } else {
                showToast(`Status "${target.nama}" diubah menjadi ${action}.`);
              }

              syncDashboardWithBeranda();
            }
          });
        });
      }
    }

    document.querySelectorAll('a, button').forEach((el) => {
      if (el.textContent.trim().toLowerCase() === 'keluar' && !el.dataset.logoutBound) {
        el.dataset.logoutBound = '1';
        el.addEventListener('click', (e) => {
          e.preventDefault();
          localStorage.removeItem('unindra_admin_session');
          sessionStorage.removeItem('unindra_admin_session');
          window.location.href = '../auth/login.html';
        });
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', syncDashboardWithBeranda);
  } else {
    syncDashboardWithBeranda();
  }
})();
