// Komponen kecil yang dipakai bersama oleh ResourceCard & ResourceListItem
import styles from './shared.module.css';
import { CATEGORIES } from '../../data/resources';
import Icon from '../Icon/Icon.jsx';
import iconTugas from '../../assets/icon-cat-tugas.svg';
import iconRiset from '../../assets/icon-cat-riset.svg';
import iconMagang from '../../assets/icon-cat-magang.svg';
import iconPdf from '../../assets/icon-format-pdf.svg';
import iconBookmark from '../../assets/icon-bookmark.svg';
import iconBookmarkActive from '../../assets/icon-bookmark-active.svg';

// Kategori yang belum punya ikon tersendiri di komponen Figma memakai ikon terdekat
const CATEGORY_ICONS = {
  tugas: iconTugas,
  project: iconTugas,
  skripsi: iconMagang,
  ujian: iconTugas,
  bank: iconTugas,
  riset: iconRiset,
  magang: iconMagang,
  lainnya: iconTugas,
};

/** label = nama kategori dari database (mode API); category/thumb = kunci frontend untuk ikon */
export function CategoryBadge({ category, label, thumb }) {
  const key = CATEGORIES[category] ? category : CATEGORIES[thumb] ? thumb : 'lainnya';
  return (
    <span className={styles.category}>
      <img src={CATEGORY_ICONS[key]} alt="" className={styles.categoryIcon} />
      {label || CATEGORIES[key]}
    </span>
  );
}

export function FormatBadge({ format = 'PDF' }) {
  // Daftar dari backend tidak menyertakan nama file → badge format tidak ditampilkan
  if (!format) return null;
  return (
    <span className={styles.format}>
      <img src={iconPdf} alt="" className={styles.formatIcon} />
      {format}
    </span>
  );
}

/** Foto sampul kartu (kalau ada). Dipasang absolut di belakang badge. */
export function Thumbnail({ src }) {
  if (!src) return null;
  return <img src={src} alt="" className={styles.thumbnail} loading="lazy" />;
}

/** 
 * variant: "glass" (di atas foto/banner kartu grid) | "plain" / "solid" (mode list tanpa buletan, bersih mirip Wawasan) 
 */
export function BookmarkButton({ active, onToggle, variant = 'glass' }) {
  if (variant === 'plain' || variant === 'solid') {
    return (
      <button
        type="button"
        className={`${styles.bookmarkPlain} ${active ? styles.bookmarkPlainActive : ''}`}
        aria-pressed={active}
        aria-label={active ? 'Hapus bookmark' : 'Simpan ke bookmark'}
        onClick={onToggle}
      >
        <Icon icon="lucide:bookmark" size={18} fill={active ? 'currentColor' : 'none'} />
      </button>
    );
  }

  return (
    <button
      type="button"
      className={styles.bookmark}
      aria-pressed={active}
      aria-label={active ? 'Hapus bookmark' : 'Simpan ke bookmark'}
      onClick={onToggle}
    >
      <span className={styles.bookmarkIconBox}>
        <img
          src={active ? iconBookmarkActive : iconBookmark}
          alt=""
          className={active ? styles.bookmarkIconActive : styles.bookmarkIcon}
        />
      </span>
    </button>
  );
}
