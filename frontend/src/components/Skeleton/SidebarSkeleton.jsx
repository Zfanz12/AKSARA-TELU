import styles from './SidebarSkeleton.module.css';

/**
 * Skeleton Loading 1:1 untuk "Populer Minggu Ini" di sidebar kanan
 */
export function PopularSkeleton() {
  return (
    <div className={`${styles.popularList} ${styles.fadeIn}`} aria-hidden="true">
      {/* Item 01 */}
      <div className={styles.popularItem}>
        <span className={styles.numberBox}>01</span>
        <div className={styles.popularContent}>
          <div className={`${styles.titleLine} ${styles.shimmer}`} style={{ width: '92%' }} />
          <div className={`${styles.titleLine} ${styles.shimmer}`} style={{ width: '58%' }} />
          <div className={`${styles.subLine} ${styles.shimmer}`} style={{ width: '70%' }} />
        </div>
      </div>

      {/* Item 02 */}
      <div className={styles.popularItem}>
        <span className={styles.numberBox}>02</span>
        <div className={styles.popularContent}>
          <div className={`${styles.titleLine} ${styles.shimmer}`} style={{ width: '96%' }} />
          <div className={`${styles.titleLine} ${styles.shimmer}`} style={{ width: '75%' }} />
          <div className={`${styles.subLine} ${styles.shimmer}`} style={{ width: '65%' }} />
        </div>
      </div>

      {/* Item 03 */}
      <div className={styles.popularItem}>
        <span className={styles.numberBox}>03</span>
        <div className={styles.popularContent}>
          <div className={`${styles.titleLine} ${styles.shimmer}`} style={{ width: '90%' }} />
          <div className={`${styles.titleLine} ${styles.shimmer}`} style={{ width: '80%' }} />
          <div className={`${styles.subLine} ${styles.shimmer}`} style={{ width: '68%' }} />
        </div>
      </div>
    </div>
  );
}

/**
 * Skeleton Loading 1:1 untuk "Top Kontributor Bulan Ini" di sidebar kanan
 */
export function TopContributorSkeleton() {
  return (
    <div className={`${styles.topList} ${styles.fadeIn}`} aria-hidden="true">
      {/* Kontributor 1 */}
      <div className={styles.topItem}>
        <div className={styles.avatarWrap}>
          <div className={`${styles.avatarCircle} ${styles.shimmer}`} />
          <span className={styles.rankBadge}>1</span>
        </div>
        <div className={styles.topContent}>
          <div className={`${styles.nameLine} ${styles.shimmer}`} style={{ width: '55%' }} />
          <div className={`${styles.metaLine} ${styles.shimmer}`} style={{ width: '38%' }} />
        </div>
      </div>

      {/* Kontributor 2 */}
      <div className={styles.topItem}>
        <div className={styles.avatarWrap}>
          <div className={`${styles.avatarCircle} ${styles.shimmer}`} />
          <span className={styles.rankBadge}>2</span>
        </div>
        <div className={styles.topContent}>
          <div className={`${styles.nameLine} ${styles.shimmer}`} style={{ width: '62%' }} />
          <div className={`${styles.metaLine} ${styles.shimmer}`} style={{ width: '34%' }} />
        </div>
      </div>

      {/* Kontributor 3 */}
      <div className={styles.topItem}>
        <div className={styles.avatarWrap}>
          <div className={`${styles.avatarCircle} ${styles.shimmer}`} />
          <span className={`${styles.rankBadge} ${styles.rankBadgeBronze}`}>3</span>
        </div>
        <div className={styles.topContent}>
          <div className={`${styles.nameLine} ${styles.shimmer}`} style={{ width: '48%' }} />
          <div className={`${styles.metaLine} ${styles.shimmer}`} style={{ width: '30%' }} />
        </div>
      </div>
    </div>
  );
}
