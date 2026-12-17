import { useState } from 'react';
import { ALL_CHILE, ALL_CHILE_SLICE_SLUGS, getRegionImage } from '../regionCatalog.js';
import { getRegionBirdCount, getTotalBirdCount } from '../regionMembership.js';
import styles from './RegionStage.module.css';

export function RegionStage({ region }) {
  const [failedImages, setFailedImages] = useState(() => new Set());
  const markFailed = (src) => setFailedImages((previous) => new Set(previous).add(src));
  const regionImage = region ? getRegionImage(region.slug) : null;
  const line = region
    ? `${getRegionBirdCount(region.name)} especies registradas en esta región`
    : `${getTotalBirdCount()} especies, de Arica a Magallanes`;

  return (
    <section className={styles.stage} aria-labelledby="region-title">
      {region && !failedImages.has(regionImage) && (
        <img
          key={regionImage}
          className={styles.photo}
          src={regionImage}
          alt=""
          style={{ objectPosition: region.backgroundPosition }}
          onError={() => markFailed(regionImage)}
        />
      )}
      {!region && (
        <div className={styles.slices} aria-hidden="true">
          {ALL_CHILE_SLICE_SLUGS.map((slug) => {
            const src = getRegionImage(slug);
            return failedImages.has(src)
              ? <span key={slug} className={styles.sliceFallback} />
              : <img key={slug} src={src} alt="" onError={() => markFailed(src)} />;
          })}
        </div>
      )}
      <div className={styles.copy}>
        <h1 id="region-title" className={styles.title}>{region?.shortName ?? ALL_CHILE.name}</h1>
        <p className={styles.line}>{line}</p>
      </div>
    </section>
  );
}
