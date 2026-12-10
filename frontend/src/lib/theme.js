/**
 * Pastel tones, one per event category. `tint` is the soft background and
 * `ink` the dark text of the same hue that reads on it (6.6:1 contrast or more).
 */
const TONES = {
  rose: { tint: '#FBD9E3', ink: '#7A2340' },
  sky: { tint: '#D3E7FA', ink: '#17497A' },
  mint: { tint: '#D2F0DE', ink: '#1B5A37' },
  lilac: { tint: '#E4DEF7', ink: '#45397D' },
  butter: { tint: '#FCEFC0', ink: '#6A4F00' },
  peach: { tint: '#FFDDCC', ink: '#7C3517' },
  sage: { tint: '#E0EAD6', ink: '#3B5530' },
  neutral: { tint: '#EFEAE3', ink: '#3A3640' },
}

const BY_CATEGORY = {
  concert: 'rose',
  conference: 'sky',
  sports: 'mint',
  theatre: 'lilac',
  comedy: 'butter',
  festival: 'peach',
  workshop: 'sage',
}

export function categoryTone(category) {
  const name = BY_CATEGORY[category] ?? 'neutral'
  return { name, ...TONES[name] }
}
