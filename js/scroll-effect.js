(function () {
  // Pilih tema ikon: bintang emas & kilau UNINDRA (bisa diganti ['🌸', '🌺', '✨'] untuk bunga)
  const symbols = ['✨', '⭐', '✦', '🌟'];
  let lastSpawn = 0;

  function spawnScrollParticle() {
    const now = Date.now();
    // Batasi kemunculan tiap 75ms agar halus dan tidak berat di HP
    if (now - lastSpawn < 75) return;
    lastSpawn = now;

    const particle = document.createElement('span');
    particle.className = 'scroll-particle';
    particle.textContent = symbols[Math.floor(Math.random() * symbols.length)];

    // Muncul di sisi kiri atau kanan layar agar tidak menutupi teks tengah
    const isLeft = Math.random() < 0.5;
    const xPos = isLeft
      ? Math.random() * (window.innerWidth * 0.22) + 10
      : window.innerWidth - (Math.random() * (window.innerWidth * 0.22) + 34);
    const yPos = Math.random() * (window.innerHeight * 0.7) + window.innerHeight * 0.15;

    const size = Math.floor(Math.random() * 12) + 14; // 14px - 26px
    particle.style.left = `${xPos}px`;
    particle.style.top = `${yPos}px`;
    particle.style.fontSize = `${size}px`;

    document.body.appendChild(particle);

    setTimeout(() => {
      particle.remove();
    }, 1350);
  }

  window.addEventListener('scroll', spawnScrollParticle, { passive: true });
})();
