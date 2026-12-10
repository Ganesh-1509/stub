import { act, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import TypingHeadline, { TYPE_MS } from './TypingHeadline'

// The requirement: the caret keeps blinking for 2 seconds after the sentence is typed.
const TWO_SECONDS = 2000

const TEXT = 'Book seats now'

function typed() {
  return screen.getByTestId('typed').textContent
}
function caret() {
  return screen.queryByTestId('caret')
}
function setReducedMotion(reduce) {
  window.matchMedia = vi.fn().mockImplementation((query) => ({
    matches: reduce && query.includes('prefers-reduced-motion'),
    media: query,
    addEventListener() {},
    removeEventListener() {},
  }))
}

beforeEach(() => {
  vi.useFakeTimers()
  setReducedMotion(false)
})
afterEach(() => {
  vi.useRealTimers()
  delete window.matchMedia
})

describe('TypingHeadline', () => {
  it('gives screen readers the whole sentence at once', () => {
    render(<TypingHeadline text={TEXT} />)

    expect(screen.getByRole('heading', { level: 1, name: TEXT })).toBeInTheDocument()
  })

  it('starts empty with a caret, then types one letter at a time', () => {
    render(<TypingHeadline text={TEXT} />)
    expect(typed()).toBe('')
    expect(caret()).toBeInTheDocument()

    act(() => vi.advanceTimersByTime(TYPE_MS * 4))

    expect(typed()).toBe('Book')
  })

  it('keeps the caret blinking for 2 seconds after the sentence is typed', () => {
    render(<TypingHeadline text={TEXT} />)

    act(() => vi.advanceTimersByTime(TYPE_MS * TEXT.length))
    expect(typed()).toBe(TEXT)

    act(() => vi.advanceTimersByTime(TWO_SECONDS - 100))
    expect(caret()).toBeInTheDocument()
  })

  it('removes the caret once the 2 seconds are up', () => {
    render(<TypingHeadline text={TEXT} />)

    act(() => vi.advanceTimersByTime(TYPE_MS * TEXT.length + TWO_SECONDS + 10))

    expect(typed()).toBe(TEXT)
    expect(caret()).not.toBeInTheDocument()
  })

  it('shows the whole sentence with no caret when motion is reduced', () => {
    setReducedMotion(true)

    render(<TypingHeadline text={TEXT} />)

    expect(typed()).toBe(TEXT)
    expect(caret()).not.toBeInTheDocument()
  })
})
