import { Link } from 'react-router-dom';
import useBookmark from '../../hooks/useBookmark';
import styles from './ArticleListItem.module.css';
import Icon from '../Icon/Icon.jsx';

export default function ArticleListItem({ article, onBookmarkChange }) {
  const { id, image, label, labelColor, title, excerpt, author, readTime } = article;
  const [saved, toggle] = useBookmark(id, article.bookmarked, onBookmarkChange, 'article');

  return (
    <article className={styles.item}>
      <div className={styles.preview}>
        <img src={image} alt="" className={styles.image} />
        {label && (
          <Link
            to={`/wawasan?q=${encodeURIComponent(label)}`}
            className={styles.label}
            style={{ color: labelColor }}
            onClick={(e) => e.stopPropagation()}
          >
            {label}
          </Link>
        )}
      </div>

      <div className={styles.content}>
        <div className={styles.topSection}>
          <div className={styles.header}>
            <h4 className={styles.title}>
              <Link to={`/wawasan/${id}`}>{title}</Link>
            </h4>
            <button
              type="button"
              className={`${styles.bookmark} ${saved ? styles.bookmarkActive : ''}`}
              aria-pressed={saved}
              aria-label={saved ? 'Hapus dari koleksi' : 'Simpan ke koleksi'}
              onClick={toggle}
            >
              <Icon icon="lucide:bookmark" size={16} fill={saved ? 'currentColor' : undefined} />
            </button>
          </div>

          <p className={styles.excerpt}>{excerpt}</p>
        </div>

        <div className={styles.footer}>
          <div className={styles.author}>
            <span
              className={styles.avatar}
              style={{ background: author?.bg || '#0f4c81', color: author?.color || '#fff' }}
            >
              {author?.initials || 'A'}
            </span>
            <span className={styles.authorName}>{author?.name || 'Penulis Aksara'}</span>
            <span className={styles.dot}>•</span>
            <span className={styles.readTime}>{readTime || '3 mnt baca'}</span>
          </div>
        </div>
      </div>
    </article>
  );
}
