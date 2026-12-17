const BASE_REGIONS = [
  {
    name: 'Región de Arica y Parinacota',
    slug: 'arica-y-parinacota',
    center: [-18.36, -69.65],
    backgroundPosition: '50% 50%',
  },
  {
    name: 'Región de Tarapacá',
    slug: 'tarapaca',
    center: [-20.28, -69.35],
    backgroundPosition: '58% 50%',
  },
  {
    name: 'Región de Antofagasta',
    slug: 'antofagasta',
    center: [-23.5, -68.86],
    backgroundPosition: '50% 50%',
  },
  {
    name: 'Región de Atacama',
    slug: 'atacama',
    center: [-27.41, -69.89],
    backgroundPosition: '28% 50%',
  },
  {
    name: 'Región de Coquimbo',
    slug: 'coquimbo',
    center: [-30.66, -70.76],
    backgroundPosition: '72% 50%',
  },
  {
    name: 'Región de Valparaíso',
    slug: 'valparaiso',
    center: [-33.1, -71.5],
    backgroundPosition: '60% 50%',
  },
  {
    name: 'Región Metropolitana de Santiago',
    slug: 'metropolitana',
    center: [-33.61, -70.74],
    backgroundPosition: '50% 50%',
  },
  {
    name: "Región del Libertador Bernardo O'Higgins",
    slug: 'ohiggins',
    center: [-34.43, -71.03],
    backgroundPosition: '50% 50%',
  },
  {
    name: 'Región del Maule',
    slug: 'maule',
    center: [-35.61, -71.55],
    backgroundPosition: '48% 50%',
  },
  {
    name: 'Región de Ñuble',
    slug: 'nuble',
    center: [-36.6, -71.94],
    backgroundPosition: '50% 50%',
  },
  {
    name: 'Región del Bío-Bío',
    slug: 'bio-bio',
    center: [-37.47, -72.47],
    backgroundPosition: '50% 50%',
  },
  {
    name: 'Región de La Araucanía',
    slug: 'araucania',
    center: [-38.61, -72.17],
    backgroundPosition: '50% 50%',
  },
  {
    name: 'Región de Los Ríos',
    slug: 'los-rios',
    center: [-39.98, -72.66],
    backgroundPosition: '62% 50%',
  },
  {
    name: 'Región de Los Lagos',
    slug: 'los-lagos',
    center: [-42.15, -73.21],
    backgroundPosition: '62% 50%',
  },
  {
    name: 'Región de Aysén del Gral.Ibañez del Campo',
    slug: 'aysen',
    center: [-46.43, -73.37],
    backgroundPosition: '50% 50%',
  },
  {
    name: 'Región de Magallanes y Antártica Chilena',
    slug: 'magallanes',
    center: [-52.29, -71.05],
    backgroundPosition: '60% 50%',
  },
];

const REGION_PRESENTATION = {
  'arica-y-parinacota': { shortName: 'Arica y Parinacota', zone: 'norte-grande' },
  tarapaca: { shortName: 'Tarapacá', zone: 'norte-grande' },
  antofagasta: { shortName: 'Antofagasta', zone: 'norte-grande' },
  atacama: { shortName: 'Atacama', zone: 'norte-chico' },
  coquimbo: { shortName: 'Coquimbo', zone: 'norte-chico' },
  valparaiso: { shortName: 'Valparaíso', zone: 'centro' },
  metropolitana: { shortName: 'Metropolitana', zone: 'centro' },
  ohiggins: { shortName: "O'Higgins", zone: 'centro' },
  maule: { shortName: 'Maule', zone: 'centro' },
  nuble: { shortName: 'Ñuble', zone: 'centro' },
  'bio-bio': { shortName: 'Biobío', zone: 'sur' },
  araucania: { shortName: 'La Araucanía', zone: 'sur' },
  'los-rios': { shortName: 'Los Ríos', zone: 'sur' },
  'los-lagos': { shortName: 'Los Lagos', zone: 'sur' },
  aysen: { shortName: 'Aysén', zone: 'austral' },
  magallanes: { shortName: 'Magallanes', zone: 'austral' },
};

export const REGIONS = BASE_REGIONS.map((region) => ({
  ...region,
  ...REGION_PRESENTATION[region.slug],
}));

export const ALL_CHILE = Object.freeze({
  name: 'Todo Chile',
  shortName: 'Chile',
  zone: 'chile',
});

export const ALL_CHILE_SLICE_SLUGS = Object.freeze([
  'antofagasta',
  'coquimbo',
  'valparaiso',
  'araucania',
  'magallanes',
]);

export const getRegionLatitudeLabel = (region) =>
  `${Math.abs(Math.round(region.center[0]))}°S`;

const regionsBySlug = new Map(REGIONS.map((region) => [region.slug, region]));
const regionsByName = new Map(REGIONS.map((region) => [region.name, region]));

export const getRegionBySlug = (slug) => regionsBySlug.get(slug) ?? null;

export const getRegionByName = (name) => regionsByName.get(name) ?? null;

export const getRegionImage = (slug) =>
  getRegionBySlug(slug) ? `/regiones/${slug}.webp` : null;