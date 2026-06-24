import type { AppData, AppSettings, CalendarEvent } from '../types'
import { AppDataSchema } from '../schemas'

const SCHEMA_VERSION = 1

export function exportBackup(events: CalendarEvent[], settings: AppSettings): void {
  const data: AppData = {
    schemaVersion: SCHEMA_VERSION,
    events,
    settings,
    updatedAt: new Date().toISOString(),
  }
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `intern-calendar-backup-${new Date().toISOString().slice(0, 10)}.internplan`
  a.click()
  URL.revokeObjectURL(url)
}

export function parseBackupFile(text: string): AppData {
  let raw: unknown
  try {
    raw = JSON.parse(text)
  } catch {
    throw new Error('ファイルを読み込めません。JSONとして解析できません。')
  }
  const result = AppDataSchema.safeParse(raw)
  if (!result.success) {
    const msg = result.error.issues.map((e) => `${e.path.join('.')}: ${e.message}`).join('\n')
    throw new Error(`データ形式が正しくありません:\n${msg}`)
  }
  return result.data
}
