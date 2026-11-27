/**
 * Mengompresi gambar ke format WebP di sisi klien menggunakan HTML5 Canvas.
 * Menghasilkan data URI webp yang sangat ringan dan efisien.
 *
 * @param {File} file
 * @param {number} maxWidth
 * @param {number} maxHeight
 * @param {number} quality
 * @returns {Promise<{ dataUrl: string, originalBytes: number, compressedBytes: number, originalSize: string, compressedSize: string, width: number, height: number }>}
 */
export async function compressImageToWebp(file, maxWidth = 1200, maxHeight = 1200, quality = 0.75) {
  return new Promise((resolve, reject) => {
    if (!file || !file.type.startsWith('image/')) {
      return reject(new Error('File yang dipilih bukan berkas gambar.'));
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Gagal membaca berkas gambar.'));
    reader.onload = (e) => {
      const img = new Image();
      img.onerror = () => reject(new Error('Gagal memuat gambar untuk dikompresi.'));
      img.onload = () => {
        let { width, height } = img;

        // Resize proporsional jika melebihi ukuran batas maksimum
        if (width > maxWidth || height > maxHeight) {
          const ratio = Math.min(maxWidth / width, maxHeight / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');

        // Pastikan rendering halus
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(img, 0, 0, width, height);

        // Kompresi ke WebP
        let webpDataUrl = canvas.toDataURL('image/webp', quality);
        if (!webpDataUrl.startsWith('data:image/webp')) {
          // Fallback ke JPEG jika browser tidak mendukung WebP export canvas
          webpDataUrl = canvas.toDataURL('image/jpeg', quality);
        }

        const headLen = webpDataUrl.indexOf(',') + 1;
        const compressedBytes = Math.round((webpDataUrl.length - headLen) * 3 / 4);

        const formatBytes = (bytes) => {
          if (bytes < 1024) return `${bytes} B`;
          if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
          return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
        };

        resolve({
          dataUrl: webpDataUrl,
          originalBytes: file.size,
          compressedBytes,
          originalSize: formatBytes(file.size),
          compressedSize: formatBytes(compressedBytes),
          width,
          height,
        });
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  });
}

