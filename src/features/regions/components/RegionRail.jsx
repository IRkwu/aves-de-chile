import { useEffect, useState } from 'react';
import { Drawer } from '@mantine/core';
import { useMediaQuery } from '@mantine/hooks';
import { IconChevronDown } from '@tabler/icons-react';
import { ThemeMenu } from '../../../shared/components/ThemeMenu.jsx';
import { ALL_CHILE, REGIONS, getRegionLatitudeLabel } from '../regionCatalog.js';
import { getRegionBirdCount, getTotalBirdCount } from '../regionMembership.js';
import styles from './RegionRail.module.css';

const COMPACT_QUERY = '(max-width: 63.9375rem)';

const regionRows = REGIONS.map((region) => ({
  slug: region.slug,
  label: region.shortName,
  latitude: getRegionLatitudeLabel(region),
  count: getRegionBirdCount(region.name),
}));
const maxRegionCount = Math.max(...regionRows.map(({ count }) => count));
const rows = [
  { slug: null, label: ALL_CHILE.name, latitude: '', count: getTotalBirdCount() },
  ...regionRows,
];

function RegionList({ selectedSlug, onPick }) {
  return (
    <ol className={styles.list}>
      {rows.map(({ slug, label, latitude, count }) => {
        const isActive = slug === selectedSlug;
        return (
          <li key={slug ?? 'todo-chile'}>
            <button
              type="button"
              className={styles.row}
              data-active={isActive || undefined}
              aria-current={isActive ? 'true' : undefined}
              aria-label={`${label}, ${count} especies`}
              style={{ '--bar': Math.min(count / maxRegionCount, 1).toFixed(3) }}
              onClick={() => onPick(slug)}
            >
              <span className={styles.latitude}>{latitude}</span>
              <span>{label}</span>
              <span className={styles.count}>{count}</span>
            </button>
          </li>
        );
      })}
    </ol>
  );
}

export function RegionRail({ selectedSlug, onSelectRegion, onClearRegion }) {
  const isCompact = useMediaQuery(COMPACT_QUERY);
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const isSheetVisible = isSheetOpen && Boolean(isCompact);

  useEffect(() => {
    if (!isCompact) setIsSheetOpen(false);
  }, [isCompact]);

  const current = rows.find(({ slug }) => slug === selectedSlug) ?? rows[0];

  const pick = (slug) => (slug ? onSelectRegion(slug) : onClearRegion());
  const pickFromSheet = (slug) => {
    setIsSheetOpen(false);
    pick(slug);
  };

  return (
    <aside className={styles.rail}>
      <div className={styles.brandBlock}>
        <p className={styles.brand}>Aves de Chile</p>
        <p className={styles.note}>De norte a sur, por latitud</p>
      </div>
      <button
        type="button"
        className={styles.trigger}
        aria-haspopup="dialog"
        aria-expanded={isSheetVisible}
        aria-label={`Región actual: ${current.label}. Cambiar región`}
        onClick={() => setIsSheetOpen(true)}
      >
        <span className={styles.triggerLatitude}>{current.latitude || 'Chile'}</span>
        <span className={styles.triggerName}>{current.label}</span>
        <span className={styles.triggerAction}>
          Cambiar
          <IconChevronDown aria-hidden="true" size={16} stroke={2.4} />
        </span>
      </button>
      <nav className={styles.nav} aria-label="Regiones de norte a sur">
        <RegionList selectedSlug={selectedSlug} onPick={pick} />
      </nav>
      <div className={styles.theme}>
        <ThemeMenu />
      </div>
      <Drawer
        opened={isSheetVisible}
        onClose={() => setIsSheetOpen(false)}
        position="bottom"
        size="auto"
        title="Elige una región"
        closeButtonProps={{ 'aria-label': 'Cerrar lista de regiones', size: 44 }}
        classNames={{
          content: styles.sheet,
          header: styles.sheetHeader,
          title: styles.sheetTitle,
          close: styles.sheetClose,
          body: styles.sheetBody,
        }}
      >
        <nav aria-label="Elegir región">
          <RegionList selectedSlug={selectedSlug} onPick={pickFromSheet} />
        </nav>
      </Drawer>
    </aside>
  );
}
