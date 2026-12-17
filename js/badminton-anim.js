(function () {
  function mountInteractiveSmash() {
    const path = window.location.pathname;
    const params = new URLSearchParams(window.location.search);
    const id = (params.get('id') || '').toLowerCase();

    // Tampilkan di halaman Profil UKM Bavera (atau saat profil dibuka default Bavera)
    const isBaveraProfil =
      path.includes('profil.html') && (!id || id.includes('bavera'));

    if (!isBaveraProfil) return;
    if (document.getElementById('baveraSmashCourt')) return;

    const target =
      document.querySelector('.profil-hero, .ukm-header, main .container, main') ||
      document.body;

    let smashCount = Number(localStorage.getItem('bavera_smash_count') || 0);

    const court = document.createElement('div');
    court.id = 'baveraSmashCourt';
    court.className = 'smash-court-card';
    court.title = 'Klik atau tap lapangan untuk melakukan Smash!';

    court.innerHTML = `
      <div class="smash-court-lines"></div>
      <div class="smash-court-net"></div>
      <div class="smash-flash-text" id="smashFlashText">SMASH! ⚡</div>

      <div class="smash-arena-row">
        <div>
          <span style="font-size:0.74rem;font-weight:800;letter-spacing:0.06em;text-transform:uppercase;color:#a7f3d0;">
            Interactive Mini Court • UKM Bavera
          </span>
          <h3 style="margin:0.2rem 0 0.25rem;font-size:1.15rem;color:#ffffff;">
            Tap Lapangan / Tombol untuk Smash!
          </h3>
          <div style="font-size:0.82rem;color:#d1fae5;">
            Total Smash: <strong id="smashCounterVal">${smashCount}</strong>x &bull; Kecepatan: <strong id="smashSpeedVal">312</strong> km/j
          </div>
        </div>

        <div style="display:flex;align-items:center;gap:1.1rem;min-width:210px;justify-content:flex-end;">
          <span class="smash-shuttle" id="smashShuttleIcon">🏸</span>
          <button type="button" class="btn-smash-trigger" id="btnTriggerSmash">SMASH! 🔥</button>
        </div>
      </div>
    `;

    target.insertAdjacentElement('afterbegin', court);

    const shuttleEl = court.querySelector('#smashShuttleIcon');
    const flashEl = court.querySelector('#smashFlashText');
    const countEl = court.querySelector('#smashCounterVal');
    const speedEl = court.querySelector('#smashSpeedVal');

    function triggerSmash(e) {
      if (e) e.stopPropagation();
      smashCount += 1;
      localStorage.setItem('bavera_smash_count', String(smashCount));
      const randomSpeed = Math.floor(285 + Math.random() * 95); // 285 - 379 km/j

      countEl.textContent = smashCount;
      speedEl.textContent = randomSpeed;
      flashEl.textContent = `SMASH! ${randomSpeed} km/j ⚡`;

      shuttleEl.classList.remove('is-smashing');
      flashEl.classList.remove('show');
      void shuttleEl.offsetWidth; // restart animasi CSS
      shuttleEl.classList.add('is-smashing');
      flashEl.classList.add('show');
    }

    court.addEventListener('click', triggerSmash);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mountInteractiveSmash);
  } else {
    mountInteractiveSmash();
  }
})();
