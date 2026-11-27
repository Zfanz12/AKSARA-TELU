import exploreHeroBg from '../assets/hero-bg.png';
import wawasanHeroBg from '../assets/wawasan/hero-bg.png';

/**
 * Preload aset hero background (biru Eksplorasi dan orange Wawasan)
 * saat aplikasi pertama kali dibuka (initial visit).
 * Gambar akan diunduh di background secara idle dan disimpan ke browser cache,
 * sehingga saat pengguna membuka halaman Eksplorasi atau Wawasan, background
 * langsung muncul seketika (0 ms, instant) tanpa jeda loading / flash.
 */
export function preloadCriticalHeroAssets() {
  if (typeof window === 'undefined') return;

  const preloads = [
    { src: exploreHeroBg, label: 'Hero Eksplorasi (Biru)' },
    { src: wawasanHeroBg, label: 'Hero Wawasan (Orange)' },
  ];

  const runPreload = () => {
    preloads.forEach(({ src }) => {
      // 1. Preload via Image constructor (memori cache browser)
      const img = new Image();
      img.src = src;

      // 2. Preload via <link rel="preload" as="image"> pada document.head (HTTP/disk cache)
      if (!document.querySelector(`link[href="${src}"]`)) {
        const link = document.createElement('link');
        link.rel = 'preload';
        link.as = 'image';
        link.href = src;
        link.fetchPriority = 'low'; // low priority agar tidak berebut bandwidth dengan render awal
        document.head.appendChild(link);
      }
    });
  };

  // Jalankan segera setelah render awal menggunakan requestIdleCallback
  if ('requestIdleCallback' in window) {
    window.requestIdleCallback(runPreload, { timeout: 1500 });
  } else {
    setTimeout(runPreload, 250);
  }
}

