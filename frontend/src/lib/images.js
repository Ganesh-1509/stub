/**
 * Stand-in photographs by category (Wikimedia Commons, credited in the footer).
 * An event with its own image_url uses that instead.
 */
const PHOTOS = {
  concert: ['f190017879', 'f61400455'],
  festival: ['f191175557'],
  conference: ['f199249885'],
  sports: ['f71759019', 'f146865176'],
  theatre: ['f107886332'],
  comedy: ['f178934676'],
  workshop: ['f147496544'],
}

export function eventImage(event) {
  if (event.image_url) return { src: event.image_url, srcSet: undefined }
  const options = PHOTOS[event.category] ?? PHOTOS.concert
  const id = options[event.id % options.length]
  return {
    src: `/img/photo-${id}-960.webp`,
    srcSet: `/img/photo-${id}-500.webp 500w, /img/photo-${id}-960.webp 960w`,
  }
}

export const CATEGORIES = [
  'concert',
  'conference',
  'sports',
  'theatre',
  'comedy',
  'festival',
  'workshop',
]

export function categoryLabel(category) {
  return category.charAt(0).toUpperCase() + category.slice(1)
}
