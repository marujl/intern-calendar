import Dexie, { type Table } from 'dexie'
import type { CalendarEvent, AppSettings } from '../types'
import { CalendarEventSchema } from '../schemas'

interface MetadataRecord {
  key: string
  value: string | number
}

class InternCalendarDB extends Dexie {
  events!: Table<CalendarEvent>
  settings!: Table<AppSettings & { id: string }>
  metadata!: Table<MetadataRecord>

  constructor() {
    super('InternCalendarDB_v2')
    this.version(1).stores({
      events: 'id, companyName, startDate, endDate, status, createdAt',
      settings: 'id',
      metadata: 'key',
    })
  }
}

export const db = new InternCalendarDB()

export async function initDB(): Promise<void> {
  await db.open()
  const meta = await db.metadata.get('schemaVersion')
  if (!meta) await db.metadata.put({ key: 'schemaVersion', value: 1 })

  const count = await db.settings.count()
  if (count === 0) {
    await db.settings.put({
      id: 'app',
      weekStartsOn: 'sunday',
      calendarFilter: 'all',
      defaultTentativeColor: '#3b82f6',
      defaultAcceptedColor: '#22c55e',
      confirmOnReject: true,
      confirmOnDelete: true,
    })
  }

  if (navigator.storage?.persist) {
    const persisted = await navigator.storage.persisted()
    if (!persisted) await navigator.storage.persist()
  }
}

export async function getSettings(): Promise<AppSettings> {
  const s = await db.settings.get('app')
  return s
    ? {
        weekStartsOn: s.weekStartsOn,
        calendarFilter: s.calendarFilter,
        defaultTentativeColor: s.defaultTentativeColor ?? '#3b82f6',
        defaultAcceptedColor: s.defaultAcceptedColor ?? '#22c55e',
        confirmOnReject: s.confirmOnReject ?? true,
        confirmOnDelete: s.confirmOnDelete ?? true,
      }
    : { weekStartsOn: 'sunday', calendarFilter: 'all', defaultTentativeColor: '#3b82f6', defaultAcceptedColor: '#22c55e', confirmOnReject: true, confirmOnDelete: true }
}

export async function saveSettings(s: AppSettings): Promise<void> {
  await db.settings.put({ id: 'app', ...s })
}

export async function getAllEvents(): Promise<CalendarEvent[]> {
  const rows = await db.events.orderBy('startDate').toArray()
  const valid: CalendarEvent[] = []
  for (const row of rows) {
    const r = CalendarEventSchema.safeParse(row)
    if (r.success) valid.push(r.data)
  }
  return valid
}

export async function saveEvent(event: CalendarEvent): Promise<void> {
  await db.events.put(event)
}

export async function deleteEvent(id: string): Promise<void> {
  await db.events.delete(id)
}
