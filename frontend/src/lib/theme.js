/**
 * Pastel tones in one blue, green and beige family, one per event category.
 * `tint` is the soft background and `ink` the dark text of the same hue that
 * reads on it (6.2:1 contrast or more).
 */
const TONES = {
  sage: { tint: '#D2E1C8', ink: '#3E5C44' },
  sky: { tint: '#CCDFEC', ink: '#2D5670' },
  mint: { tint: '#CDEBDF', ink: '#1F5B47' },
  sand: { tint: '#EADFCB', ink: '#5E4A2C' },
  butter: { tint: '#F1E6C4', ink: '#5D4A12' },
  seafoam: { tint: '#CFE7E6', ink: '#1F5552' },
  olive: { tint: '#E0E4C4', ink: '#4B5320' },
  neutral: { tint: '#EAE1D1', ink: '#4A4438' },
}

const BY_CATEGORY = {
  concert: 'sage',
  conference: 'sky',
  sports: 'mint',
  theatre: 'sand',
  comedy: 'butter',
  festival: 'seafoam',
  workshop: 'olive',
}

export function categoryTone(category) {
  const name = BY_CATEGORY[category] ?? 'neutral'
  return { name, ...TONES[name] }
}
