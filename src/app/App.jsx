import { useEffect, useMemo, useState } from 'react';
import { useAppUrlState } from './useAppUrlState.js';
import { useDocumentZone } from './useDocumentZone.js';
import { reconcileBirdUid } from './appUrlState.js';
import { ALL_CHILE, getRegionBySlug } from '../features/regions/regionCatalog.js';
import { selectBirdsForRegion } from '../features/regions/regionMembership.js';
import { filterAndSortBirds, getVisibleBirdBatch } from '../features/birds/birdSelectors.js';
import { useBirdList } from '../features/birds/hooks/useBirdList.js';
import { RegionRail } from '../features/regions/components/RegionRail.jsx';
import { RegionStage } from '../features/regions/components/RegionStage.jsx';
import { BirdDiscovery } from '../features/birds/components/BirdDiscovery.jsx';
import styles from './App.module.css';

const PAGE_SIZE = 24;

export default function App() {
  const { state, selectRegion, clearRegion, setQuery, setSort, openBird, closeBird, reconcileBird } = useAppUrlState();
  const { birds, status: listStatus, error: listError, retry: retryList } = useBirdList();
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const selectedRegion = state.region ? getRegionBySlug(state.region) : null;
  useDocumentZone(selectedRegion?.zone ?? ALL_CHILE.zone);

  const regionalBirds = useMemo(
    () => selectBirdsForRegion(birds, selectedRegion?.name ?? null),
    [birds, selectedRegion],
  );

  const filteredBirds = useMemo(
    () => filterAndSortBirds(regionalBirds, { query: state.query, sort: state.sort }),
    [regionalBirds, state.query, state.sort],
  );

  const { visible: visibleBirds, remaining } = getVisibleBirdBatch(filteredBirds, visibleCount);

  const selectedBird = useMemo(
    () => filteredBirds.find(({ uid }) => uid === state.bird) ?? null,
    [filteredBirds, state.bird],
  );

  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [state.region, state.query, state.sort]);

  useEffect(() => {
    if (!state.bird || listStatus !== 'success') return;
    if (reconcileBirdUid(state.bird, filteredBirds) === null) {
      reconcileBird(null);
    }
  }, [state.bird, filteredBirds, listStatus, reconcileBird]);

  return (
    <div className={styles.app}>
      <a className="skip-link" href="#bird-results">
        Saltar a las aves
      </a>
      <RegionRail
        selectedSlug={selectedRegion?.slug ?? null}
        onSelectRegion={selectRegion}
        onClearRegion={clearRegion}
      />
      <div className={styles.content}>
        <main className={styles.main}>
          <RegionStage region={selectedRegion} />
          <section id="bird-results" aria-labelledby="results-title" className={styles.results}>
            <BirdDiscovery
              selectedRegion={selectedRegion}
              listStatus={listStatus}
              listError={listError}
              retryList={retryList}
              regionalCount={regionalBirds.length}
              filteredBirds={filteredBirds}
              visibleBirds={visibleBirds}
              remaining={remaining}
              onLoadMore={() => setVisibleCount((count) => count + PAGE_SIZE)}
              query={state.query}
              onQueryChange={setQuery}
              sort={state.sort}
              onSortChange={setSort}
              onOpenBird={(bird) => openBird(bird.uid)}
              selectedBird={selectedBird}
              onCloseBird={closeBird}
            />
          </section>
        </main>
        <footer className={styles.footer}>
          <p>
            Datos: <a href="https://aves.ninjas.cl/">Aves de Chile API</a>
          </p>
          <p>Fotografías y registros sonoros pertenecen a sus autores</p>
        </footer>
      </div>
    </div>
  );
}
