(function () {
  const SESSION_KEY = 'unindra_admin_session';

  function getSessionUser() {
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      if (!raw || raw === 'false' || raw === 'null' || raw === 'active') return null;
      const parsed = JSON.parse(raw);
      return parsed && parsed.username ? parsed : null;
    } catch (_) {
      return null;
    }
  }

  function getDashboardPath() {
    const isSubPage = window.location.pathname.includes('/pages/');
    return isSubPage ? '../admin/dashboard.html' : 'pages/admin/dashboard.html';
  }

  function getPendaftarPath() {
    const isSubPage = window.location.pathname.includes('/pages/');
    return isSubPage ? '../admin/pendaftar.html' : 'pages/admin/pendaftar.html';
  }

  function getLoginPath() {
    const isSubPage = window.location.pathname.includes('/pages/');
    return isSubPage ? '../auth/login.html' : 'pages/auth/login.html';
  }

  function logoutPengurus(redirectUrl) {
    localStorage.removeItem(SESSION_KEY);
    sessionStorage.removeItem(SESSION_KEY);
    window.location.href = redirectUrl || getLoginPath();
  }

  function isDaftarPageUrl(url) {
    return /(^|\/)daftar\.html([?#]|$)/i.test(url || '');
  }

  function hideDaftarLinks() {
    const links = Array.from(document.querySelectorAll('a[href]'));
    links.forEach((link) => {
      if (link.closest('.admin-nav-links') || link.closest('.sidebar')) return;
      const href = link.getAttribute('href') || '';
      if (!isDaftarPageUrl(href)) return;

      const parent = link.parentElement;
      if (parent && parent.tagName === 'LI' && parent.children.length === 1) {
        parent.style.display = 'none';
      } else {
        link.style.display = 'none';
      }
    });
  }

  function blockDaftarFormForStaff(user) {
    const targetForm = document.querySelector('main form') || document.querySelector('form');
    if (!targetForm || document.getElementById('staffDaftarNotice')) return;

    const roleLabel = user.role === 'admin' ? 'Admin Kampus' : 'Pengurus UKM';
    targetForm.style.display = 'none';

    const notice = document.createElement('div');
    notice.id = 'staffDaftarNotice';
    notice.style.cssText =
      'background:#f8fafc;border:1.5px solid #cbd5e1;border-left:5px solid #002855;border-radius:12px;padding:1.5rem;margin:1rem 0;color:#1e293b;';
    notice.innerHTML = `
      <h3 style="margin:0 0 0.5rem;color:#002855;font-size:1.15rem;">
        Formulir Pendaftaran Tidak Tersedia untuk ${roleLabel}
      </h3>
      <p style="margin:0 0 1rem;color:#475569;font-size:0.93rem;line-height:1.5;">
        Anda sedang login sebagai <strong>${user.nama || roleLabel}</strong>. Akun pengelola bertugas memverifikasi data pendaftar, bukan mengisi formulir pendaftaran anggota.
      </p>
      <div style="display:flex;gap:0.65rem;flex-wrap:wrap;">
        <a href="${getPendaftarPath()}" style="display:inline-block;background:#002855;color:#fff;text-decoration:none;padding:0.55rem 1rem;border-radius:8px;font-size:0.88rem;font-weight:600;">
          Buka Data Pendaftar
        </a>
        <button type="button" id="logoutToRegisterBtn" style="background:#fff;color:#002855;border:1.5px solid #002855;padding:0.52rem 1rem;border-radius:8px;font-size:0.88rem;font-weight:600;cursor:pointer;">
          Keluar &amp; Buka Form Mahasiswa
        </button>
      </div>
    `;

    targetForm.parentNode.insertBefore(notice, targetForm);

    const switchBtn = document.getElementById('logoutToRegisterBtn');
    if (switchBtn) {
      switchBtn.addEventListener('click', () => {
        logoutPengurus(window.location.href);
      });
    }
  }

  function handleAuthState() {
    const user = getSessionUser();
    const path = window.location.pathname;
    const isAdminPage = path.includes('/admin/');
    const isDaftarPage = /(^|\/)daftar\.html$/i.test(path);
    const isRegisterPage = /(^|\/)register\.html$/i.test(path);

    // Jika buka halaman dashboard admin tanpa login yang sah, lempar ke halaman login
    if (isAdminPage && !user) {
      localStorage.removeItem(SESSION_KEY);
      window.location.href = getLoginPath();
      return;
    }

    // Jika tidak ada user login, biarkan tombol "Login Pengurus" & form pendaftaran tampil normal
    if (!user) return;

    // Jika sudah login lalu membuka halaman registrasi akun, arahkan ke dashboard
    if (isRegisterPage) {
      window.location.href = getDashboardPath();
      return;
    }

    // Sembunyikan menu/tombol pendaftaran anggota UKM (aman untuk pendaftar.html)
    hideDaftarLinks();

    // Sembunyikan form di pages/ukm/daftar.html saat mode Admin/Pengurus
    if (isDaftarPage) {
      blockDaftarFormForStaff(user);
    }

    // Ubah tombol Login Pengurus di navbar menjadi lencana aktif + tombol Keluar
    const loginLinks = Array.from(document.querySelectorAll('a[href*="login.html"]'));
    loginLinks.forEach((link) => {
      if (link.closest('.auth-status-group')) return;

      const wrapper = document.createElement('div');
      wrapper.className = 'auth-status-group';

      const badge = document.createElement('a');
      badge.href = getDashboardPath();
      badge.className = 'badge-logged-in';
      badge.title = 'Kembali ke Dashboard Pengurus';
      const roleTag = user.role === 'admin' ? 'ADMIN' : 'PENGURUS';
      badge.innerHTML = `<span class="status-dot-live"></span><span>${user.nama || 'Aktif'} • ${roleTag}</span>`;

      const logoutBtn = document.createElement('button');
      logoutBtn.type = 'button';
      logoutBtn.className = 'btn-logout-mini';
      logoutBtn.textContent = 'Keluar';
      logoutBtn.addEventListener('click', () => logoutPengurus());

      wrapper.appendChild(badge);
      wrapper.appendChild(logoutBtn);
      link.replaceWith(wrapper);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', handleAuthState);
  } else {
    handleAuthState();
  }
})();
