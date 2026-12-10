import { useEffect, useState } from 'react'

/** Time per typed character, in milliseconds. */
export const TYPE_MS = 45
/** How long the caret keeps blinking after the sentence is typed. */
export const CARET_LINGER_MS = 2000

function prefersReducedMotion() {
  return Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)
}

/**
 * A page headline that types itself out with a blinking | caret, which keeps
 * blinking for 2 seconds after the last letter and then goes.
 *
 * Screen readers get the whole sentence at once (the typed letters are hidden from
 * them), and with reduced motion the sentence is simply shown, with no caret.
 */
export default function TypingHeadline({ text, className = '' }) {
  const [reduced] = useState(prefersReducedMotion)
  const [count, setCount] = useState(reduced ? text.length : 0)
  const [caretOn, setCaretOn] = useState(!reduced)

  // One interval types the letters (independent of render timing); when the sentence
  // is complete, one timeout removes the caret after it has blinked for a while.
  useEffect(() => {
    if (reduced) return undefined
    let typedSoFar = 0
    let hideCaret
    const typing = setInterval(() => {
      typedSoFar += 1
      setCount(typedSoFar)
      if (typedSoFar >= text.length) {
        clearInterval(typing)
        hideCaret = setTimeout(() => setCaretOn(false), CARET_LINGER_MS)
      }
    }, TYPE_MS)
    return () => {
      clearInterval(typing)
      clearTimeout(hideCaret)
    }
  }, [text, reduced])

  return (
    <h1 className={className}>
      <span className="sr-only">{text}</span>
      {/* An invisible copy holds the full sentence's space, so nothing below moves while typing. */}
      <span aria-hidden="true" className="relative block">
        <span className="invisible">{text}</span>
        <span className="absolute inset-0">
          <span data-testid="typed">{text.slice(0, count)}</span>
          {caretOn && (
            <span data-testid="caret" className="typing-caret">
              |
            </span>
          )}
        </span>
      </span>
    </h1>
  )
}
