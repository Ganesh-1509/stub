import { Link } from 'react-router'

export default function NotFoundPage() {
  return (
    <section className="flex flex-col items-start py-24">
      <p className="eyebrow">404</p>
      <h1 className="mt-2 text-5xl">This page isn’t on the bill</h1>
      <p className="mt-3 text-muted">The link may be old, or the event may have been removed.</p>
      <Link to="/" className="btn-primary mt-8">Browse events</Link>
    </section>
  )
}
