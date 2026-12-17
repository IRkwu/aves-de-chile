import { readFile } from 'node:fs/promises';
import { REGIONS } from '../src/features/regions/regionCatalog.js';

const membershipPath = new URL(
  '../src/features/regions/data/bird-region-membership.json',
  import.meta.url,
);

const membership = JSON.parse(await readFile(membershipPath, 'utf8'));

const failures = [];
const knownUids = new Set();

for (const row of membership) {
  if (!row.uid || !Array.isArray(row.regions) || row.regions.length === 0) {
    failures.push(`Invalid membership row: ${JSON.stringify(row)}`);
    continue;
  }
  if (knownUids.has(row.uid)) failures.push(`Duplicate uid: ${row.uid}`);
  knownUids.add(row.uid);
  const duplicateRegions = row.regions.filter(
    (region, index) => row.regions.indexOf(region) !== index,
  );
  if (duplicateRegions.length > 0) {
    failures.push(`Duplicate regions for ${row.uid}: ${[...new Set(duplicateRegions)].join(', ')}`);
  }
}

const catalogNames = new Set(REGIONS.map(({ name }) => name));
const membershipNames = new Set(membership.flatMap((row) => row.regions));

if (membership.length !== 216) failures.push(`Expected 216 birds, found ${membership.length}`);
if (catalogNames.size !== 16) failures.push(`Expected 16 catalog regions, found ${catalogNames.size}`);
for (const name of membershipNames) {
  if (!catalogNames.has(name)) failures.push(`Unknown region in membership: ${name}`);
}

if (failures.length > 0) {
  console.error(failures.join('\n'));
  process.exitCode = 1;
} else {
  console.log(`Validated ${membership.length} birds across ${catalogNames.size} regions.`);
}
