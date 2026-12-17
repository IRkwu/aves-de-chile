const isDevelopment = () => {
  try {
    return Boolean(import.meta.env?.DEV);
  } catch {
    return false;
  }
};

export function reportDiagnostic(category, detail = {}) {
  if (!isDevelopment()) return;
  console.info(`[aves:${category}]`, detail);
}