import styles from './ArticleCardSkeleton.module.css';

/**
 * Skeleton Card 1:1 presisi untuk Artikel / Wawasan (ArticleCard)
 * Meniru persis media cover 210px, label kategori, judul 2 baris, kutipan, avatar penulis, dan tombol bookmark.
 */
export function ArticleCardSkeletonItem() {
  return (
    <article className={styles.card} aria-hidden="true">
      {/* Media Cover (210px) */}
      <div className={styles.media}>
        <div className={`${styles.label} ${styles.shimmer}`} />
      </div>

      {/* Body */}
      <div className={styles.body}>
        <div className={styles.texts}>
          {/* Judul 2 baris */}
          <div className={`${styles.titleLine1} ${styles.shimmer}`} />
          <div className={`${styles.titleLine2} ${styles.shimmer}`} />

          {/* Excerpt 2 baris */}
          <div className={`${styles.excerptLine1} ${styles.shimmer}`} />
          <div className={`${styles.excerptLine2} ${styles.shimmer}`} />
        </div>

        {/* Footer (Penulis + Bookmark) */}
        <div className={styles.footer}>
          <div className={styles.author}>
            <div className={`${styles.avatar} ${styles.shimmer}`} />
            <div className={`${styles.authorName} ${styles.shimmer}`} />
            <div className={styles.dot} />
            <div className={`${styles.readTime} ${styles.shimmer}`} />
          </div>
          <div className={`${styles.bookmark} ${styles.shimmer}`} />
        </div>
      </div>
    </article>
  );
}

export function ArticleListItemSkeletonItem() {
  return (
    <article className={styles.listItem} aria-hidden="true">
      <div className={styles.listPreview}>
        <div className={`${styles.label} ${styles.shimmer}`} />
      </div>

      <div className={styles.listContent}>
        <div className={styles.listTopSection}>
          <div className={styles.listHeader}>
            <div className={styles.listTitleLines}>
              <div className={`${styles.titleLine1} ${styles.shimmer}`} />
              <div className={`${styles.titleLine2} ${styles.shimmer}`} />
            </div>
            <div className={`${styles.bookmark} ${styles.shimmer}`} />
          </div>
          <div className={`${styles.excerptLine1} ${styles.shimmer}`} style={{ marginTop: '8px' }} />
        </div>

        <div className={styles.footer}>
          <div className={styles.author}>
            <div className={`${styles.avatar} ${styles.shimmer}`} />
            <div className={`${styles.authorName} ${styles.shimmer}`} />
            <div className={styles.dot} />
            <div className={`${styles.readTime} ${styles.shimmer}`} />
          </div>
        </div>
      </div>
    </article>
  );
}

export default function ArticleCardSkeleton({ count = 1, view = 'grid' }) {
  const Component = view === 'list' ? ArticleListItemSkeletonItem : ArticleCardSkeletonItem;
  if (count <= 1) {
    return <Component />;
  }

  return (
    <>
      {Array.from({ length: count }).map((_, i) => (
        <Component key={i} />
      ))}
    </>
  );
}

