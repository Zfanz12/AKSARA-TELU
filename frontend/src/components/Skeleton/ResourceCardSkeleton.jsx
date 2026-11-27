import styles from './ResourceCardSkeleton.module.css';

/**
 * Skeleton Card 1:1 presisi untuk Resource Akademik (Eksplorasi)
 * - view='grid': 1:1 ukuran, susunan, dan padding kartu ResourceCard
 * - view='list': 1:1 ukuran dan layout baris ResourceListItem
 */
export function ResourceCardSkeletonItem({ view = 'grid' }) {
  if (view === 'list') {
    return (
      <article className={styles.listItem} aria-hidden="true">
        {/* Preview samping */}
        <div className={styles.listPreview}>
          <div className={`${styles.categoryBadge} ${styles.shimmer}`} />
          <div className={`${styles.formatBadge} ${styles.shimmer}`} />
        </div>

        {/* Konten utama */}
        <div className={styles.listContent}>
          <div>
            <div className={styles.listHeading}>
              <div className={styles.listTitleBlock}>
                <div className={`${styles.courseText} ${styles.shimmer}`} style={{ width: 140 }} />
                <div className={`${styles.titleLine1} ${styles.shimmer}`} style={{ width: '85%', height: 20 }} />
              </div>
              <div className={`${styles.bookmarkBtn} ${styles.shimmer}`} />
            </div>

            <div style={{ marginTop: 8, display: 'flex', flexDirection: 'column', gap: 4 }}>
              <div className={`${styles.descLine1} ${styles.shimmer}`} style={{ width: '92%' }} />
              <div className={`${styles.descLine2} ${styles.shimmer}`} style={{ width: '60%' }} />
            </div>

            <div className={styles.tags} style={{ height: 26, padding: '4px 0 0' }}>
              <div className={`${styles.tagChip} ${styles.shimmer}`} style={{ width: 56 }} />
              <div className={`${styles.tagChip} ${styles.shimmer}`} style={{ width: 68 }} />
            </div>
          </div>

          {/* Footer */}
          <div className={styles.footer} style={{ borderTop: 'none', minHeight: 'auto', paddingTop: 0 }}>
            <div className={styles.author}>
              <div className={`${styles.avatar} ${styles.shimmer}`} style={{ width: 26, height: 26 }} />
              <div className={styles.authorLines}>
                <div className={`${styles.authorName} ${styles.shimmer}`} style={{ width: 75 }} />
              </div>
            </div>
            <div className={styles.stats}>
              <div className={`${styles.statItem} ${styles.shimmer}`} />
              <div className={`${styles.statItem} ${styles.shimmer}`} />
            </div>
          </div>
        </div>
      </article>
    );
  }

  // ===== GRID VIEW 1:1 =====
  return (
    <article className={styles.card} aria-hidden="true">
      {/* Visual Header / Thumbnail Box (160px) */}
      <div className={styles.preview}>
        <div className={styles.previewTop}>
          <div className={`${styles.categoryBadge} ${styles.shimmer}`} />
        </div>
        <div className={styles.previewBottom}>
          <div className={`${styles.formatBadge} ${styles.shimmer}`} />
          <div className={`${styles.bookmarkBtn} ${styles.shimmer}`} />
        </div>
      </div>

      {/* Body */}
      <div className={styles.body}>
        <div className={styles.info}>
          {/* Baris Mata Kuliah */}
          <div className={styles.course}>
            <div className={`${styles.courseIcon} ${styles.shimmer}`} />
            <div className={`${styles.courseText} ${styles.shimmer}`} />
          </div>

          {/* Judul 2 baris */}
          <div className={styles.texts}>
            <div className={`${styles.titleLine1} ${styles.shimmer}`} />
            <div className={`${styles.titleLine2} ${styles.shimmer}`} />

            {/* Deskripsi 2 baris */}
            <div className={`${styles.descLine1} ${styles.shimmer}`} />
            <div className={`${styles.descLine2} ${styles.shimmer}`} />
          </div>
        </div>

        {/* Baris Tags */}
        <div className={styles.tags}>
          <div className={`${styles.tagChip} ${styles.shimmer}`} style={{ width: 64 }} />
          <div className={`${styles.tagChip} ${styles.shimmer}`} style={{ width: 52 }} />
          <div className={`${styles.tagChip} ${styles.shimmer}`} style={{ width: 72 }} />
        </div>

        {/* Footer (Author + Stats) */}
        <div className={styles.footer}>
          <div className={styles.author}>
            <div className={`${styles.avatar} ${styles.shimmer}`} />
            <div className={styles.authorLines}>
              <div className={`${styles.authorName} ${styles.shimmer}`} />
              <div className={`${styles.authorMeta} ${styles.shimmer}`} />
            </div>
          </div>
          <div className={styles.stats}>
            <div className={`${styles.statItem} ${styles.shimmer}`} />
            <div className={`${styles.statItem} ${styles.shimmer}`} />
          </div>
        </div>
      </div>
    </article>
  );
}

export default function ResourceCardSkeleton({ count = 1, view = 'grid' }) {
  if (count <= 1) {
    return <ResourceCardSkeletonItem view={view} />;
  }

  return (
    <>
      {Array.from({ length: count }).map((_, i) => (
        <ResourceCardSkeletonItem key={i} view={view} />
      ))}
    </>
  );
}

