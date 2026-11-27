import { Link } from 'react-router-dom';
import useBookmark from '../../hooks/useBookmark';
import styles from './ArticleCard.module.css';
import Icon from '../Icon/Icon.jsx';

export default function ArticleCard({ article, onBookmarkChange }) {
  const { id, image, label, labelColor, title, excerpt, author, readTime } = article;
  const [saved, toggle] = useBookmark(id, article.bookmarked, onBookmarkChange, 'article');

  return (
    <article className={styles.card}>
      <div className={styles.media}>
        <img src={image} alt="" className={styles.image} />
        <Link
          to={`/wawasan?q=${encodeURIComponent(label)}`}
          className={styles.label}
          style={{ color: labelColor }}
          onClick={(e) => e.stopPropagation()}
        >
          {label}
        </Link>
      </div>
      <div className={styles.body}>
        <div className={styles.texts}>
          <h4 className={styles.title}>
            <Link to={`/wawasan/${id}`}>{title}</Link>
          </h4>
          <p className={styles.excerpt}>{excerpt}</p>
        </div>
        <div className={styles.footer}>
          <div className={styles.author}>
            <span className={styles.avatar} style={{ background: author.bg, color: author.color }}>
              {author.initials}
            </span>
            <span className={styles.authorName}>{author.name}</span>
            <span className={styles.meta}>•</span>
            <span className={styles.meta}>{readTime}</span>
          </div>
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
      </div>
    </article>
  );
}
