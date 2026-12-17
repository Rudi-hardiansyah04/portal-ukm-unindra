(function () {
  function syncDashboardWithBeranda() {
    if (typeof StorageDB === 'undefined') return;

    const ukmList = StorageDB.getUKM();
    const pendaftarList = StorageDB.getPendaftar();
    const menungguCount = pendaftarList.filter(
      (p) => (p.status || 'Menunggu').toLowerCase() === 'menunggu'
    ).length;

    // 1. Sinkronkan 3 angka statistik di kartu dashboard (berdasarkan urutan kartu atau ID)
    const statValues = [ukmList.length, pendaftarList.length, menungguCount];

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
      // Fallback otomatis ke elemen angka 0 di dalam kartu statistik dashboard
      const cards = document.querySelectorAll('.stat-card, .card, .summary-card');
      let idx = 0;
      cards.forEach((card) => {
        const numEl = card.querySelector('h2, h3, .stat-number, .value, strong, p:last-child');
        if (numEl && /^\d+$/.test(numEl.textContent.trim()) && idx < 3) {
          numEl.textContent = statValues[idx++];
        }
      });
    }

    // 2. Sinkronkan tabel Pendaftar Anggota Terbaru
    const tbody =
      document.getElementById('pendaftarTableBody') ||
      document.querySelector('table tbody');

    if (tbody) {
      if (pendaftarList.length === 0) {
        tbody.innerHTML = `<tr><td colspan="6" style="text-align:center; padding:1rem; color:var(--muted);">Belum ada data pendaftar mahasiswa.</td></tr>`;
      } else {
        tbody.innerHTML = pendaftarList
          .map((item, index) => {
            const status = item.status || 'Menunggu';
            const badgeColor =
              status === 'Diterima'
                ? 'background:#dcfce7; color:#166534;'
                : status === 'Ditolak'
                ? 'background:#fee2e2; color:#991b1b;'
                : 'background:#fef3c7; color:#92400e;';

            return `
              <tr>
                <td>${item.npm}</td>
                <td><strong>${item.nama}</strong></td>
                <td>${item.prodi}</td>
                <td>${item.ukm}</td>
                <td>
                  <span style="${badgeColor} padding:0.25rem 0.65rem; border-radius:999px; font-size:0.78rem; font-weight:700;">
                    ${status}
                  </span>
                </td>
                <td style="display:flex; gap:0.35rem; flex-wrap:wrap;">
                  <button type="button" data-idx="${index}" data-act="Diterima" style="background:#16a34a; color:#fff; border:none; border-radius:6px; padding:0.3rem 0.6rem; font-size:0.76rem; cursor:pointer;">Terima</button>
                  <button type="button" data-idx="${index}" data-act="Ditolak" style="background:#dc2626; color:#fff; border:none; border-radius:6px; padding:0.3rem 0.6rem; font-size:0.76rem; cursor:pointer;">Tolak</button>
                </td>
              </tr>
            `;
          })
          .join('');

        tbody.querySelectorAll('button[data-idx]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const idx = Number(btn.dataset.idx);
            const newStatus = btn.dataset.act;
            const current = StorageDB.getPendaftar();
            if (current[idx]) {
              current[idx].status = newStatus;
              StorageDB.savePendaftar(current);
              syncDashboardWithBeranda();
            }
          });
        });
      }
    }

    // 3. Pastikan tombol Keluar di sidebar menghapus sesi & kembali ke login
    document.querySelectorAll('a, button').forEach((el) => {
      if (el.textContent.trim().toLowerCase() === 'keluar') {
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
