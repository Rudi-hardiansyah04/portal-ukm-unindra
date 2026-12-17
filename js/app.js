let kategoriAktif = 'Semua';
let kataKunci = '';
let baveraAudioCtx = null;
let baveraAudioPlaying = false;

function getAssetPrefix() {
  return window.location.pathname.includes('/pages/') ? '../../' : '';
}

function getProfilPageUrl(id) {
  const isSubPage = window.location.pathname.includes('/pages/');
  const base = isSubPage ? 'profil.html' : 'pages/ukm/profil.html';
  return `${base}?id=${encodeURIComponent(id)}`;
}

function getDaftarPageUrl(namaUkm = '') {
  const isSubPage = window.location.pathname.includes('/pages/');
  const base = isSubPage ? 'daftar.html' : 'pages/ukm/daftar.html';
  return namaUkm ? `${base}?ukm=${encodeURIComponent(namaUkm)}` : base;
}

document.addEventListener('DOMContentLoaded', () => {
  if (document.getElementById('heroTotalUkm')) updateHeroStats();
  if (document.getElementById('spotlightContainer')) renderSpotlight();
  if (document.getElementById('agendaList')) renderAgenda();
  if (document.getElementById('ukmDirectory')) {
    renderDirectory();
    setupFilter();
    setupSearch();
  }
  if (document.getElementById('newsGrid')) renderBerita();
  if (document.getElementById('profilNama')) renderProfilPage();
  if (document.getElementById('daftarForm')) {
    populateSelectUKM();
    setupFormPendaftaran();
  }
});

function updateHeroStats() {
  const ukmCount = StorageDB.getUKM().length;
  const pendaftarCount = StorageDB.getPendaftar().length;
  document.getElementById('heroTotalUkm').textContent = ukmCount;
  document.getElementById('heroTotalPendaftar').textContent = pendaftarCount;
}

function renderSpotlight() {
  const container = document.getElementById('spotlightContainer');
  const list = StorageDB.getUKM();
  const featured = list.find((u) => u.unggulan) || list[0];
  if (!featured) return;

  container.innerHTML = `
    <div>
      <span class="spotlight-badge">Sorotan UKM Aktif • Demo Utama</span>
      <h3 style="margin-top: 0.65rem;">${featured.nama}</h3>
      <p style="color: var(--muted); font-size: 0.94rem; margin-top: 0.45rem;">${featured.deskripsi}</p>
    </div>
    <div class="spotlight-highlight">
      <strong>Rekam Prestasi:</strong> ${featured.prestasi}<br />
      <strong>Jadwal &amp; Lokasi:</strong> ${featured.jadwal} • ${featured.lokasi}
    </div>
    <div style="display: flex; gap: 0.75rem; flex-wrap: wrap;">
      <a class="btn btn-primary" href="${getProfilPageUrl(featured.id)}">Profil Lengkap &amp; Dokumentasi</a>
      <a class="btn btn-outline" href="${getDaftarPageUrl(featured.nama)}">Gabung UKM</a>
    </div>
  `;
}

function renderAgenda() {
  const container = document.getElementById('agendaList');
  const agendas = StorageDB.getAgenda();

  container.innerHTML = agendas
    .map(
      (item) => `
      <div class="agenda-item">
        <div class="agenda-date">
          ${item.tanggal}
          <small>${item.hari}</small>
        </div>
        <div class="agenda-info">
          <h4>${item.judul}</h4>
          <p>${item.ukm} • ${item.lokasi}</p>
        </div>
      </div>
    `
    )
    .join('');
}

function renderDirectory() {
  const container = document.getElementById('ukmDirectory');
  const list = StorageDB.getUKM();

  const filtered = list.filter((item) => {
    const cocokKategori = kategoriAktif === 'Semua' || item.kategori === kategoriAktif;
    const q = kataKunci.toLowerCase();
    const cocokCari =
      !q ||
      item.nama.toLowerCase().includes(q) ||
      item.deskripsi.toLowerCase().includes(q) ||
      item.lokasi.toLowerCase().includes(q);
    return cocokKategori && cocokCari;
  });

  if (filtered.length === 0) {
    container.innerHTML = `<p style="color: var(--muted); text-align: center; padding: 2rem; background: var(--surface); border-radius: var(--radius);">Tidak ada UKM yang sesuai dengan filter pencarian.</p>`;
    return;
  }

  container.innerHTML = filtered
    .map(
      (ukm) => `
      <article class="ukm-row">
        <div>
          <span class="ukm-tag">${ukm.kategori}</span>
          <h3>${ukm.nama}</h3>
          <p class="ukm-desc">${ukm.deskripsi}</p>
        </div>
        <div class="ukm-schedule">
          <div><strong>Jadwal:</strong> ${ukm.jadwal}</div>
          <div><strong>Lokasi:</strong> ${ukm.lokasi}</div>
          <div><strong>Kuota:</strong> ${ukm.kuota} Mahasiswa</div>
        </div>
        <div class="ukm-row-actions">
          <a class="btn btn-primary" href="${getProfilPageUrl(ukm.id)}">Profil</a>
          <a class="btn btn-outline" href="${getDaftarPageUrl(ukm.nama)}">Daftar</a>
        </div>
      </article>
    `
    )
    .join('');
}

function renderBerita() {
  const grid = document.getElementById('newsGrid');
  const news = StorageDB.getBerita();

  grid.innerHTML = news
    .map(
      (item) => `
      <article class="news-card">
        <div class="news-meta">
          <span style="font-weight: 700; color: var(--primary);">${item.kategori}</span>
          <span>${item.tanggal}</span>
        </div>
        <h3>${item.judul}</h3>
        <p>${item.ringkasan}</p>
      </article>
    `
    )
    .join('');
}

function renderProfilPage() {
  const params = new URLSearchParams(window.location.search);
  const id = params.get('id') || 'bavera';
  const list = StorageDB.getUKM();
  const ukm = list.find((item) => item.id === id) || list[0];
  if (!ukm) return;

  const prefix = getAssetPrefix();

  document.title = `${ukm.nama} - Portal UKM UNINDRA`;
  document.getElementById('profilKategori').textContent = ukm.kategori;
  document.getElementById('profilNama').textContent = ukm.nama;
  document.getElementById('profilSubjudul').textContent = `${ukm.lokasi} • Universitas Indraprasta PGRI`;
  document.getElementById('profilDeskripsi').textContent = ukm.deskripsi;
  document.getElementById('profilPrestasi').textContent = ukm.prestasi;
  document.getElementById('profilJadwal').textContent = ukm.jadwal;
  document.getElementById('profilLokasi').textContent = ukm.lokasi;
  document.getElementById('profilKuota').textContent = `${ukm.kuota} Mahasiswa`;
  document.getElementById('profilDaftarBtn').href = getDaftarPageUrl(ukm.nama);

  // Elemen 5: Animasi Kanvas Rally Badminton Interaktif
  const prestasiBox = document.getElementById('profilPrestasi').parentElement;
  if (typeof initBaveraRallyAnimation === 'function') {
    initBaveraRallyAnimation(prestasiBox, ukm.nama);
  }

  // Elemen 4: Audio Sambutan & Jingle UKM di Sidebar
  const sidebar = document.querySelector('.info-sidebar');
  if (sidebar && !document.getElementById('audioWidgetBox')) {
    const audioBox = document.createElement('div');
    audioBox.id = 'audioWidgetBox';
    audioBox.className = 'audio-widget';
    audioBox.innerHTML = `
      <h4>Audio Sambutan &amp; Jingle UKM</h4>
      <p style="font-size:0.8rem; color:var(--muted); margin-bottom:0.5rem;">Putar jingle sambutan portal atau file audio lokal.</p>
      <audio controls style="width:100%; height:36px;">
        <source src="${prefix}assets/audio/sambutan-bavera.mp3" type="audio/mpeg" />
      </audio>
      <div class="audio-controls-row">
        <button type="button" class="btn btn-primary" id="btnPlayJingle" style="padding:0.45rem 0.8rem; font-size:0.82rem; flex:1;">Putar Jingle</button>
        <button type="button" class="btn btn-outline" id="btnStopJingle" style="padding:0.45rem 0.8rem; font-size:0.82rem;">Stop</button>
      </div>
      <small id="jingleStatus" style="display:block; margin-top:0.4rem; font-size:0.76rem; color:var(--primary); font-weight:600;">Siap diputar</small>
    `;
    const daftarBtn = document.getElementById('profilDaftarBtn');
    sidebar.insertBefore(audioBox, daftarBtn);

    setupBaveraAudio();
  }

  // Program kegiatan
  const programs = ukm.id === 'bavera'
    ? [
        'Latihan rutin teknik dasar (footwork, grip, servis, lob, dan smash) di GOR Kampus B Gedong.',
        'Sesi sparring internal tunggal putra/putri serta ganda campuran setiap pekan.',
        'Seleksi dan pembinaan kontingen atlet UNINDRA untuk kejuaraan bulu tangkis antar-universitas.'
      ]
    : [
        `Pertemuan dan latihan rutin sesuai jadwal di ${ukm.lokasi}.`,
        'Pembinaan keterampilan anggota baru bersama pengurus dan senior UKM.',
        'Partisipasi aktif dalam kegiatan kemahasiswaan UNINDRA maupun kompetisi antar-kampus.'
      ];

  document.getElementById('profilProgram').innerHTML = programs
    .map((p) => `<li>${p}</li>`)
    .join('');

  // Elemen 2: Galeri foto dokumentasi
  const galeriItems = ukm.id === 'bavera'
    ? [
        { src: `${prefix}assets/img/latihan3.jpeg`, caption: 'Sesi latihan fisik & footwork anggota UKM Bavera di GOR Kampus B.' },
        { src: `${prefix}assets/img/latihan1.jpeg`, caption: 'Pertandingan sparring internal ganda putra dan putri UNINDRA.' }
      ]
    : [
        { src: `${prefix}assets/img/poster-bavera.svg`, caption: `Dokumentasi kegiatan rutin ${ukm.nama} UNINDRA.` }
      ];

  document.getElementById('profilGaleri').innerHTML = galeriItems
    .map(
      (g) => `
      <figure class="foto-item">
        <img src="${g.src}" alt="${g.caption}" onerror="if(!this.dataset.t){this.dataset.t=1;this.src=this.src.replace(/\\.jpeg$/i,'.jpg');}else if(this.dataset.t==1){this.dataset.t=2;this.src=this.src.replace(/\\.jpg$/i,'.png');}else{this.onerror=null;this.src='${prefix}assets/img/bavera-galeri-1.svg';}" />
        <figcaption>${g.caption}</figcaption>
      </figure>
    `
    )
    .join('');

  // Elemen 5 (Video): Video dokumentasi
  const videoFile = ukm.id === 'bavera' ? 'assets/video/video_latihan4.mp4' : (ukm.video || 'assets/video/video_latihan4.mp4');
  const posterFile = ukm.poster || 'assets/img/poster-bavera.svg';
  document.getElementById('profilVideoBox').innerHTML = `
    <video controls preload="metadata" poster="${prefix}${posterFile}">
      <source src="${prefix}${videoFile}" type="video/mp4" />
      Browser Anda tidak mendukung pemutar video HTML5.
    </video>
    <div class="bavera-video-caption">
      <span><strong>Dokumentasi Video:</strong> ${ukm.nama}</span>
      <span style="color: var(--muted);">Path: <code>${videoFile}</code></span>
    </div>
  `;
}

function setupBaveraAudio() {
  const playBtn = document.getElementById('btnPlayJingle');
  const stopBtn = document.getElementById('btnStopJingle');
  const statusEl = document.getElementById('jingleStatus');
  if (!playBtn || !stopBtn) return;

  const melody = [261.63, 329.63, 392.0, 523.25, 392.0, 523.25];

  playBtn.addEventListener('click', () => {
    if (baveraAudioPlaying) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    baveraAudioCtx = new AudioCtx();
    baveraAudioPlaying = true;
    statusEl.textContent = 'Memutar jingle sambutan UNINDRA...';

    melody.forEach((freq, idx) => {
      const osc = baveraAudioCtx.createOscillator();
      const gain = baveraAudioCtx.createGain();
      osc.type = 'triangle';
      osc.frequency.value = freq;

      const t = baveraAudioCtx.currentTime + idx * 0.3;
      gain.gain.setValueAtTime(0.18, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.28);

      osc.connect(gain);
      gain.connect(baveraAudioCtx.destination);
      osc.start(t);
      osc.stop(t + 0.29);
    });

    setTimeout(() => {
      baveraAudioPlaying = false;
      statusEl.textContent = 'Selesai diputar';
    }, melody.length * 300 + 80);
  });

  stopBtn.addEventListener('click', () => {
    if (baveraAudioCtx) {
      baveraAudioCtx.close();
      baveraAudioCtx = null;
    }
    baveraAudioPlaying = false;
    statusEl.textContent = 'Dihentikan';
  });
}

function populateSelectUKM() {
  const select = document.getElementById('regUkm');
  const list = StorageDB.getUKM();
  select.innerHTML = list
    .map((ukm) => `<option value="${ukm.nama}">${ukm.nama}</option>`)
    .join('');

  const params = new URLSearchParams(window.location.search);
  const preselected = params.get('ukm');
  if (preselected) {
    select.value = preselected;
  }
}

function setupFilter() {
  const buttons = document.querySelectorAll('.filter-btn');
  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      buttons.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      kategoriAktif = btn.dataset.kategori;
      renderDirectory();
    });
  });
}

function setupSearch() {
  const input = document.getElementById('searchInput');
  input.addEventListener('input', (e) => {
    kataKunci = e.target.value.trim();
    renderDirectory();
  });
}

function setupFormPendaftaran() {
  const form = document.getElementById('daftarForm');
  const successBox = document.getElementById('daftarSuccess');

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const npm = document.getElementById('regNpm').value.trim();
    const nama = document.getElementById('regNama').value.trim();
    const prodi = document.getElementById('regProdi').value;
    const ukm = document.getElementById('regUkm').value;

    if (!npm || !nama) return;

    const pendaftar = StorageDB.getPendaftar();
    pendaftar.unshift({ npm, nama, prodi, ukm, status: 'Menunggu' });
    StorageDB.savePendaftar(pendaftar);

    form.reset();
    successBox.textContent = `Pendaftaran atas nama ${nama} (${npm}) ke ${ukm} berhasil dikirim! Silakan cek verifikasi di portal pengurus.`;
    successBox.style.display = 'block';
  });
}
