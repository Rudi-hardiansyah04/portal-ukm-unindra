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

  function getLoginPath() {
    const isSubPage = window.location.pathname.includes('/pages/');
    return isSubPage ? '../auth/login.html' : 'pages/auth/login.html';
  }

  function logoutPengurus() {
    localStorage.removeItem(SESSION_KEY);
    sessionStorage.removeItem(SESSION_KEY);
    window.location.href = getLoginPath();
  }

  function handleAuthState() {
    const user = getSessionUser();
    const isAdminPage = window.location.pathname.includes('/admin/');

    // Jika buka halaman dashboard admin tanpa login yang sah, lempar ke halaman login
    if (isAdminPage && !user) {
      localStorage.removeItem(SESSION_KEY);
      window.location.href = getLoginPath();
      return;
    }

    // Jika tidak ada user login, biarkan tombol "Login Pengurus" tampil normal
    if (!user) return;

    // Jika sudah login, ubah tombol Login Pengurus di navbar menjadi lencana aktif + tombol Keluar
    const loginLinks = Array.from(document.querySelectorAll('a[href*="login.html"]'));
    loginLinks.forEach((link) => {
      if (link.closest('.auth-status-group')) return;

      const wrapper = document.createElement('div');
      wrapper.className = 'auth-status-group';

      const badge = document.createElement('a');
      badge.href = getDashboardPath();
      badge.className = 'badge-logged-in';
      badge.title = 'Kembali ke Dashboard Pengurus';
      badge.innerHTML = `<span class="status-dot-live"></span><span>${user.nama || 'Pengurus Aktif'}</span>`;

      const logoutBtn = document.createElement('button');
      logoutBtn.type = 'button';
      logoutBtn.className = 'btn-logout-mini';
      logoutBtn.textContent = 'Keluar';
      logoutBtn.addEventListener('click', logoutPengurus);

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
