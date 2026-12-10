import QRCode from 'qrcode'
import { useEffect, useState } from 'react'
import { formatDateTime, formatPrice } from '../lib/format'
import { ticketCode } from '../lib/ticket'

const QR_COLOURS = { dark: '#002d37', light: '#00000000' }

function svgDataUrl(svg) {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
}

/** A ticket built as one SVG, so it can be downloaded and opened anywhere. */
function ticketSvg({ booking, event, code, qrSvg }) {
  const escape = (text) => String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;')
  const qr = svgDataUrl(qrSvg)
  return `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="260" viewBox="0 0 640 260" font-family="system-ui, sans-serif">
  <rect width="640" height="260" rx="24" fill="#fef0dd"/>
  <rect x="456" width="184" height="260" rx="24" fill="#f3dfc2"/>
  <line x1="456" y1="16" x2="456" y2="244" stroke="#002d37" stroke-opacity=".3" stroke-dasharray="6 6"/>
  <text x="32" y="48" font-size="13" fill="#3e5458" letter-spacing="2">STUB · ADMIT ${booking.tickets}</text>
  <text x="32" y="96" font-size="34" fill="#002d37">${escape(event.name)}</text>
  <text x="32" y="130" font-size="16" fill="#3e5458">${escape(formatDateTime(event.starts_at))}</text>
  <text x="32" y="154" font-size="16" fill="#3e5458">${escape(event.venue)}</text>
  <text x="32" y="214" font-size="22" fill="#002d37">${escape(formatPrice(booking.total_price))}</text>
  <text x="32" y="238" font-size="12" fill="#3e5458" font-family="monospace">${code}</text>
  <image href="${qr}" x="478" y="60" width="140" height="140"/>
</svg>`
}

/**
 * The confirmed booking as a ticket: details, the booking code and its QR code.
 * It "prints" out of a slot (CSS .ticket-print) and can be downloaded as an SVG.
 */
export default function TicketStub({ booking, event }) {
  const code = ticketCode({ ...booking, event })
  const [qrSvg, setQrSvg] = useState('')

  useEffect(() => {
    let cancelled = false
    QRCode.toString(code, { type: 'svg', margin: 0, color: QR_COLOURS }).then((svg) => {
      if (!cancelled) setQrSvg(svg)
    })
    return () => {
      cancelled = true
    }
  }, [code])

  function download() {
    const blob = new Blob([ticketSvg({ booking, event, code, qrSvg })], { type: 'image/svg+xml' })
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = `${code}.svg`
    link.click()
    URL.revokeObjectURL(link.href)
  }

  return (
    <div className="ticket-scene">
      <div className="ticket-slot" aria-hidden="true" />
      <div className="ticket-print surface-light grid grid-cols-[1fr_auto] overflow-hidden rounded-[20px] bg-card shadow-[var(--shadow-lift)] ring-1 ring-black/5">
        <div className="p-5">
          <p className="eyebrow">Admit {booking.tickets}</p>
          <p className="mt-1 font-display text-2xl leading-tight">{event.name}</p>
          <p className="mt-1 text-sm text-muted">{formatDateTime(event.starts_at)}</p>
          <p className="text-sm text-muted">{event.venue}</p>
          <p className="mt-3 font-mono text-xs tracking-wide text-muted">{code}</p>
        </div>
        <div className="flex flex-col items-center justify-center gap-2 border-l border-dashed border-petrol/30 bg-ivory-deep p-4">
          {qrSvg ? (
            <img src={svgDataUrl(qrSvg)} alt={`QR code for ticket ${code}`} className="size-24" />
          ) : (
            <span className="skeleton size-24 rounded" aria-hidden="true" />
          )}
          <span className="font-display text-lg">{formatPrice(booking.total_price)}</span>
        </div>
      </div>
      <button type="button" className="btn-quiet mt-4 w-full" onClick={download} disabled={!qrSvg}>
        Download ticket
      </button>
    </div>
  )
}
