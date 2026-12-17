const DATA_VERSION = 'unindra_ukm_v2';

const DEFAULT_UKM_LIST = [
  {
    id: 'bavera',
    video: 'assets/video/video_latihan4.mp4',
    poster: 'assets/img/poster-bavera.svg',
    nama: 'UKM Bavera (Badminton)',
    kategori: 'Olahraga',
    jadwal: 'Selasa & Jumat, 16.00 - 19.00 WIB',
    lokasi: 'GOR Kampus B UNINDRA Gedong',
    kuota: 45,
    unggulan: true,
    prestasi: 'Juara 2 Ganda Putra Kejuaraan Bulu Tangkis Mahasiswa Se-Jabodetabek',
    deskripsi: 'Unit Kegiatan Mahasiswa bulu tangkis resmi UNINDRA untuk pembinaan atlet mahasiswa, latihan teknik rutin, dan sparring antar-kampus.'
  },
  {
    id: 'futsal-unindra',
    nama: 'UKM Futsal UNINDRA',
    kategori: 'Olahraga',
    jadwal: 'Kamis & Sabtu, 16.00 - 18.30 WIB',
    lokasi: 'Lapangan Futsal Kampus B Gedong',
    kuota: 40,
    unggulan: false,
    prestasi: 'Semifinalis Liga Futsal Mahasiswa Regional Jakarta',
    deskripsi: 'Wadah pengembangan bakat sepak bola mini dan futsal putra/putri untuk persiapan turnamen antar-perguruan tinggi.'
  },
  {
    id: 'basket-unindra',
    nama: 'UKM Bola Basket UNINDRA',
    kategori: 'Olahraga',
    jadwal: 'Rabu & Sabtu, 15.30 - 18.00 WIB',
    lokasi: 'Lapangan Basket Kampus B Gedong',
    kuota: 35,
    unggulan: false,
    prestasi: 'Peserta Aktif Kompetisi Basket Mahasiswa Kopertis/LLDIKTI III',
    deskripsi: 'Pembinaan tim basket putra dan putri UNINDRA dalam latihan fisik, strategi permainan, dan liga antar-kampus.'
  },
  {
    id: 'pencak-silat',
    nama: 'UKM Pencak Silat & Bela Diri',
    kategori: 'Olahraga',
    jadwal: 'Senin & Kamis, 16.00 - 18.00 WIB',
    lokasi: 'Area Terbuka Kampus A Nangka',
    kuota: 40,
    unggulan: false,
    prestasi: 'Medali Perak Kategori Tanding Kejuaraan Pencak Silat Mahasiswa',
    deskripsi: 'Pelestarian seni bela diri tradisional sekaligus pembinaan atlet tanding dan seni tunggal/ganda/regu.'
  },
  {
    id: 'teater-bahtera',
    nama: 'UKM Teater Bahtera',
    kategori: 'Seni & Budaya',
    jadwal: 'Rabu & Jumat, 16.00 - 19.00 WIB',
    lokasi: 'Sanggar Seni Kampus A Nangka',
    kuota: 35,
    unggulan: false,
    prestasi: 'Penampil Utama Festival Teater Mahasiswa & Pentas Produksi Tahunan',
    deskripsi: 'Komunitas seni peran, pementasan drama, penyutradaraan, penulisan naskah, dan tata artistik panggung.'
  },
  {
    id: 'psm-unindra',
    nama: 'UKM Paduan Suara Mahasiswa (PSM)',
    kategori: 'Seni & Budaya',
    jadwal: 'Selasa & Kamis, 16.00 - 18.30 WIB',
    lokasi: 'Aula Kampus B Gedong',
    kuota: 50,
    unggulan: false,
    prestasi: 'Tim Paduan Suara Resmi Upacara Wisuda & Dies Natalis UNINDRA',
    deskripsi: 'Pengembangan olah vokal, aransemen paduan suara, dan penampilan resmi pada seremoni akademik universitas.'
  },
  {
    id: 'tari-tradisional',
    nama: 'UKM Seni Tari & Musik Kampus',
    kategori: 'Seni & Budaya',
    jadwal: 'Jumat, 15.30 - 18.00 WIB',
    lokasi: 'Aula Kampus A Nangka',
    kuota: 40,
    unggulan: false,
    prestasi: 'Juara Favorit Lomba Tari Kreasi Nusantara Antar-Kampus',
    deskripsi: 'Wadah pelestarian tari tradisional Betawi dan Nusantara serta kolaborasi musik modern mahasiswa.'
  },
  {
    id: 'lpm-progress',
    nama: 'LPM Progress (Jurnalistik Kampus)',
    kategori: 'Penalaran',
    jadwal: 'Rabu, 15.30 - 18.00 WIB',
    lokasi: 'Sekretariat UKM Kampus B Gedong',
    kuota: 35,
    unggulan: false,
    prestasi: 'Penerbit Media Kampus, Buletin, dan Liputan Jurnalistik Mahasiswa',
    deskripsi: 'Lembaga Pers Mahasiswa UNINDRA yang bergerak di bidang jurnalistik, fotografi berita, desain editorial, dan kajian isu kampus.'
  },
  {
    id: 'english-club',
    nama: 'UKM UNINDRA English Club (UEC)',
    kategori: 'Penalaran',
    jadwal: 'Sabtu, 10.00 - 12.30 WIB',
    lokasi: 'Gedung Kuliah Kampus B Gedong',
    kuota: 45,
    unggulan: false,
    prestasi: 'Delegasi National University Debating Championship (NUDC)',
    deskripsi: 'Komunitas latihan debat bahasa Inggris, public speaking, storytelling, dan persiapan kompetisi bahasa tingkat nasional.'
  },
  {
    id: 'riset-it',
    nama: 'UKM Penalaran, Riset & Teknologi',
    kategori: 'Penalaran',
    jadwal: 'Sabtu, 10.00 - 13.00 WIB',
    lokasi: 'Lab Komputer Kampus B Gedong',
    kuota: 50,
    unggulan: false,
    prestasi: 'Finalis PKM Kemendikbudristek & Kompetisi Pengembangan Perangkat Lunak',
    deskripsi: 'Wadah penulisan karya tulis ilmiah, Program Kreativitas Mahasiswa (PKM), serta riset dan pengembangan aplikasi.'
  },
  {
    id: 'mapala-rafflesia',
    nama: 'UKM Mapala Rafflesia UNINDRA',
    kategori: 'Khusus & Sosial',
    jadwal: 'Jumat & Akhir Pekan (Agenda Lapangan)',
    lokasi: 'Sekretariat Mapala Kampus A Nangka',
    kuota: 35,
    unggulan: false,
    prestasi: 'Ekspedisi Gunung Hutan, Konservasi Alam, dan Tim Relawan SAR',
    deskripsi: 'Mahasiswa Pecinta Alam UNINDRA yang berfokus pada kepencintaalaman, konservasi lingkungan, panjat tebing, dan tanggap bencana.'
  },
  {
    id: 'pramuka-racana',
    nama: 'UKM Pramuka Racana UNINDRA',
    kategori: 'Khusus & Sosial',
    jadwal: 'Sabtu, 09.00 - 12.00 WIB',
    lokasi: 'Lapangan Kampus A Nangka',
    kuota: 45,
    unggulan: false,
    prestasi: 'Peserta Aktif Pertimnas & Kegiatan Pengabdian Masyarakat',
    deskripsi: 'Gugus Depan Pramuka Perguruan Tinggi UNINDRA untuk pembinaan kepemimpinan, kepramukaan pandega, dan bakti sosial.'
  },
  {
    id: 'ksr-pmi',
    nama: 'UKM KSR PMI Unit UNINDRA',
    kategori: 'Khusus & Sosial',
    jadwal: 'Sabtu, 13.00 - 16.00 WIB',
    lokasi: 'Ruang Kesehatan / Sekretariat Kampus B',
    kuota: 40,
    unggulan: false,
    prestasi: 'Tim Pertolongan Pertama Kegiatan Kampus & Donor Darah Rutin',
    deskripsi: 'Korps Sukarela Palang Merah Indonesia unit UNINDRA yang melatih pertolongan pertama, kesiapsiagaan bencana, dan aksi kemanusiaan.'
  },
  {
    id: 'kerohanian-ldk',
    nama: 'UKM Kerohanian & LDK UNINDRA',
    kategori: 'Khusus & Sosial',
    jadwal: 'Jumat, 13.00 - 15.30 WIB',
    lokasi: 'Masjid Kampus A & Kampus B',
    kuota: 60,
    unggulan: false,
    prestasi: 'Penyelenggara Kajian Rutin, Mentoring Mahasiswa Baru, & Bakti Sosial',
    deskripsi: 'Unit kegiatan pembinaan karakter, kajian keagamaan, mentoring mahasiswa, dan kegiatan sosial kemasyarakatan.'
  }
];

const DEFAULT_AGENDA = [
  {
    tanggal: '19 Des',
    hari: 'Sabtu',
    judul: 'Latihan Gabungan & Seleksi Tim Inti UKM Bavera',
    ukm: 'UKM Bavera (Badminton)',
    lokasi: 'GOR Kampus B Gedong • 16.00 WIB'
  },
  {
    tanggal: '20 Des',
    hari: 'Minggu',
    judul: 'Aksi Donor Darah & Pelatihan Pertolongan Pertama KSR PMI',
    ukm: 'UKM KSR PMI Unit UNINDRA',
    lokasi: 'Aula Kampus B Gedong • 09.00 WIB'
  },
  {
    tanggal: '21 Des',
    hari: 'Senin',
    judul: 'Klinik Penulisan Proposal PKM & Riset Teknologi',
    ukm: 'UKM Penalaran, Riset & Teknologi',
    lokasi: 'Lab Komputer Kampus B • 10.00 WIB'
  },
  {
    tanggal: '23 Des',
    hari: 'Rabu',
    judul: 'Latihan Pementasan & Olah Vokal Teater Bahtera',
    ukm: 'UKM Teater Bahtera',
    lokasi: 'Sanggar Seni Kampus A Nangka • 16.00 WIB'
  }
];

const DEFAULT_BERITA = [
  {
    kategori: 'Open Recruitment',
    tanggal: '16 Desember 2026',
    judul: 'Pendaftaran Anggota Baru 14 UKM UNINDRA Resmi Dibuka',
    ringkasan: 'Mahasiswa aktif seluruh program studi di Kampus A dan Kampus B dapat mendaftar UKM sesuai minat melalui portal resmi.'
  },
  {
    kategori: 'Prestasi Kampus',
    tanggal: '10 Desember 2026',
    judul: 'Kontingen UKM Bavera Raih Podium pada Turnamen Bulu Tangkis Antar-Universitas',
    ringkasan: 'Tim ganda putra dan tunggal putri UNINDRA berhasil menembus babak final setelah melalui fase grup.'
  },
  {
    kategori: 'Kegiatan Sosial',
    tanggal: '05 Desember 2026',
    judul: 'Kolaborasi Mapala Rafflesia, Racana, dan KSR PMI dalam Bakti Lingkungan Kampus',
    ringkasan: 'Kegiatan penghijauan dan simulasi tanggap darurat diikuti lebih dari 120 mahasiswa lintas fakultas.'
  }
];

const DEFAULT_PENDAFTAR = [
  { npm: '202643500101', nama: 'Rudi Hardiansyah', prodi: 'Sistem Informasi', ukm: 'UKM Bavera (Badminton)', status: 'Diterima' },
  { npm: '202643500214', nama: 'Siti Aisyah', prodi: 'Teknik Informatika', ukm: 'LPM Progress (Jurnalistik Kampus)', status: 'Menunggu' },
  { npm: '202643500309', nama: 'Dimas Pratama', prodi: 'Sistem Informasi', ukm: 'UKM Bavera (Badminton)', status: 'Menunggu' }
];

const StorageDB = {
  init() {
    if (localStorage.getItem('unindra_data_ver') !== DATA_VERSION) {
      localStorage.setItem('unindra_ukm_list', JSON.stringify(DEFAULT_UKM_LIST));
      localStorage.setItem('unindra_data_ver', DATA_VERSION);
    }
  },
  getUKM() {
    this.init();
    const saved = localStorage.getItem('unindra_ukm_list');
    return saved ? JSON.parse(saved) : DEFAULT_UKM_LIST;
  },
  getAgenda() {
    return DEFAULT_AGENDA;
  },
  getBerita() {
    return DEFAULT_BERITA;
  },
  getPendaftar() {
    const saved = localStorage.getItem('unindra_pendaftar_list');
    if (!saved) {
      localStorage.setItem('unindra_pendaftar_list', JSON.stringify(DEFAULT_PENDAFTAR));
      return DEFAULT_PENDAFTAR;
    }
    return JSON.parse(saved);
  },
  savePendaftar(list) {
    localStorage.setItem('unindra_pendaftar_list', JSON.stringify(list));
  }
};
