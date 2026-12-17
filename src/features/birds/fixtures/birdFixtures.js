import membership from '../../regions/data/bird-region-membership.json';

const targetRegion = 'Región Metropolitana de Santiago';
const imageUrl = '/regiones/thumbs/metropolitana.webp';
const silentAudio =
  'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAESsAACJWAAACABAAZGF0YQAAAAA=';

export const fixtureBirds = membership
  .filter(({ regions }) => regions.includes(targetRegion))
  .slice(0, 30)
  .map(({ uid }, index) => ({
    uid,
    name: {
      spanish: `Ave de prueba ${String(index + 1).padStart(2, '0')}`,
      english: `Fixture bird ${index + 1}`,
      latin: `Avis exemplum ${index + 1}`,
    },
    images: { thumb: imageUrl },
    _links: { self: `fixture:bird:${uid}` },
  }));

export const fixtureBirdDetails = new Map(
  fixtureBirds.map((bird, index) => [bird.uid, {
    ...bird,
    images: { main: imageUrl, gallery: [{ url: imageUrl }] },
    species: index === 0 ? 'Endémica de Chile' : 'Nativa',
    order: 'Passeriformes',
    habitat: 'Fixture determinista para verificación local.',
    didyouknow: 'Esta ficha no utiliza la API externa.',
    audio: index === 0 ? { file: silentAudio, author: 'Fixture local' } : null,
    map: null,
    iucn: null,
  }]),
);