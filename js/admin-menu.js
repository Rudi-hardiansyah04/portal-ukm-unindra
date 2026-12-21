(function () {
  function createHamburger(isDark) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = isDark
      ? 'admin-hamburger admin-hamburger--dark'
      : 'admin-hamburger';
    btn.setAttribute('aria-label', 'Buka menu navigasi');
    btn.setAttribute('aria-expanded', 'false');
    btn.innerHTML = '<span></span><span></span><span></span>';
    return btn;
  }

  function initAdminHeader() {
    const headers = document.querySelectorAll('.admin-header');
    headers.forEach((header) => {
      const inner = header.querySelector('.admin-nav-inner');
      const nav = header.querySelector('.admin-nav-links');
      if (!inner || !nav || header.dataset.menuInit === '1') return;
      header.dataset.menuInit = '1';

      if (!nav.id) {
        nav.id = 'adminNavLinks';
      }

      const btn = createHamburger(false);
      btn.setAttribute('aria-controls', nav.id);
      inner.insertBefore(btn, nav);

      const closeMenu = () => {
        nav.classList.remove('open');
        btn.classList.remove('is-open');
        btn.setAttribute('aria-expanded', 'false');
        btn.setAttribute('aria-label', 'Buka menu navigasi');
      };

      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const willOpen = !nav.classList.contains('open');
        nav.classList.toggle('open', willOpen);
        btn.classList.toggle('is-open', willOpen);
        btn.setAttribute('aria-expanded', String(willOpen));
        btn.setAttribute(
          'aria-label',
          willOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'
        );
      });

      nav.querySelectorAll('a, button').forEach((item) => {
        item.addEventListener('click', closeMenu);
      });

      document.addEventListener('click', (e) => {
        if (!header.contains(e.target)) closeMenu();
      });

      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') closeMenu();
      });

      window.addEventListener('resize', () => {
        if (window.innerWidth > 768) closeMenu();
      });
    });
  }

  function initDashboardSidebar() {
    const sidebars = document.querySelectorAll('.sidebar');
    sidebars.forEach((sidebar) => {
      if (sidebar.dataset.menuInit === '1') return;
      sidebar.dataset.menuInit = '1';

      const brand = sidebar.querySelector('.sidebar-brand');
      const topRow = document.createElement('div');
      topRow.className = 'sidebar-top-row';

      if (brand) {
        sidebar.insertBefore(topRow, brand);
        topRow.appendChild(brand);
      } else {
        const fallbackTitle = document.createElement('span');
        fallbackTitle.className = 'sidebar-brand';
        fallbackTitle.textContent = 'Portal UKM UNINDRA';
        topRow.appendChild(fallbackTitle);
        sidebar.insertBefore(topRow, sidebar.firstChild);
      }

      const btn = createHamburger(true);
      topRow.appendChild(btn);

      const closeMenu = () => {
        sidebar.classList.remove('menu-open');
        btn.classList.remove('is-open');
        btn.setAttribute('aria-expanded', 'false');
        btn.setAttribute('aria-label', 'Buka menu navigasi');
      };

      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const willOpen = !sidebar.classList.contains('menu-open');
        sidebar.classList.toggle('menu-open', willOpen);
        btn.classList.toggle('is-open', willOpen);
        btn.setAttribute('aria-expanded', String(willOpen));
        btn.setAttribute(
          'aria-label',
          willOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'
        );
      });

      sidebar.querySelectorAll('a, button:not(.admin-hamburger)').forEach((item) => {
        item.addEventListener('click', closeMenu);
      });

      document.addEventListener('click', (e) => {
        if (!sidebar.contains(e.target)) closeMenu();
      });

      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') closeMenu();
      });

      window.addEventListener('resize', () => {
        if (window.innerWidth > 768) closeMenu();
      });
    });
  }

  function init() {
    initAdminHeader();
    initDashboardSidebar();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
