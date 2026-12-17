import { REGIONS } from './regionCatalog.js';
import membership from './data/bird-region-membership.json' with { type: 'json' };

const regionsByBirdUid = new Map(
  membership.map(({ uid, regions }) => [uid, Object.freeze([...regions])]),
);

export const getRegionsForBird = (uid) => regionsByBirdUid.get(uid) ?? [];

export const getRegionsForBirdNorthToSouth = (uid) => {
  const names = getRegionsForBird(uid);
  return REGIONS.filter((region) => names.includes(region.name));
};

const isBirdInRegion = (uid, regionName) =>
  getRegionsForBird(uid).includes(regionName);

export const filterBirdsByRegion = (birds, regionName) =>
  regionName ? birds.filter((bird) => isBirdInRegion(bird.uid, regionName)) : [];

export const getTotalBirdCount = () => membership.length;

export const getRegionBirdCount = (regionName) =>
  membership.filter(({ regions }) => regions.includes(regionName)).length;

export const selectBirdsForRegion = (birds, regionName) =>
  (regionName ? filterBirdsByRegion(birds, regionName) : birds);
