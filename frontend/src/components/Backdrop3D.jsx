/**
 * The ambient background: soft pastel tickets and orbs drifting slowly in 3D behind
 * the page. Decorative only (aria-hidden), slow (22-36 s cycles) and soft, so it
 * adds depth without competing with content; frozen when the visitor pauses motion
 * (<html data-motion="paused">) or prefers reduced motion. All motion is transform-only.
 */
const SHAPES = [
  { kind: 'ticket', tone: 'sage', style: { top: '10%', left: '-4%', '--dur': '30s', '--delay': '-6s', '--rz': '-16deg' } },
  { kind: 'ticket', tone: 'sky', style: { top: '55%', right: '-5%', '--dur': '36s', '--delay': '-18s', '--rz': '14deg' } },
  { kind: 'ticket', tone: 'sand', style: { bottom: '-8%', left: '28%', '--dur': '28s', '--delay': '-11s', '--rz': '-8deg' } },
  { kind: 'ticket', tone: 'sky', style: { top: '30%', left: '40%', '--dur': '34s', '--delay': '-24s', '--rz': '22deg' } },
  { kind: 'orb', tone: 'sky', style: { top: '4%', right: '16%', '--size': '260px', '--dur': '26s', '--delay': '-4s' } },
  { kind: 'orb', tone: 'sage', style: { top: '46%', left: '6%', '--size': '190px', '--dur': '32s', '--delay': '-15s' } },
  { kind: 'orb', tone: 'sand', style: { bottom: '6%', right: '28%', '--size': '150px', '--dur': '24s', '--delay': '-20s' } },
  { kind: 'orb', tone: 'sage', style: { top: '18%', left: '52%', '--size': '90px', '--dur': '22s', '--delay': '-9s' } },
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
