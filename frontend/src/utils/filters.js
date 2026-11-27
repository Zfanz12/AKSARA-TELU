// Logika filter & urutan hasil eksplorasi (FR-EXP-01, FR-EXP-02, FR-EXP-03).
// Filter disimpan di URL (?q=&kategori=&fakultas=…) supaya bisa dibagikan, di-refresh,
// dan dibawa dari halaman Eksplorasi ke halaman Hasil.

import { matchSearch } from './search';

export const CATEGORY_KEYS = ['tugas', 'project', 'skripsi', 'ujian', 'riset', 'magang', 'lainnya'];

/** URLSearchParams → objek filter */
export function readFilters(params) {
  const list = (k) =>
    (params.get(k) || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
  const range = (k, def) => {
    const [a, b] = (params.get(k) || '').split('-').map(Number);
    return [Number.isFinite(a) && a ? a : def[0], Number.isFinite(b) && b ? b : def[1]];
  };
  return {
    q: params.get('q') || '',
    kategori: list('kategori'),
    fakultas: params.get('fakultas') || '',
    prodi: params.get('prodi') || '',
    semester: list('semester').map(Number).filter(Boolean),
    matkul: list('matkul'),
    format: list('format').map((s) => s.toUpperCase()),
    tahun: range('tahun', [2010, 2026]),
    rating: range('rating', [1, 5]),
    urut: params.get('urut') || '',
  };
}

/** objek filter → query string (nilai default tidak ditulis) */
export function writeFilters(f) {
  const out = {};
  if (f.q) out.q = f.q;
  if (f.kategori?.length) out.kategori = f.kategori.join(',');
  if (f.fakultas) out.fakultas = f.fakultas;
  if (f.prodi) out.prodi = f.prodi;
  if (f.semester?.length) out.semester = f.semester.join(',');
  if (f.matkul?.length) out.matkul = f.matkul.join(',');
  if (f.format?.length) out.format = f.format.join(',');
  if (f.tahun && (f.tahun[0] !== 2010 || f.tahun[1] !== 2026)) out.tahun = f.tahun.join('-');
  if (f.rating && (f.rating[0] !== 1 || f.rating[1] !== 5)) out.rating = f.rating.join('-');
  if (f.urut) out.urut = f.urut;
  return out;
}

export function countActive(f) {
  return (
    f.kategori.length +
    (f.fakultas ? 1 : 0) +
    (f.prodi ? 1 : 0) +
    f.semester.length +
    f.matkul.length +
    f.format.length +
    (f.tahun[0] !== 2010 || f.tahun[1] !== 2026 ? 1 : 0) +
    (f.rating[0] !== 1 || f.rating[1] !== 5 ? 1 : 0)
  );
}

const norm = (s = '') => String(s).toLowerCase();

/** Saring daftar resource di sisi klien. Field yang tidak tersedia pada data tidak ikut menyaring. */
export function applyFilters(items, f) {
  return items.filter((r) => {
    if (f.q && !matchSearch(r, f.q)) return false;
    if (f.kategori.length) {
      const matchCat = f.kategori.some(
        (k) =>
          k === r.category ||
          k === r.categoryKey ||
          k === r.thumb ||
          (r.categoryId && k === r.categoryId) ||
          (r.categoryLabel && norm(r.categoryLabel).includes(norm(k)))
      );
      if (!matchCat) return false;
    }
    if (f.fakultas && r.fakultas && r.fakultas !== f.fakultas) return false;
    if (f.prodi) {
      const pTarget = norm(f.prodi);
      const rProdiStr = norm(`${r.prodi || ''} ${(r.tags || []).join(' ')}`);
      if (!rProdiStr.includes(pTarget) && !pTarget.includes(norm(r.prodi || '___'))) return false;
    }
    if (f.semester.length) {
      const semNum =
        Number(r.semester) ||
        (r.tags && parseInt((r.tags.find((t) => /semester/i.test(t)) || '').replace(/\D/g, ''), 10));
      if (!semNum || !f.semester.includes(semNum)) return false;
    }
    if (f.matkul.length) {
      const rCourseStr = norm(`${r.matkul || ''} ${r.course || ''} ${r.title || ''}`);
      if (!f.matkul.some((m) => rCourseStr.includes(norm(m)))) return false;
    }
    if (f.format.length) {
      const rFormat = String(r.format || r.tipe_file || '').toUpperCase();
      if (!f.format.some((fmt) => rFormat.includes(fmt))) return false;
    }
    if (f.tahun && (f.tahun[0] !== 2010 || f.tahun[1] !== 2026)) {
      const yr = Number(r.year || (r.createdAt ? new Date(r.createdAt).getFullYear() : 0));
      if (yr && (yr < f.tahun[0] || yr > f.tahun[1])) return false;
    }
    if (f.rating && (f.rating[0] !== 1 || f.rating[1] !== 5)) {
      const rating = Number(r.rating) || 0;
      if (rating < f.rating[0] || rating > f.rating[1]) return false;
    }
    return true;
  });
}

const downloadsNum = (d) => {
  const s = String(d || '0').toLowerCase();
  return s.endsWith('k') ? parseFloat(s) * 1000 : parseFloat(s) || 0;
};

export function sortResources(items, sort) {
  const list = [...items];
  const time = (r) => (r.createdAt ? new Date(r.createdAt).getTime() : (r.year || 0) * 1e10);
  if (sort === 'Terbaru') return list.sort((a, b) => time(b) - time(a) || (b.id > a.id ? 1 : -1));
  if (sort === 'Terlama') return list.sort((a, b) => time(a) - time(b) || (a.id > b.id ? 1 : -1));
  if (sort === 'Rating Tertinggi') return list.sort((a, b) => (Number(b.rating) || 0) - (Number(a.rating) || 0));
  if (sort === 'Paling Banyak Diunduh')
    return list.sort((a, b) => downloadsNum(b.downloads) - downloadsNum(a.downloads));
  return list; // Paling Relevan = urutan dari server / pencarian
}
