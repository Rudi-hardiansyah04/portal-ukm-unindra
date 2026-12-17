function initBaveraRallyAnimation(targetParent, ukmNama) {
  if (!targetParent || document.getElementById('courtAnimBox')) return;

  const box = document.createElement('div');
  box.id = 'courtAnimBox';
  box.className = 'rally-canvas-wrap';
  box.innerHTML = `
    <div class="rally-header">
      <span style="font-size:0.78rem; font-weight:800; color:var(--accent); text-transform:uppercase;">
        Animasi Interaktif • Simulasi Rally ${ukmNama}
      </span>
      <span id="rallyCountBadge" style="background:rgba(255,255,255,0.14); padding:0.2rem 0.65rem; border-radius:999px; font-size:0.76rem; font-weight:700;">
        Rally: 0 Pukulan
      </span>
    </div>
    <canvas id="baveraCourtCanvas" width="620" height="210"></canvas>
    <div class="rally-controls">
      <small style="color:#dbeafe; font-size:0.78rem;">HTML5 Canvas + RequestAnimationFrame</small>
      <div style="display:flex; gap:0.5rem;">
        <button type="button" id="btnSmashBavera" class="btn btn-accent" style="padding:0.35rem 0.85rem; font-size:0.8rem;">🔥 Smash!</button>
        <button type="button" id="btnToggleRally" style="background:rgba(255,255,255,0.16); color:#fff; border:1px solid rgba(255,255,255,0.35); border-radius:8px; padding:0.35rem 0.75rem; font-size:0.8rem; cursor:pointer;">Jeda</button>
      </div>
    </div>
  `;
  targetParent.after(box);

  const canvas = document.getElementById('baveraCourtCanvas');
  const ctx = canvas.getContext('2d');
  const badge = document.getElementById('rallyCountBadge');
  const smashBtn = document.getElementById('btnSmashBavera');
  const toggleBtn = document.getElementById('btnToggleRally');

  let paused = false;
  let rallyCount = 0;
  let progress = 0; // 0 -> 1
  let direction = 1; // 1: kiri ke kanan, -1: kanan ke kiri
  let isSmash = false;
  let trail = [];

  smashBtn.addEventListener('click', () => {
    isSmash = true;
    paused = false;
    toggleBtn.textContent = 'Jeda';
  });

  toggleBtn.addEventListener('click', () => {
    paused = !paused;
    toggleBtn.textContent = paused ? 'Lanjut' : 'Jeda';
  });

  function drawRacket(x, y, side, swingAngle) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(swingAngle);

    // Gagang raket
    ctx.strokeStyle = '#fbb03b';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -24);
    ctx.stroke();

    // Kepala raket
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(0, -38, 10, 15, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.restore();
  }

  function drawShuttlecock(x, y, angle) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);

    // Bulu kok (kerucut putih)
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(4, 0);
    ctx.lineTo(-12, -8);
    ctx.lineTo(-12, 8);
    ctx.closePath();
    ctx.fill();

    // Kepala gabus (emas)
    ctx.fillStyle = '#fbb03b';
    ctx.beginPath();
    ctx.arc(5, 0, 4.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  function animate() {
    if (!paused) {
      const speed = isSmash ? 0.036 : 0.016;
      progress += speed;

      if (progress >= 1) {
        progress = 0;
        direction *= -1;
        isSmash = false;
        rallyCount += 1;
        badge.textContent = `Rally: ${rallyCount} Pukulan`;
      }
    }

    // Background lapangan
    ctx.fillStyle = '#003b75';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Garis batas lapangan
    ctx.strokeStyle = 'rgba(255,255,255,0.45)';
    ctx.lineWidth = 2;
    ctx.strokeRect(30, 22, canvas.width - 60, canvas.height - 44);

    // Garis lantai bawah
    const floorY = 175;
    ctx.beginPath();
    ctx.moveTo(30, floorY);
    ctx.lineTo(canvas.width - 30, floorY);
    ctx.stroke();

    // Net di tengah
    const netX = canvas.width / 2;
    ctx.strokeStyle = '#fbb03b';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(netX, floorY);
    ctx.lineTo(netX, floorY - 56);
    ctx.stroke();

    // Jaring net kecil
    ctx.strokeStyle = 'rgba(255,255,255,0.5)';
    ctx.lineWidth = 1;
    for (let ny = floorY - 52; ny < floorY; ny += 8) {
      ctx.beginPath();
      ctx.moveTo(netX - 4, ny);
      ctx.lineTo(netX + 4, ny);
      ctx.stroke();
    }

    // Hitung posisi kok (parabola melewati net)
    const startX = direction === 1 ? 85 : canvas.width - 85;
    const endX = direction === 1 ? canvas.width - 85 : 85;
    const curX = startX + (endX - startX) * progress;

    const arcHeight = isSmash ? 48 : 92;
    const baseLine = isSmash ? 115 : 132;
    const curY = baseLine - Math.sin(progress * Math.PI) * arcHeight;

    // Simpan & gambar jejak cahaya
    if (!paused) {
      trail.push({ x: curX, y: curY, smash: isSmash });
      if (trail.length > 14) trail.shift();
    }

    trail.forEach((pt, idx) => {
      const alpha = (idx + 1) / trail.length;
      ctx.fillStyle = pt.smash
        ? `rgba(251, 176, 59, ${alpha * 0.65})`
        : `rgba(186, 230, 253, ${alpha * 0.4})`;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.smash ? 4.5 : 3, 0, Math.PI * 2);
      ctx.fill();
    });

    // Ayunan raket kiri & kanan saat kok dekat
    const leftSwing = direction === 1 && progress < 0.2 ? (0.2 - progress) * 3 : -0.25;
    const rightSwing = direction === -1 && progress < 0.2 ? -(0.2 - progress) * 3 : 0.25;
    drawRacket(65, 158, 'left', leftSwing);
    drawRacket(canvas.width - 65, 158, 'right', rightSwing);

    // Sudut arah kok
    const slope = -Math.cos(progress * Math.PI) * (arcHeight / 180) * direction;
    const angle = direction === 1 ? slope : Math.PI + slope;
    drawShuttlecock(curX, curY, angle);

    // Label info di kanvas
    ctx.fillStyle = isSmash ? '#fbb03b' : '#bae6fd';
    ctx.font = 'bold 12px sans-serif';
    ctx.fillText(
      isSmash ? 'SMASH CEPAT! ⚡' : 'GOR KAMPUS B UNINDRA GEDONG',
      42,
      42
    );

    requestAnimationFrame(animate);
  }

  animate();
}
