import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import styles from './CollectionPage.module.css';
import Header from '../components/Header/Header.jsx';
import Footer from '../components/Footer/Footer.jsx';
import ResourceCard from '../components/ResourceCard/ResourceCard.jsx';
import ResourceListItem from '../components/ResourceListItem/ResourceListItem.jsx';
import ResourceCardSkeleton from '../components/Skeleton/ResourceCardSkeleton.jsx';
import ArticleCard from '../components/ArticleCard/ArticleCard.jsx';
import ArticleListItem from '../components/ArticleCard/ArticleListItem.jsx';
import ArticleCardSkeleton from '../components/Skeleton/ArticleCardSkeleton.jsx';
import { listMyResources } from '../services/resources';
import { listMyArticles } from '../services/insights';
import useDragScroll from '../hooks/useDragScroll';
import useAsync from '../hooks/useAsync';
import { ErrorState, Empty } from '../components/Status/Status.jsx';
import { sortResources } from '../utils/filters';
import { matchSearch } from '../utils/search';
import iconSearch from '../assets/koleksi/icon-search.svg';
import iconChevron from '../assets/wawasan/icon-chevron.svg';
import iconGrid from '../assets/icon-view-grid.svg';
import iconList from '../assets/icon-view-list.svg';

const SORTS = ['Terbaru', 'Terlama', 'Rating Tertinggi'];

const loadContributions = () =>
  Promise.all([listMyResources(), listMyArticles()]).then(([resources, insights]) => [
    ...resources,
    ...insights.map((a) => ({ ...a, kind: 'wawasan' })),
  ]);

const WAWASAN_CATEGORY_MAP = {
  'TIPS BEASISWA': 'Tips Beasiswa & Exchange',
  'PENGALAMAN MAGANG': 'Pengalaman Magang & KP',
  'PENGALAMAN MAGANG & KP': 'Pengalaman Magang & KP',
  'MAGANG & KP': 'Pengalaman Magang & KP',
  'KARIR & ALUMNI': 'Karir, Portofolio & Alumni',
  'KEHIDUPAN KAMPUS': 'Kehidupan Kampus & Hima',
};

function normalizeWawasanCategory(item) {
  if (item.category && item.category !== 'Wawasan') return item.category;
  if (item.kategori && item.kategori !== 'Wawasan') return item.kategori;
  const labelUpper = (item.label || '').toUpperCase().trim();
  if (WAWASAN_CATEGORY_MAP[labelUpper]) return WAWASAN_CATEGORY_MAP[labelUpper];
  if (item.label) {
    return item.label
      .toLowerCase()
      .split(/\s+/)
      .map((w) => (w === '&' ? '&' : w === 'kp' ? 'KP' : w.charAt(0).toUpperCase() + w.slice(1)))
      .join(' ');
  }
  return 'Wawasan';
}

export default function MyContributionsPage() {
  const [mode, setMode] = useState('eksplorasi'); // 'eksplorasi' | 'wawasan'
  const [view, setView] = useState('grid'); // 'grid' | 'list'
  const [filter, setFilter] = useState('Semua');
  const [sort, setSort] = useState('Terbaru');
  const [query, setQuery] = useState('');
  const pillsRef = useDragScroll();

  const { data, loading, error, reload } = useAsync(loadContributions, []);
  const all = data || [];

  const eksplorasiList = useMemo(() => all.filter((r) => r.kind !== 'wawasan'), [all]);
  const wawasanList = useMemo(() => all.filter((r) => r.kind === 'wawasan'), [all]);

  const filters = useMemo(() => {
    if (mode === 'eksplorasi') {
      const unique = [
        ...new Set(
          eksplorasiList
            .map((r) => r.categoryLabel || r.category)
            .filter(Boolean)
        ),
      ];
      return ['Semua', ...unique];
    } else {
      const unique = [
        ...new Set(
          wawasanList
            .map(normalizeWawasanCategory)
            .filter(Boolean)
        ),
      ];
      return ['Semua', ...unique];
    }
  }, [mode, eksplorasiList, wawasanList]);

  const activePool = mode === 'eksplorasi' ? eksplorasiList : wawasanList;

  const matchCategory = (item) => {
    if (filter === 'Semua') return true;
    if (mode === 'eksplorasi') {
      return (
        item.categoryLabel === filter ||
        item.category === filter ||
        (item.tags && item.tags.includes(filter))
      );
    } else {
      const itemCat = normalizeWawasanCategory(item).toLowerCase();
      const fNorm = filter.toLowerCase();
      return (
        itemCat === fNorm ||
        (item.category && item.category.toLowerCase() === fNorm) ||
        (item.label && item.label.toLowerCase() === fNorm)
      );
    }
  };

  const filteredItems = useMemo(() => {
    return activePool.filter((item) => matchCategory(item) && matchSearch(item, query));
  }, [activePool, filter, query, mode]);

  const items = useMemo(() => {
    return sortResources(filteredItems, sort);
  }, [filteredItems, sort]);

  return (
    <div className={styles.page}>
      <Header />

      <main className={styles.main}>
        {/* Header dengan Title dan Segmented Control Pill */}
        <div className={styles.header}>
          <div className={styles.headerInfo}>
            <h1 className={styles.title}>Kontribusi Saya</h1>
            <p className={styles.subtitle}>
              Kumpulan karya akademik, modul referensi, dan tulisan wawasan yang telah Anda bagikan.
            </p>
          </div>

          {/* Segmented Control Pill Toggle (Design Language Aksara) */}
          <div className={styles.segmentedControl} role="tablist" aria-label="Pilih Mode Kontribusi">
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'eksplorasi'}
              className={`${styles.segmentBtn} ${mode === 'eksplorasi' ? styles.segmentBtnActive : ''}`}
              onClick={() => {
                setMode('eksplorasi');
                setFilter('Semua');
              }}
            >
              <span>Eksplorasi</span>
              <span
                className={`${styles.segmentBadge} ${
                  mode === 'eksplorasi' ? styles.segmentBadgeActive : ''
                }`}
              >
                {eksplorasiList.length}
              </span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'wawasan'}
              className={`${styles.segmentBtn} ${mode === 'wawasan' ? styles.segmentBtnActive : ''}`}
              onClick={() => {
                setMode('wawasan');
                setFilter('Semua');
              }}
            >
              <span>Wawasan</span>
              <span
                className={`${styles.segmentBadge} ${
                  mode === 'wawasan' ? styles.segmentBadgeActive : ''
                }`}
              >
                {wawasanList.length}
              </span>
            </button>
          </div>
        </div>

        {/* Toolbar Pencarian, Filter Kategori, Urutan, dan View Mode */}
        <div className={styles.toolbar}>
          <label className={styles.searchWrap}>
            <img src={iconSearch} alt="" className={styles.searchIcon} />
            <span className="visually-hidden">Cari dalam kontribusi</span>
            <input
              type="search"
              className={styles.search}
              placeholder={
                mode === 'eksplorasi'
                  ? 'Cari dokumen, modul, soal...'
                  : 'Cari artikel, tips wawasan...'
              }
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </label>

          <div className={styles.filters}>
            <div ref={pillsRef} className={styles.pills} role="group" aria-label="Filter kontribusi">
              {filters.map((f) => (
                <button
                  key={f}
                  type="button"
                  aria-pressed={filter === f}
                  className={`${styles.pill} ${filter === f ? styles.pillActive : ''}`}
                  onClick={() => setFilter(f)}
                >
                  {f}
                </button>
              ))}
            </div>

            <div className={styles.toolbarRight}>
              <label className={styles.sort}>
                <span>
                  Urutkan: <strong>{sort}</strong>
                </span>
                <img src={iconChevron} alt="" className={styles.sortIcon} />
                <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Urutkan kontribusi">
                  {SORTS.map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </label>

              {/* View Switch: Grid vs List */}
              <div className={styles.viewToggle} role="group" aria-label="Tampilan">
                <button
                  type="button"
                  aria-label="Tampilan grid kartu"
                  aria-pressed={view === 'grid'}
                  className={`${styles.viewBtn} ${view === 'grid' ? styles.viewBtnActive : ''}`}
                  onClick={() => setView('grid')}
                >
                  <img src={iconGrid} alt="" className={styles.viewIcon} />
                </button>
                <button
                  type="button"
                  aria-label="Tampilan baris daftar"
                  aria-pressed={view === 'list'}
                  className={`${styles.viewBtn} ${view === 'list' ? styles.viewBtnActive : ''}`}
                  onClick={() => setView('list')}
                >
                  <img src={iconList} alt="" className={styles.viewIcon} />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Status Konten: Loading, Error, Kosong, atau Grid/List */}
        {loading ? (
          view === 'grid' ? (
            <div className={styles.grid}>
              {mode === 'eksplorasi' ? (
                <ResourceCardSkeleton count={6} />
              ) : (
                <ArticleCardSkeleton count={6} />
              )}
            </div>
          ) : (
            <div className={styles.list}>
              {mode === 'eksplorasi' ? (
                <ResourceCardSkeleton count={4} />
              ) : (
                <ArticleCardSkeleton count={4} />
              )}
            </div>
          )
        ) : error ? (
          <ErrorState error={error} onRetry={reload} />
        ) : items.length === 0 ? (
          <Empty
            title={
              query || filter !== 'Semua'
                ? 'Tidak ada yang cocok'
                : mode === 'eksplorasi'
                ? 'Belum ada kontribusi resource'
                : 'Belum ada kontribusi wawasan'
            }
            description={
              query || filter !== 'Semua'
                ? 'Coba ubah kata kunci atau pilih kategori lain.'
                : mode === 'eksplorasi'
                ? 'Bagikan tugas besar, modul praktikum, catatan kuliah, atau skripsi untuk membantu mahasiswa lain.'
                : 'Bagikan pengalaman magang, tips lolos beasiswa, atau cerita inspiratif Anda di kampus Telkom.'
            }
            action={
              !query && filter === 'Semua' && (
                <Link
                  to={mode === 'eksplorasi' ? '/unggah' : '/wawasan/tulis'}
                  className={styles.ctaButton}
                >
                  {mode === 'eksplorasi' ? 'Unggah Resource Pertama' : 'Tulis Wawasan Pertama'}
                </Link>
              )
            }
          />
        ) : view === 'grid' ? (
          <div className={styles.grid}>
            {items.map((r) =>
              r.kind === 'wawasan' ? (
                <ArticleCard key={`w-${r.id}`} article={r} />
              ) : (
                <ResourceCard key={`r-${r.id}`} resource={r} />
              )
            )}
          </div>
        ) : (
          <div className={styles.list}>
            {items.map((r) =>
              r.kind === 'wawasan' ? (
                <ArticleListItem key={`w-${r.id}`} article={r} />
              ) : (
                <ResourceListItem key={`r-${r.id}`} resource={r} />
              )
            )}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
