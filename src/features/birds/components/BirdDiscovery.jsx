import { Suspense, lazy, useEffect, useRef } from 'react';
import { EmptyState, FailureState, LoadingSkeleton } from '../../../shared/components/AsyncState.jsx';
import { ALL_CHILE } from '../../regions/regionCatalog.js';
import { BirdGrid } from './BirdGrid.jsx';
import { BirdToolbar } from './BirdToolbar.jsx';

const BirdDetailPanel = lazy(() => import('./BirdDetailPanel.jsx'));

const isNetworkError = (error) => error?.code === 'network' || !window.navigator.onLine;

export function BirdDiscovery({
  selectedRegion,
  listStatus,
  listError,
  retryList,
  regionalCount,
  filteredBirds,
  visibleBirds,
  remaining,
  onLoadMore,
  query,
  onQueryChange,
  sort,
  onSortChange,
  onOpenBird,
  selectedBird,
  onCloseBird,
}) {
  const lastOpenedUid = useRef(null);

  useEffect(() => {
    if (selectedBird) {
      lastOpenedUid.current = selectedBird.uid;
      return;
    }
    const uid = lastOpenedUid.current;
    if (!uid) return;
    lastOpenedUid.current = null;
    const card = document.querySelector(`[data-bird-uid="${CSS.escape(uid)}"]`);
    if (card) {
      card.focus({ preventScroll: true });
    } else {
      document.getElementById('results-title')?.focus();
    }
  }, [selectedBird]);

  const placeLabel = selectedRegion?.shortName ?? ALL_CHILE.shortName;
  const hasQuery = Boolean(query.trim());
  const isReady = listStatus === 'success';
  const title = isReady && hasQuery
    ? `${filteredBirds.length} de ${regionalCount} aves`
    : `Aves de ${placeLabel}`;

  let content;
  if (listStatus === 'error') {
    const detail = isNetworkError(listError)
      ? 'No hay conexión con el servicio de aves. Verifica tu red e inténtalo de nuevo.'
      : 'No pudimos obtener el catálogo de aves. Puedes reintentarlo.';
    content = (
      <FailureState
        title="El catálogo de aves no está disponible"
        detail={detail}
        onRetry={retryList}
      />
    );
  } else if (!isReady) {
    content = <LoadingSkeleton />;
  } else if (filteredBirds.length === 0 && hasQuery) {
    content = (
      <EmptyState
        title={`Sin coincidencias en ${placeLabel}`}
        detail="Prueba con otro término o limpia la búsqueda."
        action={<button type="button" onClick={() => onQueryChange('')}>Limpiar búsqueda</button>}
      />
    );
  } else if (filteredBirds.length === 0) {
    content = (
      <EmptyState
        title="Esta región aún no tiene aves registradas"
        detail="Puedes elegir otra región en el menú."
      />
    );
  } else {
    content = (
      <BirdGrid
        birds={visibleBirds}
        remaining={remaining}
        onLoadMore={onLoadMore}
        onOpenBird={onOpenBird}
      />
    );
  }

  return (
    <>
      <BirdToolbar
        title={title}
        showControls={isReady}
        query={query}
        onQueryChange={onQueryChange}
        sort={sort}
        onSortChange={onSortChange}
        resultCount={filteredBirds.length}
      />
      {content}
      {selectedBird && (
        <Suspense fallback={null}>
          <BirdDetailPanel bird={selectedBird} onClose={onCloseBird} />
        </Suspense>
      )}
    </>
  );
}
