import type { CalendarEvent, OverlapInfo, OverlapSeverity } from '../types'

function eventsOverlap(a: CalendarEvent, b: CalendarEvent): boolean {
  if (a.startDate > b.endDate || b.startDate > a.endDate) return false

  if (!a.isAllDay && !b.isAllDay && a.startTime && a.endTime && b.startTime && b.endTime) {
    return a.startTime < b.endTime && b.startTime < a.endTime
  }

  return true
}

function getSeverity(a: CalendarEvent, b: CalendarEvent): OverlapSeverity {
  if (a.status === 'accepted' && b.status === 'accepted') return 'critical'
  if (a.status === 'accepted' || b.status === 'accepted') return 'warning'
  return 'notice'
}

export function detectOverlaps(events: CalendarEvent[]): OverlapInfo[] {
  const active = events.filter((e) => e.status !== 'rejected')
  const overlaps: OverlapInfo[] = []

  for (let i = 0; i < active.length; i++) {
    for (let j = i + 1; j < active.length; j++) {
      const a = active[i]
      const b = active[j]
      if (!eventsOverlap(a, b)) continue

      const severity = getSeverity(a, b)
      overlaps.push({ eventId: a.id, otherEventId: b.id, severity })
      overlaps.push({ eventId: b.id, otherEventId: a.id, severity })
    }
  }

  return overlaps
}

export function getEventOverlaps(eventId: string, all: OverlapInfo[]): OverlapInfo[] {
  return all.filter((o) => o.eventId === eventId)
}

export function hasOverlap(eventId: string, all: OverlapInfo[]): boolean {
  return all.some((o) => o.eventId === eventId)
}

export function getMaxSeverity(overlaps: OverlapInfo[]): OverlapSeverity | null {
  if (!overlaps.length) return null
  if (overlaps.some((o) => o.severity === 'critical')) return 'critical'
  if (overlaps.some((o) => o.severity === 'warning')) return 'warning'
  return 'notice'
}
