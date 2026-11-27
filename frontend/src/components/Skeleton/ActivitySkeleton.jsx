import styles from './ActivitySkeleton.module.css';

/**
 * Skeleton Loading 1:1 untuk Kartu Aktivitas di Beranda Komunitas (CommunityPage)
 * - type='resource': Meniru kartu upload resource lengkap dengan avatar, teks, boks lampiran PDF, dan footer
 * - type='wawasan': Meniru kartu wawasan lengkap dengan judul besar, kutipan teks, cover media, dan baris tagar
 */
export default function ActivitySkeleton({ type = 'resource' }) {
  const isResource = type === 'resource';

  return (
    <article className={styles.postSkeleton} aria-hidden="true">
      {/* Header postingan: Avatar + Nama + Aksi + Waktu + Tombol menu */}
      <div className={styles.postHeadSkeleton}>
        <div className={`${styles.avatarSkeleton} ${styles.shimmer}`} />
        <div className={styles.headTextSkeleton}>
          <div
            className={`${styles.nameActionSkeleton} ${styles.shimmer}`}
            style={{ width: isResource ? 'min(240px, 70%)' : 'min(220px, 65%)' }}
          />
          <div className={`${styles.timeSkeleton} ${styles.shimmer}`} />
        </div>
        <div className={`${styles.moreSkeleton} ${styles.shimmer}`} />
      </div>

      {isResource ? (
        /* ===== Layout Khusus Resource Post ===== */
        <>
          {/* Paragraf keterangan resource */}
          <div className={styles.bodyTextSkeleton}>
            <div className={styles.shimmer} style={{ width: '96%', height: 16 }} />
            <div className={styles.shimmer} style={{ width: '82%', height: 16 }} />
          </div>

          {/* Boks lampiran berkas PDF */}
          <div className={styles.fileSkeleton}>
            <div className={`${styles.pdfSkeleton} ${styles.shimmer}`} />
            <div className={styles.fileInfoSkeleton}>
              <div className={styles.shimmer} style={{ width: '80%', height: 16 }} />
              <div className={styles.shimmer} style={{ width: '55%', height: 13 }} />
            </div>
            <div className={`${styles.viewBtnSkeleton} ${styles.shimmer}`} />
          </div>

          {/* Footer tombol aksi */}
          <div className={styles.footSkeleton}>
            <div style={{ display: 'flex', gap: 12 }}>
              <div className={`${styles.footBtnSkeleton} ${styles.shimmer}`} style={{ width: 75 }} />
              <div className={`${styles.footBtnSkeleton} ${styles.shimmer}`} style={{ width: 65 }} />
            </div>
            <div className={`${styles.footIconSkeleton} ${styles.shimmer}`} />
          </div>
        </>
      ) : (
        /* ===== Layout Khusus Wawasan Post ===== */
        <>
          {/* Judul artikel besar */}
          <div className={styles.titleSkeleton}>
            <div className={styles.shimmer} style={{ width: '88%', height: 26, borderRadius: 6 }} />
            <div className={styles.shimmer} style={{ width: '56%', height: 26, borderRadius: 6 }} />
          </div>

          {/* Subtitle / Excerpt */}
          <div className={styles.bodyTextSkeleton}>
            <div className={styles.shimmer} style={{ width: '95%', height: 16 }} />
            <div className={styles.shimmer} style={{ width: '70%', height: 16 }} />
          </div>

          {/* Cover gambar wawasan dengan badge kategori di pojok kiri bawah */}
          <div className={`${styles.coverSkeleton} ${styles.shimmer}`}>
            <div className={`${styles.badgeSkeleton} ${styles.shimmer}`} />
          </div>

          {/* Baris tagar dan link baca selengkapnya */}
          <div className={styles.tagRowSkeleton}>
            <div className={styles.tagPills}>
              <div className={`${styles.tagPill} ${styles.shimmer}`} style={{ width: 72 }} />
              <div className={`${styles.tagPill} ${styles.shimmer}`} style={{ width: 115 }} />
              <div className={`${styles.tagPill} ${styles.shimmer}`} style={{ width: 60 }} />
              <div className={`${styles.tagPill} ${styles.shimmer}`} style={{ width: 88 }} />
            </div>
            <div className={`${styles.readMoreSkeleton} ${styles.shimmer}`} />
          </div>

          {/* Footer tombol aksi */}
          <div className={styles.footSkeleton}>
            <div style={{ display: 'flex', gap: 12 }}>
              <div className={`${styles.footBtnSkeleton} ${styles.shimmer}`} style={{ width: 65 }} />
            </div>
            <div className={`${styles.footIconSkeleton} ${styles.shimmer}`} />
          </div>
        </>
      )}
    </article>
  );
}
