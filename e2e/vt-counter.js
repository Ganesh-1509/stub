// Init script for e2e/booking-flow.sh: counts View Transitions the page starts.
// It runs in the page itself and records the count on <html data-vt="N">, which the
// test can read from any script context.
;(() => {
  const start = document.startViewTransition?.bind(document)
  if (!start) return
  document.startViewTransition = (...args) => {
    const root = document.documentElement
    root.dataset.vt = String(Number(root.dataset.vt || 0) + 1)
    return start(...args)
  }
})()
