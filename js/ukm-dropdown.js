(function () {
  const fallbackUKM = [
    { id: 'bavera', nama: 'Bavera (Bulutangkis UNINDRA)' },
    { id: 'ldk', nama: 'LDK Al-Ikhlas UNINDRA' },
    { id: 'mapala', nama: 'Mapala Rafflesia UNINDRA' },
    { id: 'seni-tari', nama: 'UKM Seni Tari & Karawitan' },
    { id: 'padus', nama: 'Paduan Suara Mahasiswa (PSM)' },
    { id: 'jurnalistik', nama: 'LPM Pena UNINDRA' }
  ];

  function getAllUkmOptions() {
    if (typeof StorageDB !== 'undefined' && typeof StorageDB.getUKM === 'function') {
      const dbList = StorageDB.getUKM();
      if (Array.isArray(dbList) && dbList.length > 0) {
        return dbList.map((u) => ({
          id: (u.id || u.nama || '').toLowerCase(),
          nama: u.nama || u.id
        }));
      }
    }
    return fallbackUKM;
  }

  function enhanceDaftarUkmDropdown() {
    const options = getAllUkmOptions();
    const params = new URLSearchParams(window.location.search);
    const preselect = (params.get('ukm') || params.get('id') || '').toLowerCase();

    // Cari elemen pilih UKM di formulir registrasi (baik <select> maupun <input> atau radio group)
    let ukmField =
      document.getElementById('ukm') ||
      document.getElementById('ukmTujuan') ||
      document.querySelector('select[name*="ukm" i], input[name*="ukm" i]');

    if (!ukmField) return;

    // Jika masih berupa <input type="text">, ubah menjadi <select class="ukm-dropdown-select">
    if (ukmField.tagName !== 'SELECT') {
      const selectEl = document.createElement('select');
      selectEl.id = ukmField.id || 'ukm';
      selectEl.name = ukmField.name || 'ukm';
      selectEl.required = true;
      ukmField.replaceWith(selectEl);
      ukmField = selectEl;
    }

    ukmField.classList.add('ukm-dropdown-select');
    ukmField.innerHTML =
      `<option value="" disabled ${!preselect ? 'selected' : ''}>-- Pilih Unit Kegiatan Mahasiswa (UKM) --</option>` +
      options
        .map((u) => {
          const isMatch =
            preselect &&
            (u.id.includes(preselect) || u.nama.toLowerCase().includes(preselect));
          return `<option value="${u.nama}" ${isMatch ? 'selected' : ''}>${u.nama}</option>`;
        })
        .join('');
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', enhanceDaftarUkmDropdown);
  } else {
    enhanceDaftarUkmDropdown();
  }
})();
