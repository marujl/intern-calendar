import {
  format,
  parse,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  eachWeekOfInterval,
  isSameMonth,
  isSameDay,
  isToday,
  addMonths,
  subMonths,
  parseISO,
} from 'date-fns'
import { ja } from 'date-fns/locale'

export {
  format,
  parse,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  eachWeekOfInterval,
  isSameMonth,
  isSameDay,
  isToday,
  addMonths,
  subMonths,
  parseISO,
  ja,
}

export function toDateString(date: Date): string {
  return format(date, 'yyyy-MM-dd')
}

export function fromDateString(str: string): Date {
  return parseISO(str)
}

export function formatDisplay(str: string): string {
  return format(parseISO(str), 'yyyy年M月d日(EEE)', { locale: ja })
}

export function formatDisplayShort(str: string): string {
  return format(parseISO(str), 'M/d', { locale: ja })
}

export function getCalendarWeeks(
  year: number,
  month: number,
  weekStartsOn: 0 | 1
): Date[][] {
  const start = startOfMonth(new Date(year, month))
  const end = endOfMonth(new Date(year, month))
  const calStart = startOfWeek(start, { weekStartsOn })
  const calEnd = endOfWeek(end, { weekStartsOn })

  const weeks: Date[][] = []
  const days = eachDayOfInterval({ start: calStart, end: calEnd })
  for (let i = 0; i < days.length; i += 7) {
    weeks.push(days.slice(i, i + 7))
  }
  return weeks
}

export function nowISO(): string {
  return new Date().toISOString()
}
