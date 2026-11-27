import { useState, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { writeFilters, sortResources, applyFilters } from '../utils/filters';
import { getRecent } from '../utils/recent';
import { listRelevant, refreshRecent } from '../services/resources';
import { USE_API } from '../services/api';
import useAsync from '../hooks/useAsync';
import { Loading, ErrorState, Empty } from '../components/Status/Status.jsx';
import { useAuth } from '../context/useAuth';
import styles from './ExplorePage.module.css';
import Header from '../components/Header/Header.jsx';
import Hero from '../components/Hero/Hero.jsx';
import FilterBar from '../components/FilterBar/FilterBar.jsx';
import ResultsToolbar from '../components/ResultsToolbar/ResultsToolbar.jsx';
import ResourceCard from '../components/ResourceCard/ResourceCard.jsx';
import ResourceCardSkeleton from '../components/Skeleton/ResourceCardSkeleton.jsx';
import ResourceListItem from '../components/ResourceListItem/ResourceListItem.jsx';
import Pagination from '../components/Pagination/Pagination.jsx';
import SectionHeader from '../components/SectionHeader/SectionHeader.jsx';
import Footer from '../components/Footer/Footer.jsx';
import iconHistory from '../assets/icon-history.svg';
import iconUniversity from '../assets/icon-university.svg';
import iconStar from '../assets/icon-star-section.svg';
import iconTrending from '../assets/icon-trending-up.svg';
import { facultyResearch, favoriteCourses, trending } from '../data/resources';

function CardRow({ items }) {
  return (
    <div className={styles.cardGrid}>
      {items.map((r, i) => (
        <div key={r.id} className={styles.cardItem} style={{ animationDelay: `${i * 50}ms` }}>
          <ResourceCard resource={r} />
        </div>
      ))}
    </div>
  );
}

export default function ExplorePage() {
  const user = useAuth();
  const savedRecent = user ? getRecent(user) : [];
  // Mode API: riwayat baru ditampilkan setelah dicocokkan dengan data backend terbaru,
  // supaya resource yang sudah dihapus/disembunyikan tidak sempat muncul lalu hilang.
  const { data: freshRecent } = useAsync(() => refreshRecent(savedRecent), [user?.email]);
  const recent = USE_API ? freshRecent || [] : savedRecent;
  // GET /resource-relevan (publik) — halaman pertama, 12 resource terbaru yang sudah disetujui
  const {
    data: relevantData,
    loading: relevantLoading,
    error: relevantError,
    reload: reloadRelevant,
  } = useAsync(listRelevant, []);
  const [filters, setFilters] = useState({});
  const [sort, setSort] = useState('Paling Relevan');
  const [view, setView] = useState('grid');

  const activeFilters = useMemo(() => {
    const tahun = filters.tahun
      ? /ke bawah/.test(filters.tahun)
        ? [2010, parseInt(filters.tahun, 10)]
        : [+filters.tahun, +filters.tahun]
      : [2010, 2026];
    const rating = filters.rating
      ? [parseFloat(filters.rating.replace(/[^\d.]/g, '')), 5]
      : [1, 5];
    return {
      q: '',
      kategori: filters.kategori ? [filters.kategori] : [],
      fakultas: filters.fakultas || '',
      prodi: filters.prodi || '',
      semester: filters.semester ? [parseInt(filters.semester.replace(/\D/g, ''), 10)].filter(Boolean) : [],
      matkul: filters.matkul ? [filters.matkul] : [],
      format: filters.format ? [filters.format.toUpperCase()] : [],
      tahun,
      rating,
    };
  }, [filters]);

  const filteredRelevant = useMemo(() => {
    return applyFilters(relevantData || [], activeFilters);
  }, [relevantData, activeFilters]);

  const allRelevant = useMemo(() => {
    return sortResources(filteredRelevant, sort);
  }, [filteredRelevant, sort]);

  // --- Pagination: 12 items per halaman ---
  const PER_PAGE = 12;
  const [page, setPage] = useState(1);
  const totalPages = Math.max(1, Math.ceil(allRelevant.length / PER_PAGE));
  const relevant = useMemo(
    () => allRelevant.slice((page - 1) * PER_PAGE, page * PER_PAGE),
    [allRelevant, page]
  );

  const handleSortChange = (newSort) => {
    setSort(newSort);
    setPage(1);
  };

  const handleFilterChange = (key, option) => {
    setFilters((f) => ({ ...f, [key]: option }));
    setPage(1);
  };

  const handleFilterReset = () => {
    setFilters({});
    setPage(1);
  };

  // Scroll ke bagian hasil saat ganti halaman
  const handlePageChange = useCallback((p) => {
    setPage(p);
    // Scroll ke area "Resource Relevan" agar user tidak bingung
    const el = document.getElementById('relevant-results');
    if (el) {
      const headerHeight = document.querySelector('header')?.offsetHeight || 80;
      const top = el.getBoundingClientRect().top + window.scrollY - headerHeight - 16;
      window.scrollTo({ top, behavior: 'smooth' });
    }
  }, []);

  // Mode API: bagian di bawah diisi dari resource asli (bukan data contoh); bagian kosong disembunyikan
  const live = relevantData || [];
  const byRating = (list) => [...list].sort((a, b) => (parseFloat(b.rating) || 0) - (parseFloat(a.rating) || 0));
  const research = USE_API
    ? live.filter((r) => ['riset', 'skripsi'].includes(r.thumb || r.category)).slice(0, 4)
    : facultyResearch;
  const courses = USE_API ? byRating(live.filter((r) => r.matkul)).slice(0, 4) : favoriteCourses;
  const trendingItems = USE_API ? byRating(live).slice(0, 4) : trending;
  const navigate = useNavigate();

  // Alur Figma: Eksplorasi (sebelum pencarian) → Eksplorasi — Hasil Pencarian.
  // Filter dari FilterBar dibawa lewat URL dan dibaca ulang oleh halaman hasil (utils/filters.js).
  const goToResults = ({ q, kategori } = {}) => {
    const f = filters;
    const tahun = f.tahun
      ? /ke bawah/.test(f.tahun)
        ? [2010, parseInt(f.tahun, 10)]
        : [+f.tahun, +f.tahun]
      : undefined;
    const rating = f.rating ? [parseFloat(f.rating.replace(/[^\d.]/g, '')), 5] : undefined;
    const search = new URLSearchParams(
      writeFilters({
        q,
        kategori: kategori ? [kategori] : [],
        fakultas: f.fakultas,
        prodi: f.prodi,
        semester: f.semester ? [parseInt(f.semester.replace(/\D/g, ''), 10)] : [],
        matkul: f.matkul ? [f.matkul] : [],
        format: f.format ? [f.format] : [],
        tahun,
        rating,
      })
    ).toString();
    navigate(search ? `/eksplorasi/hasil?${search}` : '/eksplorasi/hasil');
  };

  return (
    <div className={styles.page}>
      <Header />

      <main>
        <Hero
          onSearch={({ query, category, categories }) => {
            const chosen = categories?.length ? categories : category ? [category] : [];
            goToResults({ q: query, kategori: chosen });
          }}
          onCategoryChange={(categories, query) => {
            // "Semua" tetap di halaman ini; kategori lain langsung menampilkan hasil eksplorasi
            const list = Array.isArray(categories) ? categories : categories ? [categories] : [];
            if (list.length > 0) goToResults({ q: query, kategori: list });
          }}
        >
          <FilterBar
            sticky
            value={filters}
            onChange={handleFilterChange}
            onReset={handleFilterReset}
          />
        </Hero>

        {/* Resource Relevan untuk Kamu */}
        <section className={styles.results} id="relevant-results">
          <div className={styles.resultsInner}>
            <ResultsToolbar
              title="Resource Relevan untuk Kamu"
              count={allRelevant.length}
              sort={sort}
              onSortChange={handleSortChange}
              view={view}
              onViewChange={setView}
            />

            {relevantLoading ? (
              <div className={view === 'grid' ? styles.cardGridResults : styles.list}>
                <ResourceCardSkeleton count={8} view={view} />
              </div>
            ) : relevantError ? (
              <ErrorState error={relevantError} onRetry={reloadRelevant} />
            ) : relevant.length === 0 ? (
              <Empty
                title={Object.values(filters).some(Boolean) ? 'Tidak ada resource yang cocok' : 'Belum ada resource'}
                description={
                  Object.values(filters).some(Boolean)
                    ? 'Coba ubah atau reset filter untuk menemukan resource yang kamu butuhkan.'
                    : 'Resource yang sudah disetujui admin akan muncul di sini.'
                }
              />
            ) : view === 'grid' ? (
              <div className={styles.cardGridResults}>
                {relevant.map((r, i) => (
                  <div key={r.id} className={styles.cardItem} style={{ animationDelay: `${i * 40}ms` }}>
                    <ResourceCard resource={r} />
                  </div>
                ))}
              </div>
            ) : (
              <div className={styles.list}>
                {relevant.map((r, i) => (
                  <div key={r.id} className={styles.listItem} style={{ animationDelay: `${i * 40}ms` }}>
                    <ResourceListItem resource={r} />
                  </div>
                ))}
              </div>
            )}

            {/* Pagination — berfungsi penuh di mode demo (client-side) dan mode API */}
            {allRelevant.length > PER_PAGE && (
              <div className={styles.paginationSpacing}>
                <Pagination page={page} totalPages={totalPages} onChange={handlePageChange} />
              </div>
            )}
          </div>
        </section>

        {/* Terakhir Dilihat — hanya untuk yang sudah login & pernah membuka resource */}
        {recent.length > 0 && (
          <section className={`${styles.section} ${styles.sectionAnimate1}`}>
            <div className={styles.sectionInner}>
              <SectionHeader icon={iconHistory} title="Terakhir Dilihat" />
              <div className={styles.list}>
                {recent.map((r, i) => (
                  <div key={r.id} className={styles.listItem} style={{ animationDelay: `${i * 40}ms` }}>
                    <ResourceListItem resource={r} />
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Karya Riset Fakultas Informatika */}
        {research.length > 0 && (
          <section
            className={`${styles.section} ${recent.length > 0 ? styles.sectionAnimate2 : styles.sectionAnimate1}`}
          >
            <div className={styles.sectionInner}>
              <SectionHeader
                icon={iconUniversity}
                title="Karya Riset Fakultas Informatika"
                to="/eksplorasi/hasil?kategori=riset"
              />
              <CardRow items={research} />
            </div>
          </section>
        )}

        {/* Mata Kuliah Favorit */}
        {courses.length > 0 && (
          <section
            className={`${styles.section} ${recent.length > 0 ? styles.sectionAnimate3 : styles.sectionAnimate2}`}
          >
            <div className={styles.sectionInner}>
              <SectionHeader icon={iconStar} title="Mata Kuliah Favorit" />
              <CardRow items={courses} />
            </div>
          </section>
        )}

        {/* Sedang Trending */}
        {trendingItems.length > 0 && (
          <section
            className={`${styles.section} ${recent.length > 0 ? styles.sectionAnimate4 : styles.sectionAnimate3}`}
          >
            <div className={styles.sectionInner}>
              <SectionHeader
                icon={iconTrending}
                title="Sedang Trending di AKSARA"
                to="/eksplorasi/hasil?urut=populer"
              />
              <CardRow items={trendingItems} />
            </div>
          </section>
        )}
      </main>

      <div className={styles.footerSpacer} />
      <div className={styles.footerWrapper}>
        <Footer />
      </div>
    </div>
  );
}
