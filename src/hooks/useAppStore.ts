import { useState, useEffect, useCallback } from 'react'
import type { CalendarEvent, AppSettings, OverlapInfo } from '../types'
import { initDB, getAllEvents, saveEvent, deleteEvent, getSettings, saveSettings } from '../db/database'
import { detectOverlaps } from '../utils/overlap'
import { nowISO } from '../utils/date'

export interface AppStore {
  events: CalendarEvent[]
  settings: AppSettings
  overlaps: OverlapInfo[]
  loading: boolean
  error: string | null
  addEvent: (e: Omit<CalendarEvent, 'id' | 'createdAt' | 'updatedAt'>) => Promise<string>
  updateEvent: (id: string, patch: Partial<CalendarEvent>) => Promise<void>
  removeEvent: (id: string) => Promise<void>
  rejectEvent: (id: string) => Promise<void>
  restoreEvent: (id: string) => Promise<void>
  acceptEvent: (id: string) => Promise<void>
  updateSettings: (patch: Partial<AppSettings>) => Promise<void>
  restoreFromBackup: (events: CalendarEvent[], settings: AppSettings) => Promise<void>
}

function genId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
}

export function useAppStore(): AppStore {
  const [events, setEvents] = useState<CalendarEvent[]>([])
  const [settings, setSettings] = useState<AppSettings>({
    weekStartsOn: 'sunday',
    calendarFilter: 'all',
    defaultTentativeColor: '#3b82f6',
    defaultAcceptedColor: '#22c55e',
    confirmOnReject: true,
    confirmOnDelete: true,
  })
  const [overlaps, setOverlaps] = useState<OverlapInfo[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    initDB()
      .then(async () => {
        const [evs, cfg] = await Promise.all([getAllEvents(), getSettings()])
        setEvents(evs)
        setSettings(cfg)
        setOverlaps(detectOverlaps(evs))
      })
      .catch((err: unknown) => {
        setError(`データの読み込みに失敗しました: ${err instanceof Error ? err.message : String(err)}`)
      })
      .finally(() => setLoading(false))
  }, [])

  const refresh = useCallback(async () => {
    const evs = await getAllEvents()
    setEvents(evs)
    setOverlaps(detectOverlaps(evs))
    return evs
  }, [])

  const addEvent = useCallback(async (data: Omit<CalendarEvent, 'id' | 'createdAt' | 'updatedAt'>): Promise<string> => {
    const now = nowISO()
    const ev: CalendarEvent = { ...data, id: genId(), createdAt: now, updatedAt: now }
    await saveEvent(ev)
    await refresh()
    return ev.id
  }, [refresh])

  const updateEvent = useCallback(async (id: string, patch: Partial<CalendarEvent>): Promise<void> => {
    const ev = events.find(e => e.id === id)
    if (!ev) return
    await saveEvent({ ...ev, ...patch, updatedAt: nowISO() })
    await refresh()
  }, [events, refresh])

  const removeEvent = useCallback(async (id: string): Promise<void> => {
    await deleteEvent(id)
    await refresh()
  }, [refresh])

  const rejectEvent = useCallback(async (id: string): Promise<void> => {
    const ev = events.find(e => e.id === id)
    if (!ev) return
    await saveEvent({ ...ev, status: 'rejected', rejectedAt: nowISO(), updatedAt: nowISO() })
    await refresh()
  }, [events, refresh])

  const restoreEvent = useCallback(async (id: string): Promise<void> => {
    const ev = events.find(e => e.id === id)
    if (!ev) return
    await saveEvent({ ...ev, status: 'tentative', rejectedAt: undefined, updatedAt: nowISO() })
    await refresh()
  }, [events, refresh])

  const acceptEvent = useCallback(async (id: string): Promise<void> => {
    const ev = events.find(e => e.id === id)
    if (!ev) return
    await saveEvent({ ...ev, status: 'accepted', updatedAt: nowISO() })
    await refresh()
  }, [events, refresh])

  const updateSettings = useCallback(async (patch: Partial<AppSettings>): Promise<void> => {
    const next = { ...settings, ...patch }
    await saveSettings(next)
    setSettings(next)
  }, [settings])

  const restoreFromBackup = useCallback(async (newEvents: CalendarEvent[], newSettings: AppSettings): Promise<void> => {
    const { db } = await import('../db/database')
    await db.transaction('rw', db.events, db.settings, async () => {
      await db.events.clear()
      await db.events.bulkPut(newEvents)
      await db.settings.put({ id: 'app', ...newSettings })
    })
    setEvents(newEvents)
    setSettings(newSettings)
    setOverlaps(detectOverlaps(newEvents))
  }, [])

  return { events, settings, overlaps, loading, error, addEvent, updateEvent, removeEvent, rejectEvent, restoreEvent, acceptEvent, updateSettings, restoreFromBackup }
}
