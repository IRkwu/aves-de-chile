export const FEATURED_EVERY = 11;

export function getRowSettings(containerWidth) {
  if (containerWidth < 520) return { gap: 10, baseHeight: 180, featuredScale: 1.6 };
  if (containerWidth < 900) return { gap: 16, baseHeight: 190, featuredScale: 1.6 };
  return { gap: 16, baseHeight: 230, featuredScale: 1.6 };
}

export function computeJustifiedRows(items, { containerWidth, gap, baseHeight, featuredScale }) {
  if (!containerWidth || items.length === 0) return [];
  const rows = [];
  const ratioSum = (row) => row.reduce((sum, index) => sum + items[index].ratio, 0);
  const targetHeight = (row) => (row.some((index) => items[index].featured) ? baseHeight * featuredScale : baseHeight);
  const closeRow = (row, isLast) => {
    const fitted = (containerWidth - gap * (row.length - 1)) / ratioSum(row);
    const target = targetHeight(row);
    const height = isLast ? Math.min(target, fitted) : fitted;
    rows.push({
      height,
      complete: !isLast || fitted <= target,
      items: row.map((index) => ({ index, width: items[index].ratio * height })),
    });
  };
  let current = [];
  items.forEach((item, index) => {
    current.push(index);
    if (ratioSum(current) * targetHeight(current) + gap * (current.length - 1) >= containerWidth) {
      closeRow(current, false);
      current = [];
    }
  });
  if (current.length > 0) closeRow(current, true);
  return rows;
}
