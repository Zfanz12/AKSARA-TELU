/**
 * Utilitas untuk mengekstrak / membuat sampul banner kartu dari halaman pertama berkas:
 * - PDF: Render halaman 1 ke Canvas via PDF.js -> data URL
 * - DOCX: Ekstrak docProps/thumbnail.jpeg atau render cover dokumen halaman 1
 * - PPTX / PPT: Ekstrak docProps/thumbnail.jpeg atau render cover slide 1
 * - Gambar (JPG/PNG/WebP): Menggunakan berkas gambar asli
 * - Google Drive: Ekstrak thumbnail via Google Drive Content API
 * - GitHub: Ekstrak OpenGraph repository banner
 * - Fallback: Banner default resmi dari direktori banner_default
 */

import * as pdfjsLib from 'pdfjs-dist';
import pdfWorker from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import JSZip from 'jszip';

// Inisialisasi worker PDF.js dengan worker lokal Vite
if (typeof window !== 'undefined' && pdfjsLib?.GlobalWorkerOptions) {
  pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorker;
}

const STORAGE_KEY = 'aksara_custom_banners';

// Banner default resmi jika berkas tidak bisa diekstrak
const DEFAULT_BANNERS = [
  '/src/assets/thumbs/banner-1.png',
  '/src/assets/thumbs/banner-2.png',
  '/src/assets/thumbs/banner-3.png',
  '/src/assets/thumbs/banner-5.png',
  '/src/assets/thumbs/banner-6.png',
  '/src/assets/thumbs/banner-7.png',
  '/src/assets/thumbs/banner-8.png',
  '/src/assets/thumbs/banner-9.png',
  '/src/assets/thumbs/banner-10.png',
  '/src/assets/thumbs/banner-11.png',
  '/src/assets/thumbs/banner-12.png',
  '/src/assets/thumbs/banner-13.png',
];

/** Simpan banner kustom ke LocalStorage */
export function saveCustomBanner(idOrTitle, dataUrl) {
  if (!idOrTitle || !dataUrl) return;
  try {
    const key = String(idOrTitle).trim().toLowerCase();
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    stored[key] = dataUrl;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(stored));
  } catch (e) {
    console.warn('Gagal menyimpan banner kustom:', e);
  }
}

/** Ambil banner kustom dari LocalStorage */
export function getCustomBanner(id, title) {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    if (id && stored[String(id).trim().toLowerCase()]) {
      return stored[String(id).trim().toLowerCase()];
    }
    if (title && stored[String(title).trim().toLowerCase()]) {
      return stored[String(title).trim().toLowerCase()];
    }
  } catch {}
  return null;
}

/** Fallback banner default deterministik */
export function getRandomDefaultBanner(seed = '') {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash << 5) - hash + seed.charCodeAt(i);
    hash |= 0;
  }
  const idx = Math.abs(hash) % DEFAULT_BANNERS.length;
  return DEFAULT_BANNERS[idx];
}

/** Render halaman 1 PDF ke Data URL (JPEG) */
export async function renderPdfFirstPage(file) {
  const arrayBuffer = await file.arrayBuffer();
  const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
  const pdf = await loadingTask.promise;
  const page = await pdf.getPage(1);

  // Render skala tajam untuk thumbnail kartu (lebar target ~800px)
  const baseViewport = page.getViewport({ scale: 1.0 });
  const scale = Math.max(1.2, Math.min(2.0, 800 / baseViewport.width));
  const viewport = page.getViewport({ scale });

  const canvas = document.createElement('canvas');
  canvas.width = viewport.width;
  canvas.height = viewport.height;
  const ctx = canvas.getContext('2d');

  // Background putih bersih
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  await page.render({ canvasContext: ctx, viewport }).promise;
  return canvas.toDataURL('image/jpeg', 0.88);
}

/** Render cover dokumen DOCX (ekstrak thumbnail asli atau buat cover halaman 1 elegan) */
export async function renderDocxFirstPage(file, meta = {}) {
  try {
    const zip = await JSZip.loadAsync(file);

    // Cek thumbnail bawaan MS Word
    const thumbFile = zip.file('docProps/thumbnail.jpeg') || zip.file('docProps/thumbnail.png');
    if (thumbFile) {
      const b64 = await thumbFile.async('base64');
      const mime = thumbFile.name.endsWith('.png') ? 'image/png' : 'image/jpeg';
      return `data:${mime};base64,${b64}`;
    }

    // Ekstrak teks halaman awal dari word/document.xml
    let docTitle = meta.title || file.name.replace(/\.[^/.]+$/, '');
    let docSubtitle = meta.course || meta.abstract || '';
    let extractedLines = [];

    const docXmlFile = zip.file('word/document.xml');
    if (docXmlFile) {
      const xmlStr = await docXmlFile.async('text');
      const parser = new DOMParser();
      const xmlDoc = parser.parseFromString(xmlStr, 'text/xml');
      const pNodes = Array.from(xmlDoc.getElementsByTagName('w:p'));

      for (const p of pNodes) {
        const text = p.textContent.trim();
        if (text && text.length > 2) {
          extractedLines.push(text);
          if (extractedLines.length >= 8) break;
        }
      }

      if (extractedLines.length > 0) {
        docTitle = extractedLines[0] || docTitle;
        if (extractedLines.length > 1) docSubtitle = extractedLines.slice(1, 3).join(' — ');
      }
    }

    // Gambar cover halaman pertama dokumen akademik Telkom University
    return drawDocumentCoverCanvas({
      title: docTitle,
      subtitle: docSubtitle,
      course: meta.course,
      author: meta.author || 'Mahasiswa Telkom University',
      type: 'DOKUMEN AKADEMIK',
      lines: extractedLines.slice(2, 6),
    });
  } catch (err) {
    console.warn('Gagal membaca struktur DOCX, membuat cover dokumen:', err);
    return drawDocumentCoverCanvas({
      title: meta.title || file.name.replace(/\.[^/.]+$/, ''),
      subtitle: meta.course || '',
      type: 'MICROSOFT WORD DOCUMENT',
    });
  }
}

/** Render cover slide PPTX (ekstrak thumbnail asli atau buat slide 1 16:9) */
export async function renderPptxFirstSlide(file, meta = {}) {
  try {
    const zip = await JSZip.loadAsync(file);

    // Cek thumbnail bawaan PowerPoint
    const thumbFile = zip.file('docProps/thumbnail.jpeg') || zip.file('docProps/thumbnail.png');
    if (thumbFile) {
      const b64 = await thumbFile.async('base64');
      const mime = thumbFile.name.endsWith('.png') ? 'image/png' : 'image/jpeg';
      return `data:${mime};base64,${b64}`;
    }

    // Ekstrak teks slide pertama dari ppt/slides/slide1.xml
    let slideTitle = meta.title || file.name.replace(/\.[^/.]+$/, '');
    let slideSubtitle = meta.course || meta.abstract || '';

    const slide1File = zip.file('ppt/slides/slide1.xml');
    if (slide1File) {
      const xmlStr = await slide1File.async('text');
      const parser = new DOMParser();
      const xmlDoc = parser.parseFromString(xmlStr, 'text/xml');
      const tNodes = Array.from(xmlDoc.getElementsByTagName('a:t'));
      const texts = tNodes.map((n) => n.textContent.trim()).filter(Boolean);

      if (texts.length > 0) slideTitle = texts[0];
      if (texts.length > 1) slideSubtitle = texts.slice(1, 3).join(' • ');
    }

    return drawSlideCoverCanvas({
      title: slideTitle,
      subtitle: slideSubtitle,
      course: meta.course,
    });
  } catch (err) {
    console.warn('Gagal membaca PPTX, membuat cover slide:', err);
    return drawSlideCoverCanvas({
      title: meta.title || file.name.replace(/\.[^/.]+$/, ''),
      subtitle: meta.course || '',
    });
  }
}

/** Ekstrak thumbnail dari Google Drive URL */
export function extractGoogleDriveThumbnail(url = '') {
  const match =
    url.match(/\/file\/d\/([a-zA-Z0-9_-]+)/) ||
    url.match(/id=([a-zA-Z0-9_-]+)/) ||
    url.match(/\/document\/d\/([a-zA-Z0-9_-]+)/) ||
    url.match(/\/presentation\/d\/([a-zA-Z0-9_-]+)/) ||
    url.match(/\/spreadsheets\/d\/([a-zA-Z0-9_-]+)/);

  if (match && match[1]) {
    const fileId = match[1];
    // Google Drive Content CDN thumbnail resolusi tinggi
    return `https://lh3.googleusercontent.com/d/${fileId}=w1000`;
  }
  return null;
}

/** Ekstrak OpenGraph banner dari GitHub repository URL */
export function extractGithubThumbnail(url = '') {
  const match = url.match(/github\.com\/([a-zA-Z0-9_.-]+)\/([a-zA-Z0-9_.-]+)/);
  if (match && match[1] && match[2]) {
    const owner = match[1];
    const repo = match[2].replace(/\.git$/, '');
    return `https://opengraph.githubassets.com/1/${owner}/${repo}`;
  }
  return null;
}

/** Fungsi utama: Ekstrak thumbnail otomatis dari berkas lokal */
export async function generateThumbnailFromFile(file, meta = {}) {
  if (!file) return getRandomDefaultBanner(meta.title);

  const name = (file.name || '').toLowerCase();
  const type = (file.type || '').toLowerCase();

  try {
    // 1. Gambar langsung (PNG / JPG / WEBP)
    if (type.startsWith('image/') || /\.(png|jpe?g|webp)$/i.test(name)) {
      return await new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = (e) => resolve(e.target.result);
        reader.onerror = () => resolve(getRandomDefaultBanner(file.name));
        reader.readAsDataURL(file);
      });
    }

    // 2. Berkas PDF
    if (type === 'application/pdf' || name.endsWith('.pdf')) {
      return await renderPdfFirstPage(file);
    }

    // 3. Berkas Microsoft Word (DOCX)
    if (
      name.endsWith('.docx') ||
      type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ) {
      return await renderDocxFirstPage(file, meta);
    }

    // 4. Berkas Microsoft PowerPoint (PPTX)
    if (
      name.endsWith('.pptx') ||
      type === 'application/vnd.openxmlformats-officedocument.presentationml.presentation'
    ) {
      return await renderPptxFirstSlide(file, meta);
    }

    // 5. DOC / PPT lama atau format lainnya
    if (name.endsWith('.doc')) {
      return drawDocumentCoverCanvas({
        title: meta.title || file.name.replace(/\.[^/.]+$/, ''),
        subtitle: meta.course || '',
        type: 'DOKUMEN KULIAH (DOC)',
      });
    }
    if (name.endsWith('.ppt')) {
      return drawSlideCoverCanvas({
        title: meta.title || file.name.replace(/\.[^/.]+$/, ''),
        subtitle: meta.course || '',
      });
    }
  } catch (err) {
    console.warn('Gagal mengekstrak thumbnail file, menggunakan banner default:', err);
  }

  return getRandomDefaultBanner(meta.title || file.name);
}

/** Fungsi utama: Ekstrak thumbnail dari tautan (URL) */
export async function generateThumbnailFromUrl(url = '', meta = {}) {
  if (!url || typeof url !== 'string') return getRandomDefaultBanner(meta.title);
  const cleanUrl = url.trim();

  // 1. Cek Google Drive
  const gdriveThumb = extractGoogleDriveThumbnail(cleanUrl);
  if (gdriveThumb) return gdriveThumb;

  // 2. Cek GitHub Repository
  const githubThumb = extractGithubThumbnail(cleanUrl);
  if (githubThumb) return githubThumb;

  // 3. Cek Gambar Langsung
  if (/\.(png|jpe?g|webp)(\?.*)?$/i.test(cleanUrl)) {
    return cleanUrl;
  }

  // Fallback banner default
  return getRandomDefaultBanner(meta.title || cleanUrl);
}

/** Canvas Renderer untuk Halaman 1 Dokumen Akademik */
function drawDocumentCoverCanvas({ title, subtitle, course, author, type, lines = [] }) {
  const canvas = document.createElement('canvas');
  canvas.width = 800;
  canvas.height = 1130;
  const ctx = canvas.getContext('2d');

  // Latar kertas A4 putih bersih dengan bayangan halus
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Garis aksen atas Telkom University (Merah & Biru)
  ctx.fillStyle = '#0f4c81';
  ctx.fillRect(0, 0, canvas.width, 14);
  ctx.fillStyle = '#e53e3e';
  ctx.fillRect(0, 14, canvas.width, 4);

  // Frame garis batas dokumen resmi
  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(40, 48, canvas.width - 80, canvas.height - 96);

  // Header Lembaga
  ctx.fillStyle = '#64748b';
  ctx.font = 'bold 16px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('TELKOM UNIVERSITY • FAKULTAS INFORMATIKA', canvas.width / 2, 90);

  ctx.fillStyle = '#94a3b8';
  ctx.font = '600 13px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(type || 'DOKUMEN RESMI REPOSITORI AKADEMIK', canvas.width / 2, 114);

  // Garis pemisah header
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(80, 134);
  ctx.lineTo(canvas.width - 80, 134);
  ctx.stroke();

  // Judul Utama Dokumen
  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 32px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';

  const titleWords = (title || 'Dokumen Tugas & Referensi Kuliah').split(' ');
  let line = '';
  let y = 320;
  for (const word of titleWords) {
    const testLine = line + word + ' ';
    const metrics = ctx.measureText(testLine);
    if (metrics.width > 640 && line !== '') {
      ctx.fillText(line.trim(), canvas.width / 2, y);
      line = word + ' ';
      y += 44;
    } else {
      line = testLine;
    }
  }
  ctx.fillText(line.trim(), canvas.width / 2, y);

  // Subtitle / Mata Kuliah
  if (subtitle || course) {
    y += 36;
    ctx.fillStyle = '#0f4c81';
    ctx.font = '600 20px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(course || subtitle, canvas.width / 2, y);
  }

  // Teks paragraf sampel / abstrak
  y = Math.max(y + 80, 520);
  ctx.fillStyle = '#475569';
  ctx.font = '400 15px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'left';

  const defaultLines = [
    'Dokumen ini disusun sebagai bagian dari pemenuhan kegiatan akademik dan pembelajaran.',
    'Menyajikan rangkuman komprehensif materi, metodologi perancangan, dan pembahasan latihan.',
    'Seluruh data dan referensi telah diselaraskan dengan silabus resmi Fakultas Informatika Telkom University.',
  ];
  const renderLines = lines.length ? lines : defaultLines;
  for (const l of renderLines.slice(0, 5)) {
    ctx.fillText(l.length > 75 ? l.slice(0, 72) + '...' : l, 80, y);
    y += 26;
  }

  // Footer Dokumen: Penulis & Lembaga
  ctx.strokeStyle = '#e2e8f0';
  ctx.beginPath();
  ctx.moveTo(80, canvas.height - 130);
  ctx.lineTo(canvas.width - 80, canvas.height - 130);
  ctx.stroke();

  ctx.fillStyle = '#1e293b';
  ctx.font = 'bold 15px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(author || 'Disusun oleh Mahasiswa Telkom University', canvas.width / 2, canvas.height - 95);

  ctx.fillStyle = '#94a3b8';
  ctx.font = '500 13px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Bandung, Jawa Barat • Aksara Academic Repository', canvas.width / 2, canvas.height - 72);

  return canvas.toDataURL('image/jpeg', 0.88);
}

/** Canvas Renderer untuk Slide 1 Presentasi */
function drawSlideCoverCanvas({ title, subtitle, course }) {
  const canvas = document.createElement('canvas');
  canvas.width = 960;
  canvas.height = 540;
  const ctx = canvas.getContext('2d');

  // Background gradient modern presentasi Tel-U
  const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
  grad.addColorStop(0, '#075b95');
  grad.addColorStop(1, '#00355f');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Aksen geometris
  ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
  ctx.beginPath();
  ctx.arc(canvas.width, 0, 320, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = 'rgba(235, 94, 40, 0.2)';
  ctx.beginPath();
  ctx.arc(0, canvas.height, 220, 0, Math.PI * 2);
  ctx.fill();

  // Kicker Slide
  ctx.fillStyle = '#e2e8f0';
  ctx.font = 'bold 15px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('PRESENTASI KULIAH • TELKOM UNIVERSITY', 72, 120);

  // Judul Slide
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 40px "Plus Jakarta Sans", sans-serif';

  const words = (title || 'Slide Presentasi Kuliah').split(' ');
  let line = '';
  let y = 190;
  for (const word of words) {
    const testLine = line + word + ' ';
    if (ctx.measureText(testLine).width > 780 && line !== '') {
      ctx.fillText(line.trim(), 72, y);
      line = word + ' ';
      y += 52;
    } else {
      line = testLine;
    }
  }
  ctx.fillText(line.trim(), 72, y);

  // Subtitle / Mata Kuliah
  if (course || subtitle) {
    y += 28;
    ctx.fillStyle = '#f87171';
    ctx.font = '600 22px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(course || subtitle, 72, y);
  }

  // Footer Bar
  ctx.fillStyle = 'rgba(255, 255, 255, 0.15)';
  ctx.fillRect(72, canvas.height - 60, canvas.width - 144, 1);

  ctx.fillStyle = '#94a3b8';
  ctx.font = '500 13px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Fakultas Informatika • Repositori Aksara', 72, canvas.height - 35);

  return canvas.toDataURL('image/jpeg', 0.88);
}

