import { useState, useMemo, useEffect } from 'react';
import useDragScroll from '../hooks/useDragScroll';
import { Link, useSearchParams } from 'react-router-dom';
import styles from './InsightsPage.module.css';
import Header from '../components/Header/Header.jsx';
import Footer from '../components/Footer/Footer.jsx';
import ArticleCard from '../components/ArticleCard/ArticleCard.jsx';
import ArticleListItem from '../components/ArticleCard/ArticleListItem.jsx';
import ArticleCardSkeleton from '../components/Skeleton/ArticleCardSkeleton.jsx';
import Pagination from '../components/Pagination/Pagination.jsx';
import { articles } from '../data/articles';
import { listArticles, categoryKey } from '../services/insights';
import { matchSearch } from '../utils/search';
import { USE_API } from '../services/api';
import useAsync from '../hooks/useAsync';
import { Loading, ErrorState } from '../components/Status/Status.jsx';
import heroBg from '../assets/wawasan/hero-bg.png';
import tultImg from '../assets/wawasan/telu-tult.jpg';
import openLibImg from '../assets/wawasan/telu-openlib.jpg';
import danauImg from '../assets/wawasan/telu-danau.jpg';
import iconEditor from '../assets/wawasan/icon-editor.svg';
import iconSorotan from '../assets/wawasan/icon-sorotan.svg';
import iconUser from '../assets/wawasan/icon-user.svg';
import iconArrow from '../assets/wawasan/icon-arrow-right.svg';
import iconMagang from '../assets/wawasan/icon-cat-magang.svg';
import iconBeasiswa from '../assets/wawasan/icon-cat-beasiswa.svg';
import iconKampus from '../assets/wawasan/icon-cat-kampus.svg';
import iconKarir from '../assets/wawasan/icon-cat-karir.svg';
import iconRiset from '../assets/wawasan/icon-cat-riset.svg';
import iconSearch from '../assets/wawasan/icon-search.svg';
import iconChevron from '../assets/wawasan/icon-chevron.svg';
import iconGrid from '../assets/icon-view-grid.svg';
import iconList from '../assets/icon-view-list.svg';

const CATEGORIES = [
  { label: 'Semua Tulisan' },
  { label: 'Pengalaman Magang & KP', icon: iconMagang, w: 15, h: 14.25 },
  { label: 'Tips Beasiswa & Exchange', icon: iconBeasiswa, w: 15.51, h: 13.613 },
  { label: 'Kehidupan Kampus & Hima', icon: iconKampus, w: 16.5, h: 13.5 },
  { label: 'Karir, Portofolio & Alumni', icon: iconKarir, w: 15.035, h: 15.053 },
  { label: 'Tips Riset & Publikasi Ilmiah', icon: iconRiset, w: 10.5, h: 14.25 },
];
const SORTS = ['Terpopuler', 'Terbaru', 'Paling Banyak Disimpan'];

// 3 sorotan utama di header hero (carousel) - Khusus kurasi pengalaman civitas akademika Telkom University
const TELU_FEATURED = [
  {
    to: '/wawasan/msib-telkomsel',
    image: tultImg,
    tag: 'Magang Telkom Group',
    title: 'Kupas Tuntas Lolos MSIB & Internship Telkom Group: Dari Lab TULT Menembus Telkomsel Smart Office',
    excerpt:
      'Sharing pengalaman mahasiswa FIF Tel-U menembus Software Engineer Intern di unit Digital Telkom Group. Mulai dari persiapan portofolio tugas besar kampus, live coding, hingga tips wawancara core values AKHLAK.',
    author: 'Zulfan Falah',
    info: "FIF '21 • S1 Informatika Tel-U",
    readTime: '6 Menit Baca',
  },
  {
    to: '/wawasan/riset-open-library',
    image: openLibImg,
    tag: 'Tugas Akhir & Riset',
    title: 'Trik Selesai Tugas Akhir Tepat Waktu & Tembus Publikasi IEEE dari Open Library Tel-U',
    excerpt:
      'Panduan memanfaatkan repositori Tel-U Open Library, akses jurnal Scopus gratis kampus, dan bimbingan intensif bersama dosen pembimbing hingga sukses yudisium dengan predikat Cumlaude.',
    author: 'Nabila Chairunnisa',
    info: "FRI '20 • S1 Sistem Informasi Tel-U",
    readTime: '8 Menit Baca',
  },
  {
    to: '/wawasan/iisma-danau-galau',
    image: danauImg,
    tag: 'IISMA & Beasiswa',
    title: 'Dari Danau Galau ke Benua Eropa: Strategi Lolos IISMA & Exchange Lewat IRO Tel-U',
    excerpt:
      'Langkah terstruktur menembus seleksi ketat International Office (IRO) Telkom University, tips tes bahasa di Tel-U Language Center, dan cara menyusun esai kontribusi yang memikat kampus mitra internasional.',
    author: 'Farhan Maulana',
    info: "FKB '21 • S1 Ilmu Komunikasi Tel-U",
    readTime: '7 Menit Baca',
  },
];

export default function InsightsPage() {
  const [searchParams] = useSearchParams();
  const [category, setCategory] = useState('Semua Tulisan');
  const [query, setQuery] = useState(() => searchParams.get('q') || '');
  const [sort, setSort] = useState('Terpopuler');
  const [view, setView] = useState('grid');
  const [page, setPage] = useState(1);
  const [slide, setSlide] = useState(0);
  const [carouselReady, setCarouselReady] = useState(false);
  const trackRef = useDragScroll({ paged: true, ready: carouselReady });
  const pillsRef = useDragScroll();

  useEffect(() => {
    const q = searchParams.get('q');
    if (q != null) {
      setQuery(q);
      setPage(1);
    }
  }, [searchParams]);

  const goTo = (i) => {
    const el = trackRef.current;
    if (el) el.scrollTo({ left: el.children[i].offsetLeft - el.children[0].offsetLeft, behavior: 'smooth' });
  };

  // Mode API: daftar dari GET /experience (yang sudah disetujui); mode demo: data contoh
  const { data: list, loading, error, reload } = useAsync(listArticles, []);
  const all = list || [];
  // 3 sorotan utama hero menampilkan kurasi pengalaman Tel-U dengan foto asli kampus
  const featured = TELU_FEATURED;
  if (featured.length > 0 && !carouselReady) setCarouselReady(true);
  const visible = useMemo(() => {
    return all.filter((a) => {
      if (USE_API && category !== 'Semua Tulisan' && categoryKey(a.category || a.label || '') !== categoryKey(category)) {
        return false;
      }
      return matchSearch(a, query);
    });
  }, [all, category, query]);

  // Urutkan artikel sesuai pilihan sort
  const sorted = useMemo(() => {
    const res = [...visible];
    if (sort === 'Terbaru') {
      return res.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
    }
    if (sort === 'Terpopuler') {
      return res.sort((a, b) => (parseFloat(b.rating) || 0) - (parseFloat(a.rating) || 0));
    }
    if (sort === 'Paling Banyak Disimpan') {
      return res.sort((a, b) => (parseInt(b.reads, 10) || 0) - (parseInt(a.reads, 10) || 0));
    }
    return res;
  }, [visible, sort]);

  // Pagination riil: 12 artikel per halaman (4 baris x 3 kolom)
  const PER_PAGE = 12;
  const totalPages = Math.max(1, Math.ceil(sorted.length / PER_PAGE));
  const paged = useMemo(
    () => sorted.slice((page - 1) * PER_PAGE, page * PER_PAGE),
    [sorted, page]
  );

  const handlePageChange = (p) => {
    setPage(p);
    const el = document.getElementById('insights-grid');
    if (el) {
      const headerHeight = document.querySelector('header')?.offsetHeight || 80;
      const top = el.getBoundingClientRect().top + window.scrollY - headerHeight - 16;
      window.scrollTo({ top, behavior: 'smooth' });
    }
  };

  return (
    <div className={styles.page}>
      <Header />

      <main>
        {/* Hero + artikel unggulan */}
        <section className={styles.hero}>
          <img src={heroBg} alt="" className={styles.heroBg} loading="eager" decoding="async" />
          <div className={`${styles.blob} ${styles.blobOrange}`} aria-hidden="true" />
          <div className={`${styles.blob} ${styles.blobCream}`} aria-hidden="true" />

          <div className={styles.heroInner}>
            <div className={styles.heading}>
              <h1 className={styles.title}>Wawasan &amp; Pengalaman</h1>
              <p className={styles.description}>
                Ruang berbagi cerita magang industri, rahasia lolos beasiswa internasional, tips riset, hingga dinamika
                kehidupan kampus dari civitas akademika Telkom University.
              </p>
            </div>

            {/* Sorotan utama: carousel 3 artikel, bisa digeser kiri-kanan */}
            {featured.length > 0 && (
              <div className={styles.carousel}>
                <div
                  ref={trackRef}
                  className={styles.track}
                  onScroll={(e) => {
                    const el = e.currentTarget;
                    if (el.children.length < 2) return;
                    const page = el.children[1].offsetLeft - el.children[0].offsetLeft;
                    setSlide(Math.round(el.scrollLeft / page));
                  }}
                  aria-roledescription="carousel"
                  aria-label="Sorotan utama"
                >
                  {featured.map((f, i) => (
                    <article
                      key={f.to}
                      className={styles.featured}
                      aria-roledescription="slide"
                      aria-label={`${i + 1} dari ${featured.length}`}
                    >
                      <div className={styles.featuredMedia}>
                        <img src={f.image} alt="" className={styles.featuredImg} draggable="false" />
                        <span className={styles.editorBadge}>
                          <img src={iconEditor} alt="" />
                          Pilihan Editor
                        </span>
                      </div>

                      <div className={styles.featuredBody}>
                        <div className={styles.featuredTop}>
                          <div className={styles.featuredMeta}>
                            <span className={styles.sorotan}>
                              <img src={iconSorotan} alt="" />
                              SOROTAN UTAMA
                            </span>
                            <span className={styles.dot} />
                            <Link to={`/wawasan?q=${encodeURIComponent(f.tag)}`} className={styles.batchLink} draggable="false">
                              <span className={styles.batch}>{f.tag}</span>
                            </Link>
                          </div>
                          <h2 className={styles.featuredTitle}>
                            <Link to={f.to} draggable="false">
                              {f.title}
                            </Link>
                          </h2>
                          <p className={styles.featuredExcerpt}>{f.excerpt}</p>
                        </div>

                        <div className={styles.featuredFooter}>
                          <div className={styles.featuredAuthor}>
                            <span className={styles.featuredAvatar}>
                              <img src={iconUser} alt="" />
                            </span>
                            <div>
                              <p className={styles.featuredName}>{f.author}</p>
                              <p className={styles.featuredInfo}>
                                {f.info}
                                <br />
                                {f.readTime}
                              </p>
                            </div>
                          </div>
                          <Link to={f.to} className={styles.readMore} draggable="false">
                            Baca Selengkapnya
                            <img src={iconArrow} alt="" />
                          </Link>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
                <div className={styles.dots} role="tablist" aria-label="Pilih sorotan">
                  {featured.map((f, i) => (
                    <button
                      key={f.to}
                      type="button"
                      role="tab"
                      aria-selected={slide === i}
                      aria-label={`Sorotan ${i + 1}`}
                      className={`${styles.dotBtn} ${slide === i ? styles.dotBtnOn : ''}`}
                      onClick={() => goTo(i)}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Daftar tulisan */}
        <section className={styles.content}>
          <div className={styles.toolbar}>
            <div ref={pillsRef} className={styles.pills} role="group" aria-label="Kategori tulisan">
              {CATEGORIES.map((c) => (
                <button
                  key={c.label}
                  type="button"
                  aria-pressed={category === c.label}
                  className={`${styles.pill} ${category === c.label ? styles.pillActive : ''}`}
                  onClick={() => {
                    setCategory(c.label);
                    setPage(1);
                  }}
                >
                  {c.icon && <img src={c.icon} alt="" style={{ width: c.w, height: c.h }} />}
                  {c.label}
                </button>
              ))}
            </div>

            <div className={styles.controls}>
              <label className={styles.searchWrap}>
                <img src={iconSearch} alt="" className={styles.searchIcon} />
                <span className="visually-hidden">Cari tulisan</span>
                <input
                  type="search"
                  className={styles.search}
                  placeholder="Cari topik atau penulis..."
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setPage(1);
                  }}
                />
              </label>
              <label className={styles.sort}>
                <span className="visually-hidden">Urutkan</span>
                <select
                  value={sort}
                  onChange={(e) => {
                    setSort(e.target.value);
                    setPage(1);
                  }}
                >
                  {SORTS.map((s) => (
                    <option key={s} value={s}>
                      Urutkan: {s}
                    </option>
                  ))}
                </select>
                <img src={iconChevron} alt="" className={styles.sortIcon} />
              </label>
            </div>
          </div>

          <div className={styles.gridWrap} id="insights-grid">
            <div className={styles.gridHeader}>
              <h3>Tulisan {category !== 'Semua Tulisan' ? category : 'Terbaru'}</h3>
              <div className={styles.viewToggle} role="group" aria-label="Tampilan">
                <button
                  type="button"
                  className={`${styles.viewButton} ${view === 'grid' ? styles.viewButtonActive : ''}`}
                  aria-pressed={view === 'grid'}
                  aria-label="Tampilan grid"
                  onClick={() => setView('grid')}
                >
                  <img src={iconGrid} alt="" className={styles.iconGrid} />
                </button>
                <button
                  type="button"
                  className={`${styles.viewButton} ${view === 'list' ? styles.viewButtonActive : ''}`}
                  aria-pressed={view === 'list'}
                  aria-label="Tampilan list"
                  onClick={() => setView('list')}
                >
                  <img src={iconList} alt="" className={styles.iconList} />
                </button>
              </div>
            </div>
            {loading ? (
              <div className={view === 'grid' ? styles.grid : styles.list}>
                <ArticleCardSkeleton count={12} view={view} />
              </div>
            ) : error ? (
              <ErrorState error={error} onRetry={reload} />
            ) : (
              <>
                <div className={view === 'grid' ? styles.grid : styles.list} key={`${view}-${category}-${sort}-${page}`}>
                  {paged.map((a, i) => (
                    <div key={a.id} className={styles.cardItem} style={{ animationDelay: `${i * 40}ms` }}>
                      {view === 'grid' ? <ArticleCard article={a} /> : <ArticleListItem article={a} />}
                    </div>
                  ))}
                </div>
                {paged.length === 0 && (
                  <p className={styles.empty}>
                    {all.length ? 'Tidak ada tulisan yang cocok.' : 'Belum ada tulisan yang dipublikasikan.'}
                  </p>
                )}
              </>
            )}
          </div>

          {totalPages > 1 && (
            <Pagination page={page} totalPages={totalPages} onChange={handlePageChange} />
          )}
        </section>
      </main>

      <Footer />
    </div>
  );
}
