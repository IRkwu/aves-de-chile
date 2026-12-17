import { useState } from 'react';
import { IconPhotoOff } from '@tabler/icons-react';
import styles from './ResilientImage.module.css';

export function ResilientImage({
  src,
  alt = '',
  className,
  fallbackLabel = 'Imagen no disponible',
  ...rest
}) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <span className={[styles.fallback, className].filter(Boolean).join(' ')} role="img" aria-label={fallbackLabel}>
        <IconPhotoOff aria-hidden="true" size={28} stroke={1.5} />
        <span className={styles.fallbackText}>{fallbackLabel}</span>
      </span>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      decoding="async"
      className={className}
      onError={() => setFailed(true)}
      {...rest}
    />
  );
}