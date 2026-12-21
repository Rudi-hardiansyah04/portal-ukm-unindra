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
    
    </div>
  `;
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

function showCustomAlert(pesan) {
  const overlay = document.getElementById('customAlertOverlay');
  const msgEl = document.getElementById('customAlertMessage');
  const closeBtn = document.getElementById('customAlertClose');
  if (!overlay || !msgEl) return alert(pesan);

  msgEl.textContent = pesan;
  overlay.classList.add('show');

  closeBtn.onclick = () => overlay.classList.remove('show');
  overlay.onclick = (e) => {
    if (e.target === overlay) overlay.classList.remove('show');
  };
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

function setupFormPendaftaran() {
  const form = document.getElementById('daftarForm');
  const successBox = document.getElementById('daftarSuccess');

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const npm = document.getElementById('regNpm').value.trim();
    const nama = document.getElementById('regNama').value.trim();
    const prodi = document.getElementById('regProdi').value;
    const ukm = document.getElementById('regUkm').value;
    const waEl = document.getElementById('regWa');
    const waDigits = normalizeWaDigits(waEl ? waEl.value : '');

    if (!npm || !nama) return;

    if (!/^628\d{7,13}$/.test(waDigits)) {
      showCustomAlert('Nomor WhatsApp tidak valid. Masukkan nomor aktif seperti 081234567890 atau +6281234567890.');
      if (waEl) waEl.focus();
      return;
    }

    const whatsapp = formatWaDisplay(waDigits);
    const pendaftar = StorageDB.getPendaftar();
    pendaftar.unshift({ npm, nama, prodi, whatsapp, ukm, status: 'Menunggu' });
    StorageDB.savePendaftar(pendaftar);

    form.reset();
    showCustomAlert(`Pendaftaran atas nama ${nama} (${npm}) ke ${ukm} berhasil dikirim! Silakan tunggu verifikasi dari pengurus. Terima kasih.`);
  });
}
