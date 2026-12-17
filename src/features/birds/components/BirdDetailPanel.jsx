import { useState } from 'react';
import { Button, Drawer, Skeleton } from '@mantine/core';
import { useMediaQuery } from '@mantine/hooks';
import { useBirdDetail } from '../hooks/useBirdDetail.js';
import { BirdDetailContent } from './BirdDetailContent.jsx';
import styles from './BirdDetailPanel.module.css';

const isNetworkError = (error) => error?.code === 'network';

export default function BirdDetailPanel({ bird, onClose }) {
  const isPhone = useMediaQuery('(max-width: 47.5rem)');
  const { details, status, error, retry } = useBirdDetail(bird);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);

  const drawerSize = isPhone ? '100%' : '35rem';
  const position = 'right';

  return (
    <Drawer
      opened
      onClose={onClose}
      closeOnEscape={!isLightboxOpen}
      size={drawerSize}
      position={position}
      classNames={{ title: styles.drawerTitle }}
      title={`Ficha de ${bird.name.spanish}`}
      aria-label={`Ficha de ${bird.name.spanish}`}
      closeButtonProps={{ 'aria-label': 'Cerrar ficha', size: 44 }}
      overlayProps={{ backgroundOpacity: 0.45, blur: 0 }}
      scrollAreaComponent="div"
    >
      <div className={styles.panelBody}>
        {status === 'loading' && (
          <div className={styles.skeletonBlock} role="status">
            <span className="visually-hidden">Cargando ficha…</span>
            <Skeleton height={220} radius="md" />
            <Skeleton height={28} width="70%" radius="sm" />
            <Skeleton height={20} width="50%" radius="sm" />
            <Skeleton height={96} radius="md" />
          </div>
        )}

        {status === 'error' && (
          <div className={styles.errorBlock} role="alert">
            <h4>No pudimos cargar esta ficha</h4>
            <p>
              {isNetworkError(error)
                ? 'No hay conexión con el servicio de aves en este momento.'
                : 'Ocurrió un problema al obtener la información de esta ave.'}
            </p>
            <div className={styles.errorActions}>
              <Button h={44} onClick={retry}>Reintentar</Button>
              <Button h={44} variant="subtle" onClick={onClose}>
                Cerrar ficha
              </Button>
            </div>
          </div>
        )}

        {status === 'success' && details && (
          <BirdDetailContent details={details} onLightboxChange={setIsLightboxOpen} />
        )}
      </div>
    </Drawer>
  );
}