/** Builds an .ics file so a booking can be added to any calendar app. */

const EVENT_LENGTH_HOURS = 3

function icsDate(date) {
  // 2027-01-15T14:30:00.000Z -> 20270115T143000Z
  return date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')
}

function escapeText(text) {
  // The iCalendar format needs commas, semicolons and backslashes escaped.
  return String(text).replace(/\\/g, '\\\\').replace(/,/g, '\\,').replace(/;/g, '\\;')
}

export function buildIcs(booking) {
  const start = new Date(booking.event.starts_at)
  const end = new Date(start.getTime() + EVENT_LENGTH_HOURS * 60 * 60 * 1000)
  const tickets = `${booking.tickets} ticket${booking.tickets === 1 ? '' : 's'}`
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Stub//Event Booking//EN',
    'BEGIN:VEVENT',
    `UID:booking-${booking.id}@stub`,
    `DTSTAMP:${icsDate(new Date())}`,
    `DTSTART:${icsDate(start)}`,
    `DTEND:${icsDate(end)}`,
    `SUMMARY:${escapeText(booking.event.name)}`,
    `LOCATION:${escapeText(booking.event.venue)}`,
    `DESCRIPTION:${escapeText(`${tickets}, booking #${booking.id}`)}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n')
}

export function downloadIcs(booking) {
  const blob = new Blob([buildIcs(booking)], { type: 'text/calendar' })
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = `${booking.event.code.toLowerCase()}.ics`
  link.click()
  URL.revokeObjectURL(link.href)
}
