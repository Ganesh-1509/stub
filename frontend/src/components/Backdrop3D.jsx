/**
 * The ambient background: soft pastel tickets and orbs drifting slowly in 3D behind
 * the page. Decorative only (aria-hidden), very slow (30-50 s cycles) and low
 * contrast so it never competes with content; frozen when the visitor pauses motion
 * (<html data-motion="paused">) or prefers reduced motion. All motion is transform-only.
 */
const SHAPES = [
  { kind: 'ticket', tone: 'sage', style: { top: '12%', left: '-3%', '--dur': '46s', '--delay': '-8s', '--rz': '-14deg' } },
  { kind: 'ticket', tone: 'sky', style: { top: '58%', right: '-4%', '--dur': '52s', '--delay': '-22s', '--rz': '12deg' } },
  { kind: 'ticket', tone: 'sand', style: { bottom: '-6%', left: '30%', '--dur': '40s', '--delay': '-14s', '--rz': '-6deg' } },
  { kind: 'orb', tone: 'sky', style: { top: '6%', right: '18%', '--size': '220px', '--dur': '38s', '--delay': '-5s' } },
  { kind: 'orb', tone: 'sage', style: { top: '44%', left: '8%', '--size': '160px', '--dur': '44s', '--delay': '-18s' } },
  { kind: 'orb', tone: 'sand', style: { bottom: '8%', right: '30%', '--size': '120px', '--dur': '34s', '--delay': '-27s' } },
]

export default function Backdrop3D() {
  return (
    <div className="backdrop" aria-hidden="true">
      {SHAPES.map((shape, index) => (
        <span key={index} className={`backdrop__${shape.kind} backdrop--${shape.tone}`} style={shape.style} />
      ))}
    </div>
  )
}
