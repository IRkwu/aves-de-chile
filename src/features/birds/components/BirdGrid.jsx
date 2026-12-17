import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BirdCard } from './BirdCard.jsx';
import { useContainerWidth } from '../hooks/useContainerWidth.js';
import { FEATURED_EVERY, computeJustifiedRows, getRowSettings } from '../justifiedRows.js';
import styles from './BirdDiscovery.module.css';

export function BirdGrid({ birds, remaining, onLoadMore, onOpenBird }) {
  const [listRef, containerWidth] = useContainerWidth();
  const nextFocusIndex = useRef(null);
  const [announcement, setAnnouncement] = useState('');
  const [ratios, setRatios] = useState({});

  const handleImageLoad = useCallback((uid, ratio) => {
    setRatios((previous) => (previous[uid] === ratio ? previous : { ...previous, [uid]: ratio }));
  }, []);

  const { gap, layout } = useMemo(() => {
    const settings = getRowSettings(containerWidth);
    const rows = computeJustifiedRows(
      birds.map((bird, index) => ({ ratio: ratios[bird.uid] ?? 1, featured: index % FEATURED_EVERY === 0 })),
      { containerWidth, ...settings },
    );
    const byIndex = [];
    rows.forEach((row) => {
      row.items.forEach((item, position) => {
        byIndex[item.index] = {
          width: Math.floor(item.width),
          height: row.height,
          isRowEnd: row.complete && position === row.items.length - 1,
        };
      });
    });
    return { gap: settings.gap, layout: byIndex };
  }, [birds, ratios, containerWidth]);

  useEffect(() => {
    const index = nextFocusIndex.current;
    if (index === null) {
      setAnnouncement('');
      return;
    }
    if (birds.length <= index) return;
    nextFocusIndex.current = null;
    setAnnouncement(`Mostrando ${birds.length} de ${birds.length + remaining} aves`);
    listRef.current?.querySelectorAll('[data-bird-uid]')[index]?.focus({ preventScroll: true });
  }, [birds.length, remaining, listRef]);

  const handleLoadMore = () => {
    nextFocusIndex.current = birds.length;
    onLoadMore();
  };

  return (
    <div>
      <ul className={styles.grid} ref={listRef} style={{ '--grid-gap': `${gap}px` }}>
        {birds.map((bird, index) => {
          const featured = index % FEATURED_EVERY === 0;
          const size = layout[index];
          return (
            <li
              key={bird.uid}
              className={styles.gridItem}
              data-featured={featured || undefined}
              data-row-end={size?.isRowEnd || undefined}
              style={size ? { width: `${size.width}px` } : undefined}
            >
              <BirdCard
                bird={bird}
                featured={featured}
                imageHeight={size?.height}
                onImageLoad={handleImageLoad}
                onOpen={onOpenBird}
              />
            </li>
          );
        })}
      </ul>
      <p className="visually-hidden" role="status">{announcement}</p>
      {remaining > 0 && (
        <button type="button" className={styles.loadMore} onClick={handleLoadMore}>
          Ver más
        </button>
      )}
    </div>
  );
}
