(function () {
  function initPublicNavbar() {
    const navbars = document.querySelectorAll('.navbar');
    navbars.forEach((navbar) => {
      const inner = navbar.querySelector('.nav-inner');
      const nav = navbar.querySelector('.nav-links');
      if (!inner || !nav || navbar.dataset.pubMenuInit === '1') return;
      navbar.dataset.pubMenuInit = '1';

      if (!nav.id) {
        nav.id = 'publicNavLinks';
      }

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'pub-hamburger';
      btn.setAttribute('aria-label', 'Buka menu navigasi');
      btn.setAttribute('aria-expanded', 'false');
      btn.setAttribute('aria-controls', nav.id);
      btn.innerHTML = '<span></span><span></span><span></span>';

      inner.insertBefore(btn, nav);

      const closeMenu = () => {
        nav.classList.remove('active');
        btn.classList.remove('is-open');
        btn.setAttribute('aria-expanded', 'false');
        btn.setAttribute('aria-label', 'Buka menu navigasi');
      };

      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const willOpen = !nav.classList.contains('active');
        nav.classList.toggle('active', willOpen);
        btn.classList.toggle('is-open', willOpen);
        btn.setAttribute('aria-expanded', String(willOpen));
        btn.setAttribute(
          'aria-label',
          willOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'
        );
      });

      nav.addEventListener('click', (e) => {
        if (e.target.closest('a, button')) {
          closeMenu();
        }
      });

      document.addEventListener('click', (e) => {
        if (!navbar.contains(e.target)) closeMenu();
      });

      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') closeMenu();
      });

      window.addEventListener('resize', () => {
        if (window.innerWidth > 768) closeMenu();
      });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initPublicNavbar);
  } else {
    initPublicNavbar();
  }
})();
