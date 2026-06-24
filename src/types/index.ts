export type ScheduleStatus = 'tentative' | 'accepted' | 'rejected'

export type PlaceType = 'remote' | 'offline' | 'unset'

export type CalendarFilter = 'all' | 'tentative' | 'accepted'

export type WeekStartsOn = 'sunday' | 'monday'

export interface CalendarEvent {
  id: string
  companyName: string
  color: string
  startDate: string  // yyyy-MM-dd
  endDate: string    // yyyy-MM-dd
  isAllDay: boolean
  startTime?: string // HH:mm
  endTime?: string   // HH:mm
  status: ScheduleStatus
  place: PlaceType
  locationMemo?: string
  url?: string
  memo?: string
  rejectedAt?: string
  createdAt: string
  updatedAt: string
}

export interface AppSettings {
  weekStartsOn: WeekStartsOn
  calendarFilter: CalendarFilter
  defaultTentativeColor: string
  defaultAcceptedColor: string
  confirmOnReject: boolean
  confirmOnDelete: boolean
}

export interface AppData {
  schemaVersion: number
  events: CalendarEvent[]
  settings: AppSettings
  updatedAt: string
}

export type OverlapSeverity = 'critical' | 'warning' | 'notice'

export interface OverlapInfo {
  eventId: string
  otherEventId: string
  severity: OverlapSeverity
}

export const STATUS_LABELS: Record<ScheduleStatus, string> = {
  tentative: '仮',
  accepted: '確定',
  rejected: '不合格',
}

export const PLACE_LABELS: Record<PlaceType, string> = {
  remote: 'リモート',
  offline: '対面',
  unset: '未設定',
}

export const PRESET_COLORS = [
  '#ef4444',
  '#f97316',
  '#eab308',
  '#22c55e',
  '#14b8a6',
  '#3b82f6',
  '#6366f1',
  '#8b5cf6',
  '#ec4899',
  '#f43f5e',
  '#06b6d4',
  '#84cc16',
]
