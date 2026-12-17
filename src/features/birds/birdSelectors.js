const collator = new Intl.Collator('es-CL', { sensitivity: 'base' });

export const normalizeSearchText = (value = '') =>
  value.normalize('NFD').replace(/\p{Diacritic}/gu, '').trim().toLocaleLowerCase('es-CL');

export function filterAndSortBirds(birds, { query = '', sort = 'name-asc' } = {}) {
  const normalizedQuery = normalizeSearchText(query);
  const filtered = normalizedQuery
    ? birds.filter((bird) => [bird.name.spanish, bird.name.english, bird.name.latin]
      .some((name) => normalizeSearchText(name).includes(normalizedQuery)))
    : [...birds];
  return filtered.sort((left, right) => {
    const result = collator.compare(left.name.spanish, right.name.spanish);
    return sort === 'name-desc' ? -result : result;
  });
}

export function getVisibleBirdBatch(birds, visibleCount) {
  return {
    visible: birds.slice(0, visibleCount),
    remaining: Math.max(0, birds.length - visibleCount),
  };
}