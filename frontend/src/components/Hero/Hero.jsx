import { useState, useEffect } from 'react';
import styles from './Hero.module.css';
import heroBg from '../../assets/hero-bg.png';
import iconSearch from '../../assets/icon-search.svg';
import btnSubmitSearch from '../../assets/btn-submit-search.svg';
import btnSubmitSearchAlt from '../../assets/btn-submit-search-alt.svg';
import { QUICK_CATEGORIES } from '../../data/resources';
import { USE_API } from '../../services/api';
import { countResources } from '../../services/resources';
import useAsync from '../../hooks/useAsync';

const normalizeCats = (cats, single) => {
  if (Array.isArray(cats)) return cats.filter(Boolean);
  if (Array.isArray(single)) return single.filter(Boolean);
  if (typeof single === 'string' && single) return [single];
  if (typeof cats === 'string' && cats) return [cats];
  return [];
};

/**
 * variant:
 *  - "center"  → hero tinggi, judul di tengah (Explore sebelum search)
 *  - "compact" → hero pendek, rata kiri (Explore setelah search)
 *
 * onSearch({ query, category, categories })   dipanggil saat form dikirim
 * onCategoryChange(categories, query)         dipanggil saat chip kategori diklik (array kategori aktif, [] = Semua)
 */
export default function Hero({
  variant = 'center',
  initialQuery = '',
  initialCategory = null,
  selectedCategories = null,
  onSearch,
  onCategoryChange,
  children,
}) {
  const quickCategories = QUICK_CATEGORIES;
  const { data: total } = useAsync(() => countResources().catch(() => null), []);

  const heroLead = !USE_API
    ? 'Akses mandiri ke lebih dari 12.800 berkas terverifikasi'
    : total >= 50
      ? `Akses mandiri ke ${total.toLocaleString('id-ID')} berkas yang sudah diverifikasi admin`
      : 'Akses mandiri ke berkas akademik yang sudah diverifikasi admin';

  const compact = variant === 'compact';
  const [query, setQuery] = useState(initialQuery);
  const [activeCategories, setActiveCategories] = useState(() =>
    normalizeCats(selectedCategories, initialCategory)
  );

  useEffect(() => {
    setQuery(initialQuery);
  }, [initialQuery]);

  useEffect(() => {
    setActiveCategories(normalizeCats(selectedCategories, initialCategory));
  }, [selectedCategories, initialCategory]);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSearch?.({
      query: query.trim(),
      category: activeCategories.length === 1 ? activeCategories[0] : null,
      categories: activeCategories,
    });
  };

  const handleCategory = (key) => {
    let next;
    if (key === null) {
      // "Semua" berdiri sendiri: otomatis uncheck kategori lain
      next = [];
    } else {
      // Checkbox multi-select: toggle kategori spesifik
      if (activeCategories.includes(key)) {
        next = activeCategories.filter((k) => k !== key);
      } else {
        next = [...activeCategories, key];
      }
    }
    setActiveCategories(next);
    onCategoryChange?.(next, query.trim());
  };

  return (
    <section className={`${styles.hero} ${compact ? styles.compact : ''}`}>
      <img src={heroBg} alt="" className={styles.background} loading="eager" decoding="async" />
      <div className={`${styles.blob} ${styles.blobOrange}`} aria-hidden="true" />
      <div className={`${styles.blob} ${styles.blobBlue}`} aria-hidden="true" />

      <div className={styles.container}>
        <div className={styles.heading}>
          <h1 className={styles.title}>
            Eksplorasi Karya, Riset, &amp; Pengalaman
            <br />
            Belajar
          </h1>
          <p className={styles.description}>
            {heroLead}: Tugas Besar, Laporan PKL, Esai Beasiswa, dan Ringkasan Lab Telkom University.
          </p>
        </div>

        <div className={styles.searchGroup}>
          <form className={styles.searchCard} onSubmit={handleSubmit} role="search">
            <div className={styles.searchRow}>
              <label className={styles.searchInput}>
                <img src={iconSearch} alt="" className={styles.searchIcon} />
                <span className="visually-hidden">Cari resource</span>
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Cari judul referensi, nama mata kuliah, atau laporan magang..."
                />
              </label>
              <button type="submit" className={styles.submitButton} aria-label="Cari">
                <img src={compact ? btnSubmitSearchAlt : btnSubmitSearch} alt="" />
              </button>
            </div>

            <div className={styles.categories} role="group" aria-label="Kategori cepat">
              {quickCategories.map(({ key, label }) => {
                const isActive = key === null ? activeCategories.length === 0 : activeCategories.includes(key);
                return (
                  <button
                    key={label}
                    type="button"
                    className={`${styles.categoryChip} ${isActive ? styles.categoryChipActive : ''}`}
                    aria-pressed={isActive}
                    onClick={() => handleCategory(key)}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </form>

          {/* Slot untuk FilterBar, menempel tepat di bawah search bar */}
          {children && <div className={styles.filterWrapper}>{children}</div>}
        </div>
      </div>
    </section>
  );
}
