import { ResilientImage } from '../../../shared/components/ResilientImage.jsx';
import { BirdAudioPlayer } from './BirdAudioPlayer.jsx';
import { BirdGallery } from './BirdGallery.jsx';
import { BirdRegions } from './BirdRegions.jsx';
import styles from './BirdDetailPanel.module.css';

export function BirdDetailContent({ details, onLightboxChange }) {
  const birdName = details.name.spanish;
  const heroImage = details.images.full ?? details.images.main ?? details.images.thumb;
  const facts = [
    ['Origen', details.species],
    ['Orden', details.order],
    ['Tamaño', details.size],
    ['Conservación', details.iucn?.name],
  ].filter(([, value]) => value);

  return (
    <div className={styles.content}>
      <header className={styles.heroBlock}>
        <ResilientImage
          src={heroImage}
          alt={`Fotografía principal de ${birdName}`}
          className={styles.heroImage}
          fallbackLabel={`Sin foto de ${birdName}`}
        />
        <h3 className={styles.detailTitle}>{birdName}</h3>
        <p className={styles.latin}>{details.name.latin}</p>
        <p className={styles.english}>{details.name.english}</p>
        {facts.length > 0 && (
          <dl className={styles.facts}>
            {facts.map(([term, value]) => (
              <div key={term}>
                <dt>{term}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        )}
      </header>

      <BirdAudioPlayer key={details.uid} audio={details.audio} birdName={birdName} />

      {details.iucn?.description && (
        <section aria-label="Conservación">
          <h4>Conservación</h4>
          <p>{details.iucn.description}</p>
        </section>
      )}

      {details.habitat && (
        <section aria-label="Dónde vive">
          <h4>Dónde vive</h4>
          <p>{details.habitat}</p>
        </section>
      )}

      {details.didyouknow && (
        <section aria-label="Dato curioso" className={styles.factBox}>
          <h4>¿Sabías que…?</h4>
          <p>{details.didyouknow}</p>
        </section>
      )}

      <BirdRegions uid={details.uid} summary={details.map?.title} />

      <BirdGallery items={details.images.gallery} birdName={birdName} onLightboxChange={onLightboxChange} />
    </div>
  );
}
