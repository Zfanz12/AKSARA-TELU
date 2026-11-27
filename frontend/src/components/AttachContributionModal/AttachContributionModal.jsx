import { useState, useMemo, useEffect } from 'react';
import Icon from '../Icon/Icon.jsx';
import styles from './AttachContributionModal.module.css';
import { listMyResources } from '../../services/resources';
import { listMyArticles } from '../../services/insights';
import useAsync from '../../hooks/useAsync';
import { matchSearch } from '../../utils/search';
import iconSearch from '../../assets/koleksi/icon-search.svg';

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

export default function AttachContributionModal({ isOpen, onClose, onSelect, initialSelected = null }) {
  const [mode, setMode] = useState('eksplorasi'); // 'eksplorasi' | 'wawasan'
  const [filter, setFilter] = useState('Semua');
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState(initialSelected);

  const { data, loading, error } = useAsync(loadContributions, []);
  const all = data || [];

  const eksplorasiList = useMemo(() => all.filter((r) => r.kind !== 'wawasan'), [all]);
  const wawasanList = useMemo(() => all.filter((r) => r.kind === 'wawasan'), [all]);

  useEffect(() => {
    if (initialSelected) {
      setSelected(initialSelected);
      if (initialSelected.kind === 'wawasan') {
        setMode('wawasan');
      } else {
        setMode('eksplorasi');
      }
    }
  }, [initialSelected, isOpen]);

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

  if (!isOpen) return null;

  const handleConfirm = () => {
    if (!selected) return;
    onSelect?.(selected);
    onClose?.();
  };

  return (
    <div className={styles.overlay} onClick={onClose} role="dialog" aria-modal="true" aria-labelledby="modal-title">
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        {/* Header Modal */}
        <div className={styles.header}>
          <div className={styles.headerTitles}>
            <h2 id="modal-title" className={styles.title}>
              Pilih Kontribusi Anda
            </h2>
            <p className={styles.subtitle}>
              Pilih karya akademik atau wawasan yang telah Anda bagikan untuk dilampirkan ke dalam postingan.
            </p>
          </div>
          <button type="button" className={styles.closeBtn} onClick={onClose} aria-label="Tutup dialog">
            <Icon icon="lucide:x" size={20} />
          </button>
        </div>

        {/* Toolbar & Filter */}
        <div className={styles.toolbar}>
          {/* Segmented control tab */}
          <div className={styles.segmentedControl} role="tablist">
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
              <span className={`${styles.segmentBadge} ${mode === 'eksplorasi' ? styles.segmentBadgeActive : ''}`}>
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
              <span className={`${styles.segmentBadge} ${mode === 'wawasan' ? styles.segmentBadgeActive : ''}`}>
                {wawasanList.length}
              </span>
            </button>
          </div>

          {/* Search box */}
          <div className={styles.searchWrap}>
            <img src={iconSearch} alt="" className={styles.searchIcon} />
            <input
              type="search"
              placeholder={mode === 'eksplorasi' ? 'Cari dokumen, modul...' : 'Cari wawasan, artikel...'}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className={styles.searchInput}
            />
          </div>
        </div>

        {/* Filter Pills */}
        <div className={styles.pills} role="group" aria-label="Filter kategori">
          {filters.map((f) => (
            <button
              key={f}
              type="button"
              className={`${styles.pill} ${filter === f ? styles.pillActive : ''}`}
              onClick={() => setFilter(f)}
            >
              {f}
            </button>
          ))}
        </div>

        {/* Daftar Kontribusi Scrollable */}
        <div className={styles.listContainer}>
          {loading ? (
            <div className={styles.loadingWrap}>
              <Icon icon="lucide:loader-2" size={28} className={styles.spinner} />
              <p>Memuat daftar kontribusi Anda...</p>
            </div>
          ) : error ? (
            <div className={styles.emptyWrap}>
              <p>Gagal memuat kontribusi. Silakan coba lagi.</p>
            </div>
          ) : filteredItems.length === 0 ? (
            <div className={styles.emptyWrap}>
              <Icon icon="lucide:inbox" size={36} color="#94a3b8" />
              <p>
                {query || filter !== 'Semua'
                  ? 'Tidak ada kontribusi yang cocok dengan filter.'
                  : 'Belum ada kontribusi yang tersimpan.'}
              </p>
            </div>
          ) : (
            <div className={styles.grid}>
              {filteredItems.map((item) => {
                const isSelected = selected && String(selected.id) === String(item.id) && selected.kind === item.kind;
                const catLabel =
                  item.kind === 'wawasan'
                    ? normalizeWawasanCategory(item)
                    : item.categoryLabel || item.category || 'Tugas & Project';

                return (
                  <div
                    key={`${item.kind || 'res'}-${item.id}`}
                    className={`${styles.card} ${isSelected ? styles.cardSelected : ''}`}
                    onClick={() => setSelected(item)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelected(item);
                      }
                    }}
                  >
                    <div className={styles.cardSelectIndicator}>
                      <Icon
                        icon={isSelected ? 'lucide:check-circle-2' : 'lucide:circle'}
                        size={20}
                        color={isSelected ? '#0f4c81' : '#cbd5e1'}
                      />
                    </div>

                    <div className={styles.cardHeader}>
                      <span className={styles.categoryBadge}>{catLabel}</span>
                      <span className={styles.formatBadge}>
                        {item.kind === 'wawasan' ? 'WAWASAN' : item.format || item.tipe_file || 'PDF'}
                      </span>
                    </div>

                    <h3 className={styles.cardTitle}>{item.title}</h3>

                    {item.matkul && <p className={styles.cardCourse}>{item.matkul}</p>}

                    <div className={styles.cardFooter}>
                      <span className={styles.cardAuthor}>
                        {item.author?.name || item.author || 'Zulfan Falah'}
                      </span>
                      {item.kind === 'wawasan' ? (
                        <span className={styles.cardMeta}>{item.readTime || '3 mnt baca'}</span>
                      ) : (
                        <span className={styles.cardMeta}>{item.semester ? `Semester ${item.semester}` : ''}</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer Modal dengan Tombol Konfirmasi di Kanan Bawah */}
        <div className={styles.footer}>
          <div className={styles.footerInfo}>
            {selected ? (
              <span className={styles.selectedHint}>
                <Icon icon="lucide:check" size={16} color="#059669" />
                <span>
                  Terpilih: <strong>{selected.title}</strong>
                </span>
              </span>
            ) : (
              <span className={styles.unselectedHint}>Pilih salah satu kontribusi di atas untuk dilampirkan.</span>
            )}
          </div>
          <div className={styles.footerActions}>
            <button type="button" className={styles.cancelBtn} onClick={onClose}>
              Batal
            </button>
            <button
              type="button"
              className={styles.attachBtn}
              disabled={!selected}
              onClick={handleConfirm}
            >
              <Icon icon="lucide:paperclip" size={16} />
              Attach Kontribusi
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

