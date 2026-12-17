(function () {
  const RATING_KEY = 'unindra_ukm_ratings_v1';

  const defaultRatings = {
    bavera: {
      totalScore: 627,
      count: 128,
      reviews: [
        { nama: 'Rizky Pratama', skor: 5, komentar: 'Latihannya seru dan pengurusnya ramah!' }
      ]
    },
    default: { totalScore: 235, count: 49, reviews: [] }
  };

  function getRatingsDB() {
    try {
      return JSON.parse(localStorage.getItem(RATING_KEY)) || {};
    } catch (_) {
      return {};
    }
  }

  function saveRatingsDB(db) {
    localStorage.setItem(RATING_KEY, JSON.stringify(db));
  }

  function getUkmListForDropdown() {
    if (typeof StorageDB !== 'undefined' && typeof StorageDB.getUKM === 'function') {
      const list = StorageDB.getUKM();
      if (Array.isArray(list) && list.length > 0) {
        return list.map((u) => ({
          id: (u.id || u.nama).toLowerCase(),
          nama: u.nama
        }));
      }
    }
    return [
      { id: 'bavera', nama: 'Bavera (Bulutangkis UNINDRA)' },
      { id: 'ldk', nama: 'LDK Al-Ikhlas UNINDRA' },
      { id: 'mapala', nama: 'Mapala Rafflesia UNINDRA' },
      { id: 'seni-tari', nama: 'UKM Seni Tari & Karawitan' },
      { id: 'padus', nama: 'Paduan Suara Mahasiswa (PSM)' },
      { id: 'jurnalistik', nama: 'LPM Pena UNINDRA' }
    ];
  }

  function normalizeKey(str) {
    return (str || 'default').toLowerCase().replace(/[^a-z0-9]/g, '');
  }

  function resolveRatingEntry(db, ukmKey) {
    const raw = (ukmKey || 'default').toLowerCase().trim();
    const normRaw = normalizeKey(raw);
    if (db[raw]) return db[raw];

    const matchedKey = Object.keys(db).find((k) => {
      const normK = normalizeKey(k);
      return normK && normRaw && (normRaw.includes(normK) || normK.includes(normRaw));
    });
    if (matchedKey) return db[matchedKey];

    if (normRaw.includes('bavera')) return defaultRatings.bavera;
    return { ...defaultRatings.default };
  }

  function getUkmRatingStats(ukmKey) {
    const db = getRatingsDB();
    const entry = resolveRatingEntry(db, ukmKey);
    const avgNum = entry.count > 0 ? entry.totalScore / entry.count : 5.0;
    return {
      avg: avgNum.toFixed(1),
      rounded: Math.round(avgNum),
      count: entry.count,
      reviews: entry.reviews || []
    };
  }

  function buildStarsHTML(roundedScore) {
    let html = '<span class="ukm-stars-visual" aria-hidden="true">';
    for (let i = 1; i <= 5; i++) {
      html += i <= roundedScore ? '★' : '<span class="star-dim">★</span>';
    }
    html += '</span>';
    return html;
  }

  function submitUkmRating(ukmKey, skor, nama, komentar) {
    const db = getRatingsDB();
    const key = (ukmKey || 'default').toLowerCase().trim();
    const base = resolveRatingEntry(db, key);
    const current = JSON.parse(JSON.stringify(base));

    current.totalScore += Number(skor);
    current.count += 1;
    if (komentar && komentar.trim()) {
      current.reviews.unshift({
        nama: (nama && nama.trim()) || 'Mahasiswa UNINDRA',
        skor: Number(skor),
        komentar: komentar.trim()
      });
    }
    db[key] = current;
    const ukmList = getUkmListForDropdown();
    const found = ukmList.find((u) => normalizeKey(u.id) === normalizeKey(key) || normalizeKey(u.nama) === normalizeKey(key));
    if (found) {
      db[found.id.toLowerCase()] = current;
      db[found.nama.toLowerCase()] = current;
    }
    saveRatingsDB(db);
  }

  // Cari seluruh kartu/bar UKM secara otomatis lewat link profil/daftar UKM di dalamnya
  function renderAllUkmStarBars() {
    const links = Array.from(
      document.querySelectorAll('a[href*="profil.html"], a[href*="daftar.html?"]')
    );

    const processedContainers = new Set();

    links.forEach((link) => {
      // Abaikan link yang ada di navbar atau footer
      if (link.closest('nav, header, footer')) return;

      // Naik ke elemen pembungkus kartu/bar terdekat yang memuat judul UKM (h2/h3/h4)
      let card = link.parentElement;
      while (card && card !== document.body) {
        if (card.querySelector('h2, h3, h4, strong')) break;
        card = card.parentElement;
      }
      if (!card || card === document.body || processedContainers.has(card)) return;
      processedContainers.add(card);

      const titleEl = card.querySelector('h2, h3, h4, strong');
      if (!titleEl) return;

      let ukmKey = titleEl.textContent.trim().toLowerCase();
      try {
        const url = new URL(link.href, window.location.href);
        const paramId = url.searchParams.get('id') || url.searchParams.get('ukm');
        if (paramId) ukmKey = paramId.toLowerCase();
      } catch (_) {}

      const stats = getUkmRatingStats(ukmKey);
      let bar = card.querySelector('.ukm-star-bar');
      if (!bar) {
        bar = document.createElement('div');
        bar.className = 'ukm-star-bar';
        titleEl.insertAdjacentElement('afterend', bar);
      }

      bar.innerHTML = `
        ${buildStarsHTML(stats.rounded)}
        <span class="ukm-rating-score">${stats.avg}</span>
        <span class="ukm-rating-count">(${stats.count})</span>
      `;
    });
  }

  window.renderAllUkmStarBars = renderAllUkmStarBars;
  window.addEventListener('storage', (e) => {
    if (e.key === RATING_KEY) renderAllUkmStarBars();
  });

  function injectProfileRatingBox() {
    if (!window.location.pathname.includes('profil.html')) return;
    if (document.getElementById('ukmRatingWidget')) return;

    const params = new URLSearchParams(window.location.search);
    const ukmOptions = getUkmListForDropdown();
    let activeUkmId = (params.get('id') || ukmOptions[0].id).toLowerCase();

    const container = document.querySelector('main, .profil-main, .container') || document.body;

    let selectedStar = 5;
    const widget = document.createElement('section');
    widget.id = 'ukmRatingWidget';
    widget.className = 'rating-widget-box';

    function renderWidget() {
      const stats = getUkmRatingStats(activeUkmId);
      const dropdownHtml = ukmOptions
        .map((u) => {
          const isSelected = u.id === activeUkmId || u.id.includes(activeUkmId);
          return `<option value="${u.id}" ${isSelected ? 'selected' : ''}>${u.nama}</option>`;
        })
        .join('');

      const starsHtml = [1, 2, 3, 4, 5]
        .map(
          (n) =>
            `<button type="button" class="star-btn ${n <= selectedStar ? 'active' : ''}" data-star="${n}">★</button>`
        )
        .join('');

      const reviewsHtml = stats.reviews.length
        ? stats.reviews
            .slice(0, 4)
            .map(
              (r) => `
            <div class="review-item">
              <strong>${r.nama}</strong> • <span style="color:#d97706;">${'★'.repeat(r.skor)}</span>
              <p style="margin:0.2rem 0 0;color:var(--muted,#475569);">${r.komentar}</p>
            </div>`
            )
            .join('')
        : '<p style="font-size:0.84rem;color:var(--muted,#64748b);margin-top:0.5rem;">Jadilah mahasiswa pertama yang memberi ulasan untuk UKM ini!</p>';

      widget.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.5rem;margin-bottom:0.75rem;">
          <h3 style="margin:0;color:var(--primary-dark,#002855);">Rating & Penilaian UKM</h3>
          <div class="ukm-star-bar" style="margin:0;">
            ${buildStarsHTML(stats.rounded)}
            <span class="ukm-rating-score">${stats.avg} / 5.0</span>
            <span class="ukm-rating-count">(${stats.count} penilai)</span>
          </div>
        </div>
        <div style="margin-bottom:0.65rem;">
          <label for="ratingUkmSelect" style="display:block;font-size:0.84rem;font-weight:700;margin-bottom:0.35rem;color:var(--text,#0f172a);">Pilih UKM yang Ingin Dinilai</label>
          <select id="ratingUkmSelect" class="ukm-dropdown-select">${dropdownHtml}</select>
        </div>
        <div class="star-picker" id="starPickerArea">${starsHtml}</div>
        <div style="display:grid;gap:0.5rem;margin-top:0.5rem;">
          <input type="text" id="raterName" placeholder="Nama kamu (opsional)" style="padding:0.6rem 0.8rem;border:1px solid #cbd5e1;border-radius:10px;font-size:0.9rem;" />
          <input type="text" id="raterComment" placeholder="Tulis kesan atau pengalaman mengikuti UKM ini..." style="padding:0.6rem 0.8rem;border:1px solid #cbd5e1;border-radius:10px;font-size:0.9rem;" />
          <button type="button" id="submitRatingBtn" class="btn btn-primary" style="width:fit-content;">Kirim Penilaian</button>
        </div>
        <div style="margin-top:0.9rem;">${reviewsHtml}</div>
      `;

      const selectEl = widget.querySelector('#ratingUkmSelect');
      if (selectEl) {
        selectEl.addEventListener('change', (e) => {
          activeUkmId = e.target.value;
          renderWidget();
        });
      }

      widget.querySelectorAll('.star-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          selectedStar = Number(btn.dataset.star);
          renderWidget();
        });
      });

      const submitBtn = widget.querySelector('#submitRatingBtn');
      if (submitBtn) {
        submitBtn.addEventListener('click', () => {
          const nama = widget.querySelector('#raterName').value;
          const komentar = widget.querySelector('#raterComment').value;
          submitUkmRating(activeUkmId, selectedStar, nama, komentar);
          renderWidget();
          renderAllUkmStarBars();
        });
      }
    }

    container.appendChild(widget);
    renderWidget();
  }

  function initRatings() {
    renderAllUkmStarBars();
    injectProfileRatingBox();
    // Jalankan sekali lagi setelah 400ms untuk menangkap card UKM hasil render dinamis
    setTimeout(renderAllUkmStarBars, 400);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initRatings);
  } else {
    initRatings();
  }
})();
