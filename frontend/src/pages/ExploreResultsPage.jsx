import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import Icon from '../components/Icon/Icon.jsx';
import styles from './ExploreResultsPage.module.css';
import Header from '../components/Header/Header.jsx';
import Hero from '../components/Hero/Hero.jsx';
import FilterSidebar from '../components/FilterSidebar/FilterSidebar.jsx';
import ResultsToolbar from '../components/ResultsToolbar/ResultsToolbar.jsx';
import ResourceCard from '../components/ResourceCard/ResourceCard.jsx';
import ResourceCardSkeleton from '../components/Skeleton/ResourceCardSkeleton.jsx';
import ResourceListItem from '../components/ResourceListItem/ResourceListItem.jsx';
import Pagination from '../components/Pagination/Pagination.jsx';
import Footer from '../components/Footer/Footer.jsx';
import { listResources } from '../services/resources';
import useAsync from '../hooks/useAsync';
import { USE_API } from '../services/api';
import { Loading, ErrorState, Empty } from '../components/Status/Status.jsx';
import { readFilters, writeFilters, countActive, sortResources } from '../utils/filters';
import { CATEGORIES } from '../data/resources';
import { kategoriOptions } from '../services/master';

const URUT_TO_SORT = { populer: 'Paling Banyak Diunduh', terbaru: 'Terbaru', rating: 'Rating Tertinggi' };

export default function ExploreResultsPage() {
  const [params, setParams] = useSearchParams();
  const filters = useMemo(() => readFilters(params), [params]);
  const [sort, setSort] = useState(URUT_TO_SORT[filters.urut] || 'Paling Relevan');
  const [view, setView] = useState('grid');
  const [page, setPage] = useState(1);
  const [filterOpen, setFilterOpen] = useState(false);
  const q = filters.q;
  const key = params.toString();
  // Data diambil ulang setiap filter di URL berubah
  const { data: results, loading, error, reload } = useAsync(() => listResources(filters), [key]);
  const sorted = useMemo(() => sortResources(results || [], sort), [results, sort]);
  // 12 kartu per halaman (sama dengan backend /resource-relevan)
  const PER_PAGE = 12;
  const totalPages = Math.max(1, Math.ceil(sorted.length / PER_PAGE));
  const items = sorted.slice((page - 1) * PER_PAGE, page * PER_PAGE);
  const active = countActive(filters);

  const updateParams = (next) => {
    setParams(writeFilters({ ...filters, ...next }));
    setPage(1);
  };

  const { data: dbCats } = useAsync(() => (USE_API ? kategoriOptions().catch(() => []) : Promise.resolve([])), []);
  const kategoriLabels = filters.kategori
    .map((k) => CATEGORIES[k] || dbCats?.find((c) => c.key === k)?.label || k)
    .filter(Boolean);
  const kategoriLabel = kategoriLabels.join(', ');
  const title = q ? `Hasil untuk “${q}”` : kategoriLabel ? `Kategori: ${kategoriLabel}` : 'Hasil Eksplorasi';

  return (
    <div className={styles.page}>
      <Header />

      <main>
        <Hero
          key={`${q}|${filters.kategori.join(',')}`}
          variant="compact"
          initialQuery={q}
          selectedCategories={filters.kategori}
          onSearch={({ query, categories }) =>
            updateParams({ q: query, kategori: categories ?? filters.kategori })
          }
          onCategoryChange={(categories) => updateParams({ kategori: categories })}
        />

        <section className={styles.layout}>
          <div className={styles.inner}>
            {/* Di layar kecil, filter disembunyikan di balik tombol supaya hasil langsung terlihat */}
            <button
              type="button"
              className={styles.filterToggle}
              aria-expanded={filterOpen}
              onClick={() => setFilterOpen((o) => !o)}
            >
              <Icon icon="lucide:sliders-horizontal" size={16} />
              {filterOpen ? 'Sembunyikan Filter' : `Tampilkan Filter${active ? ` (${active})` : ''}`}
            </button>
            <div className={`${styles.sidebarWrap} ${filterOpen ? styles.sidebarOpen : ''}`}>
              <FilterSidebar
                key={key}
                value={filters}
                onApply={(f) => {
                  updateParams(f);
                  setFilterOpen(false);
                }}
              />
            </div>

            <div className={styles.results}>
              <ResultsToolbar
                title={title}
                count={loading ? null : sorted.length}
                sort={sort}
                onSortChange={setSort}
                view={view}
                onViewChange={setView}
              />

              {loading ? (
                <div className={view === 'grid' ? styles.grid : styles.list}>
                  <ResourceCardSkeleton count={6} view={view} />
                </div>
              ) : error ? (
                <ErrorState error={error} onRetry={reload} />
              ) : items.length === 0 ? (
                <Empty
                  title="Resource tidak ditemukan"
                  description={
                    q
                      ? `Tidak ada hasil untuk “${q}”${active ? ' dengan filter yang dipilih' : ''}. Coba kata kunci lain atau reset filter.`
                      : active
                        ? 'Tidak ada resource yang cocok dengan filter. Coba kurangi filter.'
                        : 'Belum ada resource yang tersedia.'
                  }
                />
              ) : view === 'grid' ? (
                <div className={styles.grid}>
                  {items.map((r, i) => (
                    <div key={r.id} className={styles.cardItem} style={{ animationDelay: `${i * 40}ms` }}>
                      <ResourceCard resource={r} />
                    </div>
                  ))}
                </div>
              ) : (
                <div className={styles.list}>
                  {items.map((r, i) => (
                    <div key={r.id} className={styles.listItem} style={{ animationDelay: `${i * 40}ms` }}>
                      <ResourceListItem resource={r} />
                    </div>
                  ))}
                </div>
              )}

              {!loading && !error && totalPages > 1 && (
                <div className={styles.paginationSpacing}>
                  <Pagination
                    page={page}
                    totalPages={totalPages}
                    onChange={(n) => {
                      setPage(n);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                  />
                </div>
              )}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
