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
import { listBookmarks } from '../services/resources';
import { listArticleBookmarks } from '../services/insights';
import useDragScroll from '../hooks/useDragScroll';
import useAsync from '../hooks/useAsync';
import { ErrorState, Empty } from '../components/Status/Status.jsx';
import { USE_API } from '../services/api';
import { sortResources } from '../utils/filters';
import { matchSearch } from '../utils/search';
import iconSearch from '../assets/koleksi/icon-search.svg';
import iconChevron from '../assets/wawasan/icon-chevron.svg';
import iconGrid from '../assets/icon-view-grid.svg';
import iconList from '../assets/icon-view-list.svg';

const DEMO_EKSPLORASI_FILTERS = ['Semua', 'Tugas Akhir', 'Praktikum', 'Magang & KP'];
const DEMO_FILTER_KEYS = {
  'Tugas Akhir': ['skripsi', 'riset'],
  Praktikum: ['project', 'tugas'],
  'Magang & KP': ['magang'],
};
const SORTS = ['Terbaru', 'Terlama', 'Rating Tertinggi'];

/** Resource + wawasan yang disimpan (GET /bookmark mengirim keduanya) */
const loadCollection = () =>
  Promise.all([listBookmarks(), listArticleBookmarks()]).then(([resources, insights]) => [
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

export default function CollectionPage() {
  const [mode, setMode] = useState('eksplorasi'); // 'eksplorasi' | 'wawasan'
  const [view, setView] = useState('grid'); // 'grid' | 'list'
  const [filter, setFilter] = useState('Semua');
  const [sort, setSort] = useState('Terbaru');
  const [query, setQuery] = useState('');
  const pillsRef = useDragScroll();

  const { data, loading, error, reload, setData } = useAsync(loadCollection, []);
  const all = data || [];

  // Pisahkan koleksi antara Eksplorasi dan Wawasan
  const eksplorasiList = useMemo(() => all.filter((r) => r.kind !== 'wawasan'), [all]);
  const wawasanList = useMemo(() => all.filter((r) => r.kind === 'wawasan'), [all]);

  // Kategori filter dinamis sesuai mode aktif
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
      // Wawasan filters: hanya muncul kategori yang benar-benar ada di wawasan tersimpan (tanpa capslock & tanpa duplikat)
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

  // Filter & search matcher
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

  // Hapus kartu dari koleksi saat bookmark-nya dilepas
  const handleChange = (item) => (on) => {
    if (!on) {
      setData((prev) =>
        (prev || []).filter((r) => !(r.id === item.id && (r.kind === 'wawasan') === (item.kind === 'wawasan')))
      );
    }
  };

  return (
    <div className={styles.page}>
      <Header bookmarkActive />

      <main className={styles.main}>
        {/* Header dengan Title dan Segmented Control Pill di atas Filter & Search */}
        <div className={styles.header}>
          <div className={styles.headerInfo}>
            <h1 className={styles.title}>Koleksi Saya</h1>
            <p className={styles.subtitle}>Simpanan referensi dan wawasan akademik Anda.</p>
          </div>

          {/* Segmented Control Pill Toggle (Design Language Aksara) */}
          <div className={styles.segmentedControl} role="tablist" aria-label="Pilih Mode Koleksi">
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
            <span className="visually-hidden">Cari dalam koleksi</span>
            <input
              type="search"
              className={styles.search}
              placeholder={mode === 'eksplorasi' ? 'Cari dokumen, modul, soal...' : 'Cari artikel, tips wawasan...'}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </label>

          <div className={styles.filters}>
            <div ref={pillsRef} className={styles.pills} role="group" aria-label="Filter koleksi">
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
                <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Urutkan koleksi">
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
                ? 'Belum ada resource tersimpan'
                : 'Belum ada wawasan tersimpan'
            }
            description={
              query || filter !== 'Semua'
                ? 'Coba ubah kata kunci atau pilih kategori lain.'
                : mode === 'eksplorasi'
                ? 'Simpan modul, soal UTS/UAS, atau panduan tugas akhir agar tersimpan rapi di sini.'
                : 'Simpan tips karir, beasiswa, atau cerita inspiratif mahasiswa agar mudah dibaca kapan saja.'
            }
            action={
              !query && filter === 'Semua' && (
                <Link
                  to={mode === 'eksplorasi' ? '/eksplorasi' : '/wawasan'}
                  className={styles.ctaButton}
                >
                  {mode === 'eksplorasi' ? 'Mulai Eksplorasi' : 'Jelajahi Wawasan'}
                </Link>
              )
            }
          />
        ) : view === 'grid' ? (
          <div className={styles.grid}>
            {items.map((r) =>
              r.kind === 'wawasan' ? (
                <ArticleCard key={`w-${r.id}`} article={r} onBookmarkChange={handleChange(r)} />
              ) : (
                <ResourceCard key={`r-${r.id}`} resource={r} onBookmarkChange={handleChange(r)} />
              )
            )}
          </div>
        ) : (
          <div className={styles.list}>
            {items.map((r) =>
              r.kind === 'wawasan' ? (
                <ArticleListItem key={`w-${r.id}`} article={r} onBookmarkChange={handleChange(r)} />
              ) : (
                <ResourceListItem key={`r-${r.id}`} resource={r} onBookmarkChange={handleChange(r)} />
              )
            )}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
