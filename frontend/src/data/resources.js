// Data contoh sesuai isi desain Figma. Ganti dengan data dari API nanti.
import { getCustomBanner } from '../utils/fileThumbnail';

export const CATEGORIES = {
  tugas: 'Tugas Kuliah',
  project: 'Project',
  skripsi: 'Skripsi & Tugas Akhir',
  ujian: 'Ujian & Latihan Soal',
  riset: 'Riset & Publikasi Paper',
  magang: 'Laporan Magang & PKL',
  bank: 'Ujian & Latihan Soal',
  lainnya: 'Lainnya',
};

// Kategori cepat di bawah search bar (urutan sesuai Figma). key = null → "Semua"
export const QUICK_CATEGORIES = [
  { key: null, label: 'Semua' },
  { key: 'tugas', label: 'Tugas Kuliah' },
  { key: 'project', label: 'Project' },
  { key: 'skripsi', label: 'Skripsi & Tugas Akhir' },
  { key: 'ujian', label: 'Ujian & Latihan Soal' },
  { key: 'riset', label: 'Riset & Publikasi Paper' },
  { key: 'magang', label: 'Magang & PKL' },
  { key: 'lainnya', label: 'Lainnya' },
];

// Foto sampul kartu. Export gambar dari Figma ke src/assets/thumbs/ (lihat README di folder itu).
// File yang belum ada otomatis jatuh ke gradient biru, jadi build tidak error.
const THUMBS = Object.fromEntries(
  Object.entries(
    import.meta.glob('../assets/thumbs/*.{jpg,jpeg,png,webp}', { eager: true, query: '?url', import: 'default' })
  ).map(([path, url]) => [
    path
      .split('/')
      .pop()
      .replace(/\.\w+$/, ''),
    url,
  ])
);

// Bauran foto autentik kegiatan kampus, lab, perpustakaan dan banner default resmi dari direktori banner_default
// Bauran cover screenshot dokumen akademik nyata (skripsi, UTS, modul, IEEE paper, slide) dan banner geometris resmi
export const BALANCED_PALETTE = [
  'banner-6',  // Ocean blue wave banner (banner_default)
  'foto-1',    // Naskah Soal UTS Resmi Telkom University (Struktur Data)
  'banner-2',  // Purple diamond pattern banner (banner_default)
  'foto-2',    // Cover Skripsi / Tugas Akhir Resmi Telkom University
  'banner-8',  // Warm amber hexagon banner (banner_default)
  'foto-3',    // Slide Presentasi Materi Kuliah PBO: Clean Code (16:9)
  'banner-11', // Emerald plaid banner (banner_default)
  'foto-4',    // Cover Laporan Tugas Besar Sistem Terdistribusi & DNS
  'banner-12', // Pink octagons banner (banner_default)
  'foto-5',    // Naskah Paper Riset Format IEEE (Sentiment Analysis)
  'banner-1',  // Silver-grey triangle banner (banner_default)
  'foto-6',    // Cover Dokumen SRS IEEE 830 (Arsitektur Microservices)
  'banner-7',  // Cobalt wave banner (banner_default)
  'foto-7',    // Cover Laporan Kerja Praktik Magang Telkom Indonesia
  'banner-9',  // Isometric blue pattern banner (banner_default)
  'foto-8',    // Modul Praktikum Lab RPL Tel-U (Pipeline IndoBERT)
  'banner-3',  // Deep indigo geometric banner (banner_default)
  'foto-9',    // Cheatsheet Rumus Cepat Matematika & Kompleksitas Algoritma
  'banner-5',  // Sky blue pattern banner (banner_default)
  'foto-10',   // Cover Proposal Gemastik XVII Software Development
  'banner-10', // Slate gray geometric banner (banner_default)
  'banner-13', // Lavender mosaic banner (banner_default)
  'banner-4',  // Clean teal pattern banner (banner_default)
];

// Foto default per kategori (dipakai halaman hasil pencarian, koleksi, fallback)
export const CATEGORY_FALLBACK = {
  tugas: 'foto-4',    // Laporan Tugas Besar Sistem Terdistribusi
  project: 'foto-6',  // Dokumen SRS & Arsitektur Microservices
  skripsi: 'foto-2',  // Cover Skripsi & Tugas Akhir Resmi Tel-U
  ujian: 'foto-1',    // Naskah Soal UTS Resmi Tel-U
  bank: 'foto-1',     // Naskah Soal UTS & Latihan
  riset: 'foto-5',    // Paper Riset Publikasi Format IEEE
  magang: 'foto-7',   // Laporan Kerja Praktik Magang
  materi: 'foto-3',   // Slide Presentasi Kuliah
  lainnya: 'banner-6',// Banner default geometris
};

/**
 * Cari foto sampul:
 * 1. URL / path thumbnail spesifik kalau tersedia (non-false)
 * 2. Key thumbnail eksplisit (mis. thumb: 'banner-2' atau 'foto-1')
 * 3. Rotasi deterministik (foto nyata + banner resmi dari banner_default) berbasis ID / judul
 * 4. Fallback ke kategori
 */
export function thumbnailFor(resource) {
  if (!resource || resource.thumbnail === false) return null;

  // Cek banner halaman pertama dari unggahan pengguna (berdasarkan ID atau Judul)
  const custom = getCustomBanner(resource.id, resource.title);
  if (custom) return custom;

  if (resource.thumbnail && typeof resource.thumbnail === 'string') {
    if (
      resource.thumbnail.startsWith('http') ||
      resource.thumbnail.startsWith('/') ||
      resource.thumbnail.startsWith('data:')
    ) {
      return resource.thumbnail;
    }
    if (THUMBS[resource.thumbnail]) return THUMBS[resource.thumbnail];
  }

  // Jika resource punya kunci thumb eksplisit yang cocok di THUMBS
  if (resource.thumb && THUMBS[resource.thumb]) {
    return THUMBS[resource.thumb];
  }

  // Jika thumb / category cocok langsung di THUMBS
  if (resource.category && THUMBS[resource.category]) {
    return THUMBS[resource.category];
  }

  // Pilihan deterministik berbasis ID & Judul untuk merotasi foto otentik & banner default resmi
  const seed = String(resource.id ? `${resource.id}-${resource.title || ''}` : resource.title || resource.course || '');
  if (seed) {
    let hash = 5381;
    for (let i = 0; i < seed.length; i++) {
      hash = ((hash << 5) + hash) + seed.charCodeAt(i);
    }
    const idx = Math.abs(hash) % BALANCED_PALETTE.length;
    const key = BALANCED_PALETTE[idx];
    if (THUMBS[key]) return THUMBS[key];
  }

  const fallbackKey = CATEGORY_FALLBACK[resource.category] || CATEGORY_FALLBACK[resource.thumb] || 'banner-6';
  return THUMBS[fallbackKey] || THUMBS['banner-6'] || null;
}

// --- Authors ---
const AUTHORS = {
  ZF: { initials: 'ZF', name: 'Zulfan Falah', meta: "RPL '24 • Informatika" },
  DR: { initials: 'DR', name: 'Daffa Rizky', meta: "FIF '21 • Informatika" },
  AN: { initials: 'AN', name: 'Anisa Nurhayati', meta: "SI '23 • Sistem Informasi" },
  RM: { initials: 'RM', name: 'Reza Mahendra', meta: "IF '22 • Informatika" },
  FP: { initials: 'FP', name: 'Farah Putri S.', meta: "RPL '23 • Informatika" },
  BW: { initials: 'BW', name: 'Bayu Wicaksono', meta: "TI '21 • Teknologi Informasi" },
  NS: { initials: 'NS', name: 'Nadia Safitri', meta: "IF '24 • Informatika" },
  AH: { initials: 'AH', name: 'Ahmad Hakim', meta: "IF '22 • Informatika" },
  SP: { initials: 'SP', name: 'Salsabila Putri', meta: "RPL '23 • Informatika" },
  KR: { initials: 'KR', name: 'Kevin Ramadhan', meta: "IF '21 • Informatika" },
  DW: { initials: 'DW', name: 'Dewi Wulandari', meta: "SI '22 • Sistem Informasi" },
  MF: { initials: 'MF', name: 'M. Fathurrahman', meta: "TI '23 • Teknologi Informasi" },
  RA: { initials: 'RA', name: 'Rani Amelia', meta: "IF '24 • Informatika" },
  YP: { initials: 'YP', name: 'Yoga Pratama', meta: "RPL '22 • Informatika" },
  IL: { initials: 'IL', name: 'Irfan Luthfi', meta: "IF '23 • Informatika" },
};

// --- Resource Data (40+ items) ---
let nextId = 1;
const make = (tpl, overrides = {}) => ({
  id: nextId++,
  format: 'PDF',
  rating: 4.9,
  downloads: '1.2k',
  bookmarked: false,
  ...tpl,
  ...overrides,
});

// ─── Kategori: Tugas Kuliah ──────────────────────────────────────────

const R_ASTAR = {
  category: 'tugas',
  course: 'CSI2A3 Kecerdasan Buatan',
  title: 'Implementasi Algoritma A* Pathfinding pada Robot Bergerak',
  description:
    'Laporan tugas besar dilengkapi analisis kompleksitas waktu Big-O, benchmarking, dan evaluasi jalur pada berbagai skenario.',
  tags: ['Informatika', 'S1 RPL', 'Semester 3'],
  author: AUTHORS.ZF,
  fakultas: 'Fakultas Informatika (FIF)',
  prodi: 'S1 Rekayasa Perangkat Lunak',
  semester: 3,
  matkul: 'Kecerdasan Buatan',
  year: 2025,
};

const R_ELISITASI = {
  category: 'tugas',
  course: 'CCI2O4 User Experience',
  title: 'Laporan Elisitasi Kebutuhan Aplikasi Mobile Kesehatan Kampus',
  description:
    'Analisis kebutuhan pengguna menggunakan metode interview, kuesioner, dan observasi. Dilengkapi user persona dan empathy map.',
  tags: ['Informatika', 'S1 RPL', 'Semester 5'],
  author: AUTHORS.FP,
  fakultas: 'Fakultas Informatika (FIF)',
  prodi: 'S1 Rekayasa Perangkat Lunak',
  semester: 5,
  matkul: 'User Experience',
  year: 2026,
  rating: 4.7,
  downloads: '860',
};

const R_DAA = {
  category: 'tugas',
  course: 'CSH2I3 Desain dan Analisis Algoritma',
  title: 'Studi Perbandingan Sorting Algorithm pada Dataset Besar',
  description:
    'Tugas besar mata kuliah DAA yang membandingkan QuickSort, MergeSort, dan HeapSort pada 1 juta data acak beserta analisis Big-O.',
  tags: ['Informatika', 'S1 IF', 'Semester 4'],
  author: AUTHORS.RM,
  fakultas: 'Fakultas Informatika (FIF)',
  prodi: 'S1 Informatika',
  semester: 4,
  matkul: 'Desain dan Analisis Algoritma',
  year: 2025,
  rating: 4.8,
  downloads: '1.5k',
};

const R_JARKOM = {
  category: 'tugas',
  course: 'CSH2J3 Jaringan Komputer',
  title: 'Konfigurasi Routing OSPF dan VLAN pada Cisco Packet Tracer',
  description:
    'Simulasi jaringan enterprise dengan OSPF multi-area, VLAN trunking, dan access control list (ACL) untuk keamanan jaringan.',
  tags: ['Informatika', 'S1 IF', 'Semester 5'],
  author: AUTHORS.AH,
  fakultas: 'Fakultas Informatika (FIF)',
  prodi: 'S1 Informatika',
  semester: 5,
  matkul: 'Jaringan Komputer',
  year: 2024,
  rating: 4.6,
  downloads: '920',
};

const R_BASDAT = {
  category: 'tugas',
  course: 'CSI2X3 Basis Data',
  title: 'Perancangan ERD dan Implementasi Query SQL Sistem Akademik',
  description:
    'Desain basis data relasional lengkap dengan ERD, normalisasi hingga 3NF, dan implementasi stored procedure di PostgreSQL.',
  tags: ['Informatika', 'S1 RPL', 'Semester 3'],
  author: AUTHORS.NS,
  fakultas: 'Fakultas Informatika (FIF)',
  prodi: 'S1 Rekayasa Perangkat Lunak',
  semester: 3,
  matkul: 'Basis Data',
  year: 2025,
  rating: 4.5,
  downloads: '1.8k',
};

const R_RPL = {
  category: 'tugas',
  course: 'CCI3K3 Rekayasa Perangkat Lunak',
  title: 'Dokumen SRS Sistem Informasi Perpustakaan Digital Kampus',
  description:
    'Software Requirements Specification (IEEE 830) untuk aplikasi perpustakaan digital yang mencakup use case diagram dan sequence diagram.',
  tags: ['Informatika', 'S1 RPL', 'Semester 5'],
  author: AUTHORS.SP,
  fakultas: 'Fakultas Informatika (FIF)',
  prodi: 'S1 Rekayasa Perangkat Lunak',
  semester: 5,
  matkul: 'Rekayasa Perangkat Lunak',
  year: 2026,
  rating: 4.9,
  downloads: '2.3k',
};

const R_PBP = {
  category: 'tugas',
  course: 'CCI2V3 Pemrograman Berbasis Platform',
  title: 'Laporan Proyek Akhir: Pengembangan REST API dengan Node.js dan Express',
  description:
    'Dokumentasi pembuatan REST API CRUD lengkap dengan autentikasi JWT, middleware validasi, dan deployment ke cloud.',
  tags: ['Informatika', 'S1 IF', 'Semester 4'],
  author: AUTHORS.IL,
  fakultas: 'Fakultas Informatika (FIF)',
  prodi: 'S1 Informatika',
  semester: 4,
  matkul: 'Pemrograman Berbasis Platform',
  year: 2025,
  rating: 4.7,
  downloads: '1.1k',
};

// ─── Kategori: Project ───────────────────────────────────────────────

const R_ECOMMERCE = {
  category: 'project',
  course: 'CCI3K3 Proyek Perangkat Lunak',
  title: 'Tokopedia Clone: E-Commerce Platform dengan React dan Spring Boot',
  description:
    'Proyek kelompok membangun marketplace full-stack dengan fitur keranjang, pembayaran Midtrans, dan dashboard admin.',
  tags: ['Informatika', 'S1 RPL', 'Semester 6'],
  author: AUTHORS.YP,
  fakultas: 'Fakultas Informatika (FIF)',
  prodi: 'S1 Rekayasa Perangkat Lunak',
  semester: 6,
  matkul: 'Proyek Perangkat Lunak',
  year: 2025,
  rating: 4.8,
  downloads: '2.1k',
};

const R_IOT = {
  category: 'project',
  course: 'CCI3P3 Internet of Things',
  title: 'Smart Classroom Monitoring System dengan ESP32 dan MQTT',
  description:
    'Sistem monitoring suhu, kelembaban, dan kualitas udara ruang kelas kampus menggunakan sensor DHT22 dan dashboard real-time.',
  tags: ['Informatika', 'S1 IF', 'Semester 6'],
  author: AUTHORS.KR,
  fakultas: 'Fakultas Informatika (FIF)',
  prodi: 'S1 Informatika',
  semester: 6,
  matkul: 'Internet of Things',
  year: 2024,
  rating: 4.9,
  downloads: '1.4k',
};

const R_MOBILE = {
  category: 'project',
  course: 'CCI3M3 Pengembangan Aplikasi Mobile',
  title: 'Aplikasi Manajemen Tugas Mahasiswa Berbasis Flutter',
  description:
    'Aplikasi cross-platform untuk tracking deadline tugas kuliah dengan fitur notifikasi, kalender, dan sinkronisasi Firebase.',
  tags: ['Informatika', 'S1 RPL', 'Semester 5'],
  author: AUTHORS.AN,
  fakultas: 'Fakultas Informatika (FIF)',
  prodi: 'S1 Rekayasa Perangkat Lunak',
  semester: 5,
  matkul: 'Pengembangan Aplikasi Mobile',
  year: 2025,
  rating: 4.6,
  downloads: '780',
};

const R_GAMEDEV = {
  category: 'project',
  course: 'CCI2G3 Pemrograman Game',
  title: 'Platformer 2D: Game Edukasi Sejarah Indonesia dengan Unity',
  description:
    'Game side-scrolling yang mengajarkan sejarah kemerdekaan Indonesia melalui mini-games dan quiz interaktif.',
  tags: ['Informatika', 'S1 IF', 'Semester 4'],
  author: AUTHORS.MF,
  fakultas: 'Fakultas Informatika (FIF)',
  prodi: 'S1 Informatika',
  semester: 4,
  matkul: 'Pemrograman Game',
  year: 2024,
  rating: 4.5,
  downloads: '650',
};

// ─── Kategori: Skripsi & Tugas Akhir ─────────────────────────────────

const R_TA_GOTO = {
  category: 'skripsi',
  course: 'CCK420 Tugas Akhir',
  title: 'Laporan Magang: Backend Engineer Microservices di GoTo Financial',
  description:
    'Dokumentasi arsitektur Kafka event-driven, optimasi indexing PostgreSQL transaksi, dan monitoring layanan menggunakan Grafana.',
  tags: ['Informatika', 'S1 IF', 'Semester 7'],
  author: AUTHORS.DR,
  fakultas: 'Fakultas Informatika (FIF)',
  prodi: 'S1 Informatika',
  semester: 7,
  matkul: 'Tugas Akhir',
  year: 2023,
};

const R_TA_NLP = {
  category: 'skripsi',
  course: 'CCK420 Tugas Akhir',
  title: 'Klasifikasi Berita Hoax Bahasa Indonesia Menggunakan Transformer BERT',
  description:
    'Tugas akhir yang membandingkan akurasi model BERT, RoBERTa, dan ALBERT pada dataset berita hoax dari media sosial Indonesia.',
  tags: ['Informatika', 'S1 IF', 'Semester 8'],
  author: AUTHORS.KR,
  fakultas: 'Fakultas Informatika (FIF)',
  prodi: 'S1 Informatika',
  semester: 8,
  matkul: 'Tugas Akhir',
  year: 2024,
  rating: 4.9,
  downloads: '3.2k',
};

const R_TA_CLOUD = {
  category: 'skripsi',
  course: 'CCK420 Tugas Akhir',
  title: 'Optimasi Auto-Scaling Kubernetes untuk Aplikasi E-Learning Kampus',
  description:
    'Penelitian perbandingan strategi HPA dan VPA pada cluster Kubernetes, diuji dengan load testing pada sistem e-learning Tel-U.',
  tags: ['Informatika', 'S1 TI', 'Semester 8'],
  author: AUTHORS.BW,
  fakultas: 'Fakultas Informatika (FIF)',
  prodi: 'S1 Teknologi Informasi',
  semester: 8,
  matkul: 'Tugas Akhir',
  year: 2025,
  rating: 4.7,
  downloads: '1.9k',
};

const R_TA_CV = {
  category: 'skripsi',
  course: 'CCK420 Tugas Akhir',
  title: 'Deteksi Objek Real-Time untuk Sistem Parkir Cerdas Kampus Tel-U',
  description:
    'Implementasi YOLOv8 untuk mendeteksi ketersediaan slot parkir secara real-time menggunakan CCTV kampus yang sudah ada.',
  tags: ['Informatika', 'S1 IF', 'Semester 8'],
  author: AUTHORS.RA,
  fakultas: 'Fakultas Informatika (FIF)',
  prodi: 'S1 Informatika',
  semester: 8,
  matkul: 'Tugas Akhir',
  year: 2026,
  rating: 4.8,
  downloads: '2.5k',
};

// ─── Kategori: Ujian & Latihan Soal ──────────────────────────────────

const R_UTS_BASDAT = {
  category: 'ujian',
  course: 'CSI2X3 Basis Data',
  title: 'Soal UTS Basis Data Semester Ganjil 2025/2026 + Pembahasan',
  description:
    'Kumpulan soal UTS Basis Data beserta jawaban dan pembahasan langkah demi langkah. Mencakup ERD, normalisasi, dan SQL query.',
  tags: ['Informatika', 'S1 IF', 'Semester 3'],
  author: AUTHORS.AH,
  fakultas: 'Fakultas Informatika (FIF)',
  prodi: 'S1 Informatika',
  semester: 3,
  matkul: 'Basis Data',
  year: 2026,
  rating: 4.6,
  downloads: '2.1k',
};

const R_UAS_KALKULUS = {
  category: 'ujian',
  course: 'MAT1A3 Kalkulus I',
  title: 'Bank Soal UAS Kalkulus I — 5 Tahun Terakhir (2021–2025)',
  description:
    'Kompilasi soal UAS Kalkulus I dari 5 tahun terakhir lengkap dengan kunci jawaban dan tips penyelesaian cepat.',
  tags: ['Informatika', 'S1 IF', 'Semester 1'],
  author: AUTHORS.NS,
  fakultas: 'Fakultas Informatika (FIF)',
  prodi: 'S1 Informatika',
  semester: 1,
  matkul: 'Kalkulus I',
  year: 2025,
  rating: 4.9,
  downloads: '4.5k',
};

const R_UTS_ALPRO = {
  category: 'ujian',
  course: 'CSI1B3 Algoritma dan Pemrograman',
  title: 'Latihan Soal UTS Algoritma dan Pemrograman (C++)',
  description:
    'Kumpulan soal latihan UTS AlPro dalam bahasa C++ mencakup percabangan, perulangan, array, dan fungsi.',
  tags: ['Informatika', 'S1 IF', 'Semester 2'],
  author: AUTHORS.DW,
  fakultas: 'Fakultas Informatika (FIF)',
  prodi: 'S1 Informatika',
  semester: 2,
  matkul: 'Algoritma dan Pemrograman',
  year: 2025,
  rating: 4.7,
  downloads: '3.8k',
};

const R_UAS_STATIS = {
  category: 'ujian',
  course: 'MAT2C3 Statistika dan Probabilitas',
  title: 'Soal UAS Statistika dan Probabilitas + Rumus Ringkas',
  description:
    'Paket soal UAS Statprob lengkap dengan cheat sheet rumus distribusi, hipotesis, dan regresi linear.',
  tags: ['Informatika', 'S1 IF', 'Semester 3'],
  author: AUTHORS.IL,
  fakultas: 'Fakultas Informatika (FIF)',
  prodi: 'S1 Informatika',
  semester: 3,
  matkul: 'Statistika dan Probabilitas',
  year: 2024,
  rating: 4.5,
  downloads: '2.9k',
};

// ─── Kategori: Riset & Publikasi Paper ───────────────────────────────

const R_SENTIMEN = {
  category: 'riset',
  course: 'CCK420 Tugas Akhir',
  title: 'Analisis Sentimen Twitter Menggunakan IndoBERT dan LSTM',
  description:
    'Eksperimen komparasi akurasi arsitektur transformers IndoBERT dengan baseline LSTM pada dataset tweet berbahasa Indonesia.',
  tags: ['Informatika', 'S1 IF', 'Semester 7'],
  author: AUTHORS.DR,
  fakultas: 'Fakultas Informatika (FIF)',
  prodi: 'S1 Informatika',
  semester: 7,
  matkul: 'Tugas Akhir',
  year: 2024,
};

const R_BLOCKCHAIN = {
  category: 'riset',
  course: 'CCI3S3 Keamanan Informasi',
  title: 'Implementasi Blockchain untuk Verifikasi Ijazah Digital Perguruan Tinggi',
  description:
    'Paper penelitian tentang pemanfaatan smart contract Ethereum untuk otentikasi dan validasi ijazah digital anti-pemalsuan.',
  tags: ['Informatika', 'S1 IF', 'Semester 6'],
  author: AUTHORS.BW,
  fakultas: 'Fakultas Informatika (FIF)',
  prodi: 'S1 Informatika',
  semester: 6,
  matkul: 'Keamanan Informasi',
  year: 2025,
  rating: 4.8,
  downloads: '1.7k',
};

const R_EDGE_AI = {
  category: 'riset',
  course: 'CSH3P3 Machine Learning',
  title: 'Optimasi Model CNN untuk Edge Computing pada Perangkat IoT',
  description:
    'Penelitian teknik pruning dan quantization model deep learning agar bisa berjalan efisien di Raspberry Pi dan Jetson Nano.',
  tags: ['Informatika', 'S1 IF', 'Semester 7'],
  author: AUTHORS.RM,
  fakultas: 'Fakultas Informatika (FIF)',
  prodi: 'S1 Informatika',
  semester: 7,
  matkul: 'Machine Learning',
  year: 2025,
  rating: 4.9,
  downloads: '2.0k',
};

const R_UX_RESEARCH = {
  category: 'riset',
  course: 'CCI2O4 User Experience',
  title: 'Evaluasi Heuristik Aplikasi iGracias Telkom University',
  description:
    'Studi evaluasi usability portal akademik iGracias menggunakan metode heuristik Nielsen dengan 30 responden mahasiswa.',
  tags: ['Informatika', 'S1 RPL', 'Semester 5'],
  author: AUTHORS.SP,
  fakultas: 'Fakultas Informatika (FIF)',
  prodi: 'S1 Rekayasa Perangkat Lunak',
  semester: 5,
  matkul: 'User Experience',
  year: 2026,
  rating: 4.6,
  downloads: '1.3k',
};

// ─── Kategori: Laporan Magang & PKL ──────────────────────────────────

const R_MAGANG_TOKI = {
  category: 'magang',
  course: 'CCK320 Kerja Praktek',
  title: 'Laporan PKL: Frontend Developer di Tokopedia (React.js)',
  description:
    'Dokumentasi pengalaman magang sebagai frontend developer, mencakup pengembangan design system dan optimasi performa web.',
  tags: ['Informatika', 'S1 IF', 'Semester 6'],
  author: AUTHORS.KR,
  fakultas: 'Fakultas Informatika (FIF)',
  prodi: 'S1 Informatika',
  semester: 6,
  matkul: 'Kerja Praktek',
  year: 2024,
  rating: 4.8,
  downloads: '2.7k',
};

const R_MAGANG_GRAB = {
  category: 'magang',
  course: 'CCK320 Kerja Praktek',
  title: 'Laporan Magang: Data Engineer Intern di Grab Indonesia',
  description:
    'Pengalaman membangun data pipeline menggunakan Apache Airflow dan BigQuery untuk analitik performa driver.',
  tags: ['Informatika', 'S1 TI', 'Semester 6'],
  author: AUTHORS.MF,
  fakultas: 'Fakultas Informatika (FIF)',
  prodi: 'S1 Teknologi Informasi',
  semester: 6,
  matkul: 'Kerja Praktek',
  year: 2025,
  rating: 4.7,
  downloads: '1.6k',
};

const R_MAGANG_BCA = {
  category: 'magang',
  course: 'CCK320 Kerja Praktek',
  title: 'Laporan PKL: IT Security Analyst di BCA Digital',
  description:
    'Dokumentasi aktivitas security testing, vulnerability assessment, dan penerapan OWASP Top 10 pada aplikasi perbankan.',
  tags: ['Informatika', 'S1 IF', 'Semester 7'],
  author: AUTHORS.AH,
  fakultas: 'Fakultas Informatika (FIF)',
  prodi: 'S1 Informatika',
  semester: 7,
  matkul: 'Kerja Praktek',
  year: 2025,
  rating: 4.9,
  downloads: '3.1k',
};

// ─── Kategori: Lainnya ───────────────────────────────────────────────

const R_BEASISWA = {
  category: 'lainnya',
  course: 'Panduan Beasiswa',
  title: 'Panduan Lengkap Esai Beasiswa LPDP untuk Mahasiswa Tel-U',
  description:
    'Tips dan contoh esai penerima beasiswa LPDP dari alumni Telkom University. Dilengkapi template dan checklist dokumen.',
  tags: ['Beasiswa', 'LPDP', 'Umum'],
  author: AUTHORS.AN,
  fakultas: 'Fakultas Informatika (FIF)',
  prodi: 'S1 Sistem Informasi',
  semester: 6,
  matkul: '',
  year: 2025,
  rating: 4.9,
  downloads: '5.2k',
};

const R_LOMBA = {
  category: 'lainnya',
  course: 'Kompetisi Gemastik',
  title: 'Strategi Persiapan Gemastik: Dari Proposal hingga Final',
  description:
    'Panduan komprehensif persiapan lomba Gemastik kategori pengembangan perangkat lunak berdasarkan pengalaman finalis.',
  tags: ['Kompetisi', 'Gemastik', 'Umum'],
  author: AUTHORS.YP,
  fakultas: 'Fakultas Informatika (FIF)',
  prodi: 'S1 Rekayasa Perangkat Lunak',
  semester: 5,
  matkul: '',
  year: 2024,
  rating: 4.8,
  downloads: '3.6k',
};

const R_RESUME_LAB = {
  category: 'lainnya',
  course: 'Ringkasan Praktikum',
  title: 'Ringkasan Praktikum Sistem Operasi: Linux Command Cheatsheet',
  description:
    'Kompilasi perintah Linux esensial untuk praktikum SO mencakup file management, process, permission, dan shell scripting.',
  tags: ['Informatika', 'S1 IF', 'Semester 3'],
  author: AUTHORS.RA,
  fakultas: 'Fakultas Informatika (FIF)',
  prodi: 'S1 Informatika',
  semester: 3,
  matkul: 'Sistem Operasi',
  year: 2026,
  rating: 4.7,
  downloads: '4.1k',
};

const R_STARTUP = {
  category: 'lainnya',
  course: 'Kewirausahaan',
  title: 'Proposal Bisnis Startup EdTech: Platform Belajar Coding Anak',
  description:
    'Proposal lengkap business model canvas, analisis SWOT, dan strategi go-to-market untuk startup di bidang education technology.',
  tags: ['Bisnis', 'Startup', 'Kewirausahaan'],
  author: AUTHORS.FP,
  fakultas: 'Fakultas Informatika (FIF)',
  prodi: 'S1 Rekayasa Perangkat Lunak',
  semester: 7,
  matkul: 'Kewirausahaan',
  year: 2025,
  rating: 4.5,
  downloads: '890',
};

// Beberapa tambahan untuk memastikan > 48 resource total
const R_WEBDEV = {
  category: 'tugas',
  course: 'CCI2W3 Pemrograman Web',
  title: 'Tugas Besar Pemrograman Web: Website Portfolio Interaktif',
  description:
    'Laporan pembuatan website portfolio responsif menggunakan HTML, CSS, dan JavaScript vanilla dengan animasi scroll.',
  tags: ['Informatika', 'S1 IF', 'Semester 3'],
  author: AUTHORS.DW,
  fakultas: 'Fakultas Informatika (FIF)',
  prodi: 'S1 Informatika',
  semester: 3,
  matkul: 'Pemrograman Web',
  year: 2024,
  rating: 4.4,
  downloads: '720',
};

const R_AI_ETHICS = {
  category: 'riset',
  course: 'CCI3E3 Etika Profesi',
  title: 'Studi Etika Penggunaan AI Generatif dalam Tugas Akademik',
  description:
    'Paper analisis dampak dan panduan etis penggunaan ChatGPT, Copilot, dan AI generatif lainnya dalam lingkungan akademik.',
  tags: ['Informatika', 'S1 IF', 'Semester 5'],
  author: AUTHORS.FP,
  fakultas: 'Fakultas Informatika (FIF)',
  prodi: 'S1 Informatika',
  semester: 5,
  matkul: 'Etika Profesi',
  year: 2026,
  rating: 4.6,
  downloads: '1.9k',
};

const R_SISDIG = {
  category: 'tugas',
  course: 'CSI1C3 Sistem Digital',
  title: 'Laporan Praktikum Rangkaian Kombinasional dan Sekuensial',
  description:
    'Laporan praktikum mencakup desain rangkaian multiplexer, decoder, flip-flop, dan counter menggunakan Logisim.',
  tags: ['Informatika', 'S1 IF', 'Semester 2'],
  author: AUTHORS.MF,
  fakultas: 'Fakultas Informatika (FIF)',
  prodi: 'S1 Informatika',
  semester: 2,
  matkul: 'Sistem Digital',
  year: 2024,
  rating: 4.3,
  downloads: '560',
};

const R_PROYEK_DS = {
  category: 'project',
  course: 'CSH3D3 Data Science',
  title: 'Prediksi Harga Rumah Bandung dengan Random Forest dan XGBoost',
  description:
    'Proyek data science end-to-end dari scraping data properti Bandung hingga deployment model prediksi harga dengan Streamlit.',
  tags: ['Informatika', 'S1 IF', 'Semester 6'],
  author: AUTHORS.RA,
  fakultas: 'Fakultas Informatika (FIF)',
  prodi: 'S1 Informatika',
  semester: 6,
  matkul: 'Data Science',
  year: 2025,
  rating: 4.7,
  downloads: '1.3k',
};

const R_UTS_OOP = {
  category: 'ujian',
  course: 'CSI2P3 Pemrograman Berorientasi Objek',
  title: 'Soal UTS PBO Java + Penjelasan Konsep OOP',
  description:
    'Kumpulan soal UTS Pemrograman Berorientasi Objek beserta penjelasan konsep inheritance, polymorphism, dan abstraction.',
  tags: ['Informatika', 'S1 IF', 'Semester 3'],
  author: AUTHORS.ZF,
  fakultas: 'Fakultas Informatika (FIF)',
  prodi: 'S1 Informatika',
  semester: 3,
  matkul: 'Pemrograman Berorientasi Objek',
  year: 2026,
  rating: 4.8,
  downloads: '3.4k',
};

const R_TA_CHATBOT = {
  category: 'skripsi',
  course: 'CCK420 Tugas Akhir',
  title: 'Chatbot Konsultasi Akademik Menggunakan RAG dan GPT-4',
  description:
    'Tugas akhir membangun chatbot berbasis Retrieval-Augmented Generation untuk menjawab pertanyaan seputar kurikulum Tel-U.',
  tags: ['Informatika', 'S1 IF', 'Semester 8'],
  author: AUTHORS.IL,
  fakultas: 'Fakultas Informatika (FIF)',
  prodi: 'S1 Informatika',
  semester: 8,
  matkul: 'Tugas Akhir',
  year: 2026,
  rating: 4.9,
  downloads: '2.8k',
};

const R_MAGANG_GOJEK = {
  category: 'magang',
  course: 'CCK320 Kerja Praktek',
  title: 'Laporan PKL: Mobile Engineer Intern di Gojek (Kotlin)',
  description:
    'Pengalaman mengembangkan fitur di aplikasi Gojek menggunakan Kotlin, MVVM architecture, dan unit testing.',
  tags: ['Informatika', 'S1 IF', 'Semester 6'],
  author: AUTHORS.YP,
  fakultas: 'Fakultas Informatika (FIF)',
  prodi: 'S1 Informatika',
  semester: 6,
  matkul: 'Kerja Praktek',
  year: 2024,
  rating: 4.8,
  downloads: '2.2k',
};

const R_MIKRO = {
  category: 'tugas',
  course: 'CSI2D3 Arsitektur dan Organisasi Komputer',
  title: 'Simulasi Pipeline Prosesor MIPS 5-Stage pada VHDL',
  description:
    'Tugas besar implementasi pipeline prosesor MIPS dengan forwarding dan hazard detection menggunakan ModelSim.',
  tags: ['Informatika', 'S1 IF', 'Semester 4'],
  author: AUTHORS.BW,
  fakultas: 'Fakultas Informatika (FIF)',
  prodi: 'S1 Informatika',
  semester: 4,
  matkul: 'Arsitektur dan Organisasi Komputer',
  year: 2024,
  rating: 4.4,
  downloads: '680',
};

// ─── Foto sampul: rotasi seimbang antara foto otentik & banner default resmi ──
const thumbFor = (i) => BALANCED_PALETTE[(i - 1) % BALANCED_PALETTE.length];

// ── Kumpulkan semua resource ─────────────────────────────────────────
export const relevantResources = [
  // Page 1 (12 items)
  make(R_ASTAR, { thumb: thumbFor(1) }),
  make(R_SENTIMEN, { thumb: thumbFor(2), bookmarked: true }),
  make(R_TA_GOTO, { thumb: thumbFor(3) }),
  make(R_ELISITASI, { thumb: thumbFor(4) }),
  make(R_ECOMMERCE, { thumb: thumbFor(5) }),
  make(R_UTS_BASDAT, { thumb: thumbFor(6) }),
  make(R_BLOCKCHAIN, { thumb: thumbFor(7) }),
  make(R_MAGANG_TOKI, { thumb: thumbFor(8) }),
  make(R_TA_NLP, { thumb: thumbFor(9) }),
  make(R_DAA, { thumb: thumbFor(10) }),
  make(R_IOT, { thumb: thumbFor(11), bookmarked: true }),
  make(R_UAS_KALKULUS, { thumb: thumbFor(12) }),

  // Page 2 (12 items)
  make(R_BASDAT, { thumb: thumbFor(13) }),
  make(R_JARKOM, { thumb: thumbFor(14) }),
  make(R_MOBILE, { thumb: thumbFor(15) }),
  make(R_BEASISWA, { thumb: thumbFor(16) }),
  make(R_TA_CLOUD, { thumb: thumbFor(17) }),
  make(R_UTS_ALPRO, { thumb: thumbFor(18) }),
  make(R_EDGE_AI, { thumb: thumbFor(19) }),
  make(R_MAGANG_GRAB, { thumb: thumbFor(20) }),
  make(R_RPL, { thumb: thumbFor(21), bookmarked: true }),
  make(R_GAMEDEV, { thumb: thumbFor(22) }),
  make(R_LOMBA, { thumb: thumbFor(1) }),
  make(R_UAS_STATIS, { thumb: thumbFor(2) }),

  // Page 3 (12 items)
  make(R_PBP, { thumb: thumbFor(3) }),
  make(R_TA_CV, { thumb: thumbFor(4) }),
  make(R_MAGANG_BCA, { thumb: thumbFor(5) }),
  make(R_UX_RESEARCH, { thumb: thumbFor(6) }),
  make(R_RESUME_LAB, { thumb: thumbFor(7) }),
  make(R_STARTUP, { thumb: thumbFor(8) }),
  make(R_WEBDEV, { thumb: thumbFor(9) }),
  make(R_AI_ETHICS, { thumb: thumbFor(10) }),
  make(R_SISDIG, { thumb: thumbFor(11) }),
  make(R_PROYEK_DS, { thumb: thumbFor(12), bookmarked: true }),
  make(R_UTS_OOP, { thumb: thumbFor(13) }),
  make(R_TA_CHATBOT, { thumb: thumbFor(14) }),

  // Page 4 (partial — 4 items, membuat total 40)
  make(R_MAGANG_GOJEK, { thumb: thumbFor(15) }),
  make(R_MIKRO, { thumb: thumbFor(16) }),
  make(R_ASTAR, { thumb: thumbFor(17), title: 'Implementasi Dijkstra Shortest Path pada Peta Kampus Tel-U' }),
  make(R_SENTIMEN, { thumb: thumbFor(18), title: 'Analisis Topik Trending Twitter Indonesia dengan LDA', bookmarked: true }),
];

// Deskripsi lebih panjang (2 baris) seperti di Figma
const LONG_ASTAR =
  'Laporan tugas besar dilengkapi analisis kompleksitas waktu Big-O, benchmarking, dan evaluasi jalur pada berbagai skenario. Dilengkapi source code, dataset peta uji, dan perbandingan dengan algoritma Dijkstra serta Greedy Best-First Search.';
export const recentlyViewed = [
  make(R_ASTAR, { thumb: 'banner-6', description: LONG_ASTAR }),
  make(R_SENTIMEN, { thumb: 'foto-1', description: LONG_ASTAR }),
  make(R_TA_GOTO, { thumb: 'banner-2', description: LONG_ASTAR }),
];

export const facultyResearch = [
  make(R_SENTIMEN, { thumb: 'foto-3' }),
  make(R_TA_GOTO, { thumb: 'banner-6' }),
  make(R_BLOCKCHAIN, { thumb: 'banner-2' }),
  make(R_EDGE_AI, { thumb: 'foto-1' }),
];

export const favoriteCourses = [
  make(R_BASDAT, { thumb: 'banner-8' }),
  make(R_DAA, { thumb: 'foto-2' }),
  make(R_RPL, { thumb: 'banner-11' }),
  make(R_PBP, { thumb: 'foto-4' }),
];

export const trending = [
  make(R_BEASISWA, { thumb: 'banner-12' }),
  make(R_UAS_KALKULUS, { thumb: 'foto-5' }),
  make(R_MAGANG_BCA, { thumb: 'banner-1' }),
  make(R_TA_NLP, { thumb: 'foto-8' }),
];

// Halaman hasil eksplorasi (setelah search)
export const searchResults = relevantResources;

// Halaman Koleksi Saya (semua sudah di-bookmark)
export const bookmarkedResources = [
  make(R_ASTAR, { bookmarked: true, thumbnail: false }),
  make(R_SENTIMEN, { bookmarked: true, thumbnail: false }),
  make(R_TA_GOTO, { bookmarked: true, thumbnail: false }),
  make(R_ECOMMERCE, { bookmarked: true, thumbnail: false }),
  make(R_BEASISWA, { bookmarked: true, thumbnail: false }),
  make(R_UAS_KALKULUS, { bookmarked: true, thumbnail: false }),
];
