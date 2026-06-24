import { z } from 'zod'

const dateRegex = /^\d{4}-\d{2}-\d{2}$/
const timeRegex = /^\d{2}:\d{2}$/
const colorRegex = /^#[0-9a-fA-F]{6}$/

export const CalendarEventSchema = z
  .object({
    id: z.string().min(1),
    companyName: z.string().min(1, '企業名を入力してください'),
    color: z.string().regex(colorRegex, '正しいカラーコードを入力してください'),
    startDate: z.string().regex(dateRegex, '開始日を入力してください'),
    endDate: z.string().regex(dateRegex, '終了日を入力してください'),
    isAllDay: z.boolean(),
    startTime: z.string().regex(timeRegex).optional(),
    endTime: z.string().regex(timeRegex).optional(),
    status: z.enum(['tentative', 'accepted', 'rejected']),
    place: z.enum(['remote', 'offline', 'unset']),
    locationMemo: z.string().optional(),
    url: z
      .string()
      .optional()
      .refine(
        (v) => !v || /^https?:\/\/.+/.test(v),
        'URLはhttp/httpsで始めてください'
      ),
    memo: z.string().optional(),
    rejectedAt: z.string().optional(),
    createdAt: z.string(),
    updatedAt: z.string(),
  })
  .refine((d) => d.endDate >= d.startDate, {
    message: '終了日は開始日以降にしてください',
    path: ['endDate'],
  })
  .refine((d) => d.isAllDay || !!d.startTime, {
    message: '開始時刻を入力してください',
    path: ['startTime'],
  })
  .refine((d) => d.isAllDay || !!d.endTime, {
    message: '終了時刻を入力してください',
    path: ['endTime'],
  })
  .refine(
    (d) => d.isAllDay || !d.startTime || !d.endTime || d.endTime > d.startTime,
    { message: '終了時刻は開始時刻より後にしてください', path: ['endTime'] }
  )

const colorRegex2 = /^#[0-9a-fA-F]{6}$/

export const AppSettingsSchema = z.object({
  weekStartsOn: z.enum(['sunday', 'monday']),
  calendarFilter: z.enum(['all', 'tentative', 'accepted']),
  defaultTentativeColor: z.string().regex(colorRegex2).default('#3b82f6'),
  defaultAcceptedColor: z.string().regex(colorRegex2).default('#22c55e'),
  confirmOnReject: z.boolean().default(true),
  confirmOnDelete: z.boolean().default(true),
})

export const AppDataSchema = z.object({
  schemaVersion: z.number(),
  events: z.array(CalendarEventSchema),
  settings: AppSettingsSchema,
  updatedAt: z.string(),
})

export type EventFormValues = {
  companyName: string
  color: string
  startDate: string
  endDate: string
  isAllDay: boolean
  startTime: string
  endTime: string
  status: 'tentative' | 'accepted'
  place: 'remote' | 'offline' | 'unset'
  locationMemo: string
  url: string
  memo: string
}
