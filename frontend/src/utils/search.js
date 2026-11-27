/**
 * Utilitas pencarian cerdas untuk Eksplorasi & Wawasan (multi-field, multi-term, fuzzy typo tolerance).
 * Mencakup pencarian di:
 * - Judul / Title
 * - Deskripsi / Sub-judul / Excerpt
 * - Kategori / Category Label
 * - Tag & Kata Kunci (Keywords)
 * - Mata Kuliah / Course / Sumber
 * - Penulis / Author
 */

function damerauLevenshtein(a, b) {
  if (a === b) return 0;
  const al = a.length;
  const bl = b.length;
  if (Math.abs(al - bl) > 2) return 99;
  const d = [];
  for (let i = 0; i <= al; i++) d[i] = [i];
  for (let j = 0; j <= bl; j++) d[0][j] = j;
  for (let i = 1; i <= al; i++) {
    for (let j = 1; j <= bl; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
      }
    }
  }
  return d[al][bl];
}

export function normalizeSearch(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/[#\-_/\\,.;:!?()[\]{}"']/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Mencocokkan query pencarian ke item (resource atau wawasan).
 * @param {object} item
 * @param {string} rawQuery
 * @returns {boolean}
 */
export function matchSearch(item, rawQuery) {
  if (!item) return false;
  const qNorm = normalizeSearch(rawQuery);
  if (!qNorm) return true;

  // Ekstrak semua field yang bisa dicari
  const fields = [
    item.title || item.judul,
    item.description || item.deskripsi || item.sub_judul || item.subtitle || item.excerpt,
    item.category || item.categoryLabel || item.label || item.kategori?.nama_kategori || (typeof item.kategori === 'string' ? item.kategori : ''),
    ...(Array.isArray(item.tags) ? item.tags : []),
    ...(Array.isArray(item.keywords) ? item.keywords : []),
    item.course || item.matkul || item.sumber,
    item.author?.name || item.pengguna?.nama || item.penulis?.nama,
  ]
    .filter(Boolean)
    .map(normalizeSearch);

  const fullText = fields.join(' ');

  // 1. Frasa query lengkap ada di teks gabungan
  if (fullText.includes(qNorm)) return true;

  // 2. Tokenisasi: setiap kata dalam query dicari di dalam teks gabungan
  const qTokens = qNorm.split(' ').filter(Boolean);
  if (qTokens.length === 0) return true;

  const textWords = fullText.split(' ').filter(Boolean);

  const allTokensMatch = qTokens.every((qToken) => {
    // Substring langsung di dalam seluruh teks
    if (fullText.includes(qToken)) return true;

    // Prefiks kata atau toleransi typo (mis. 'beaiswa' -> 'beasiswa')
    return textWords.some((w) => {
      if (w.startsWith(qToken) || qToken.startsWith(w)) return true;
      const maxDist = qToken.length >= 7 ? 2 : qToken.length >= 4 ? 1 : 0;
      if (maxDist > 0 && Math.abs(w.length - qToken.length) <= maxDist) {
        return damerauLevenshtein(qToken, w) <= maxDist;
      }
      return false;
    });
  });

  return allTokensMatch;
}

