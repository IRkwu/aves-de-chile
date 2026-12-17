import { REGIONS, getRegionLatitudeLabel } from '../../regions/regionCatalog.js';
import { getRegionsForBirdNorthToSouth } from '../../regions/regionMembership.js';
import styles from './BirdRegions.module.css';

const regionColor = (region) => ({ '--region-color': `var(--zone-color-${region.zone})` });

export function BirdRegions({ uid, summary }) {
  const regions = getRegionsForBirdNorthToSouth(uid);
  if (regions.length === 0 && !summary) return null;
  const present = new Set(regions.map(({ slug }) => slug));

  return (
    <section aria-label="Regiones donde vive">
      <h4>Regiones</h4>
      <div className={styles.body}>
        {summary && <p className={styles.summary}>{summary}</p>}
        {regions.length > 0 && (
          <>
            <div className={styles.range} aria-hidden="true">
              <div className={styles.strip}>
                {REGIONS.map((region) => (
                  <span
                    key={region.slug}
                    className={present.has(region.slug) ? styles.stripOn : styles.stripOff}
                    style={regionColor(region)}
                  />
                ))}
              </div>
              <div className={styles.axis}>
                <span>Norte · {getRegionLatitudeLabel(REGIONS[0])}</span>
                <span>Sur · {getRegionLatitudeLabel(REGIONS[REGIONS.length - 1])}</span>
              </div>
            </div>
            <ul className={styles.list}>
              {regions.map((region) => (
                <li key={region.slug} className={styles.item} style={regionColor(region)}>
                  {region.shortName}
                  <span className={styles.latitude}>{getRegionLatitudeLabel(region)}</span>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </section>
  );
}
