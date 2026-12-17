import { useEffect, useState } from 'react';
import { ActionIcon, Image as MantineImage, Modal, Text } from '@mantine/core';
import { IconChevronLeft, IconChevronRight } from '@tabler/icons-react';
import styles from './BirdDetailPanel.module.css';

export function BirdGallery({ items, birdName, onLightboxChange }) {
  const [lightboxIndex, setLightboxIndex] = useState(null);
  const total = items.length;
  const isLightboxOpen = lightboxIndex !== null;

  useEffect(() => {
    onLightboxChange?.(isLightboxOpen);
    return () => onLightboxChange?.(false);
  }, [isLightboxOpen, onLightboxChange]);

  const openLightbox = (index) => setLightboxIndex(index);
  const closeLightbox = () => setLightboxIndex(null);
  const showPrevious = () =>
    setLightboxIndex((index) => (index - 1 + total) % total);
  const showNext = () => setLightboxIndex((index) => (index + 1) % total);

  useEffect(() => {
    if (lightboxIndex === null || total < 2) return undefined;
    const showPrevious = () => setLightboxIndex((index) => (index - 1 + total) % total);
    const showNext = () => setLightboxIndex((index) => (index + 1) % total);
    const handleKeyDown = (event) => {
      if (event.key === 'ArrowLeft') showPrevious();
      if (event.key === 'ArrowRight') showNext();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [lightboxIndex, total]);

  if (total === 0) return null;

  return (
    <section aria-label={`Galería de ${birdName}`}>
      <h4>Galería</h4>
      <div className={styles.galleryGrid}>
        {items.map((item, index) => (
          <button
            key={item.url}
            type="button"
            className={styles.galleryThumbButton}
            onClick={() => openLightbox(index)}
          >
            <MantineImage src={item.url} alt={`Fotografía ${index + 1} de ${birdName}`} fit="cover" className={styles.galleryThumb} />
          </button>
        ))}
      </div>

      <Modal
        opened={lightboxIndex !== null}
        onClose={closeLightbox}
        size="auto"
        centered
        title={lightboxIndex !== null ? `Imagen ${lightboxIndex + 1} de ${total}` : ''}
        aria-label={`Galería ampliada de ${birdName}`}
        closeButtonProps={{ 'aria-label': 'Cerrar galería', size: 44 }}
      >
        {lightboxIndex !== null && (
          <figure className={styles.lightboxFigure}>
            <img
              src={items[lightboxIndex].url}
              alt={`Fotografía ${lightboxIndex + 1} de ${birdName}`}
              className={styles.lightboxImage}
            />
            <figcaption>
              <Text size="sm" c="dim" role="status">
                Imagen {lightboxIndex + 1} de {total}
              </Text>
            </figcaption>
          </figure>
        )}
        {total > 1 && (
          <div className={styles.lightboxControls}>
            <ActionIcon variant="light" size={44} onClick={showPrevious} aria-label="Imagen anterior">
              <IconChevronLeft />
            </ActionIcon>
            <ActionIcon variant="light" size={44} onClick={showNext} aria-label="Imagen siguiente">
              <IconChevronRight />
            </ActionIcon>
          </div>
        )}
      </Modal>
    </section>
  );
}