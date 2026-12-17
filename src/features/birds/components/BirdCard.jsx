import { ResilientImage } from '../../../shared/components/ResilientImage.jsx';
import styles from './BirdCard.module.css';

const cardImage = (images, featured) => (featured
  ? images?.full ?? images?.main ?? images?.thumb
  : images?.thumb ?? images?.main);

export function BirdCard({ bird, featured = false, imageHeight, onImageLoad, onOpen }) {
  const name = bird.name.spanish;
  const handleLoad = (event) => {
    const { naturalWidth, naturalHeight } = event.currentTarget;
    if (naturalWidth && naturalHeight) {
      onImageLoad?.(bird.uid, Math.round((naturalWidth / naturalHeight) * 1000) / 1000);
    }
  };
  return (
    <button
      type="button"
      className={styles.card}
      data-bird-uid={bird.uid}
      data-featured={featured || undefined}
      onClick={() => onOpen(bird)}
    >
      <span className={styles.mediaBox} style={imageHeight ? { height: `${imageHeight}px` } : undefined}>
        <ResilientImage
          src={cardImage(bird.images, featured)}
          alt=""
          className={styles.photo}
          fallbackLabel={`Sin foto de ${name}`}
          onLoad={handleLoad}
        />
      </span>
      <span className={styles.name}>{name}</span>
      <span className={styles.latin}>{bird.name.latin}</span>
    </button>
  );
}
