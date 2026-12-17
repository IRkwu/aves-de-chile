import { useLayoutEffect } from 'react';

export function useDocumentZone(zone) {
  useLayoutEffect(() => {
    document.documentElement.dataset.zone = zone;
  }, [zone]);
}
