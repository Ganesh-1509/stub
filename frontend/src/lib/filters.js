/**
 * Search filters live in the URL (?q=rock&category=concert), so a search can be
 * shared, bookmarked, and undone with the browser's Back button.
 */

export const FILTER_KEYS = ['q', 'category', 'venue', 'date_from', 'date_to', 'min_price', 'max_price']

export function filtersFromParams(params) {
  return Object.fromEntries(FILTER_KEYS.map((key) => [key, params.get(key) ?? '']))
}

export function paramsFromFilters(filters) {
  const params = new URLSearchParams()
  for (const key of FILTER_KEYS) {
    const value = String(filters[key] ?? '').trim()
    if (value) params.set(key, value)
  }
  return params
}

export function activeFilterCount(filters) {
  return FILTER_KEYS.filter((key) => key !== 'q' && String(filters[key] ?? '').trim()).length
}
