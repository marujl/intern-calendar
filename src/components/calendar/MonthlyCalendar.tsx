import { useState, useRef, useCallback, useMemo } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { format, isSameMonth, isToday, addMonths, subMonths } from 'date-fns'
import { ja } from 'date-fns/locale'
import { getCalendarWeeks, toDateString } from '../../utils/date'
import { EventBar } from './EventBar'
import type { CalendarEvent, OverlapInfo, CalendarFilter } from '../../types'

interface MonthlyCalendarProps {
  events: CalendarEvent[]
  overlaps: OverlapInfo[]
  filter: CalendarFilter
  weekStartsOn: 'sunday' | 'monday'
  onRangeSelect: (start: string, end: string) => void
  onEventClick: (event: CalendarEvent) => void
}

const MAX_BARS = 3

export function MonthlyCalendar({
  events, overlaps, filter, weekStartsOn, onRangeSelect, onEventClick,
}: MonthlyCalendarProps) {
  const [current, setCurrent] = useState(() => new Date())
  const [dragStart, setDragStart] = useState<string | null>(null)
  const [dragEnd, setDragEnd] = useState<string | null>(null)
  const dragging = useRef(false)

  const year = current.getFullYear()
  const month = current.getMonth()
  const weekStart = weekStartsOn === 'monday' ? 1 : 0

  const weeks = useMemo(() => getCalendarWeeks(year, month, weekStart as 0 | 1), [year, month, weekStart])

  const visible = useMemo(() => events.filter(e => {
    if (e.status === 'rejected') return false
    if (filter === 'tentative' && e.status !== 'tentative') return false
    if (filter === 'accepted' && e.status !== 'accepted') return false
    return true
  }), [events, filter])

  const dayNames = weekStart === 1
    ? ['月', '火', '水', '木', '金', '土', '日']
    : ['日', '月', '火', '水', '木', '金', '土']

  const selMin = dragStart && dragEnd ? (dragStart < dragEnd ? dragStart : dragEnd) : dragStart
  const selMax = dragStart && dragEnd ? (dragStart > dragEnd ? dragStart : dragEnd) : dragStart

  function inDragRange(d: string) {
    if (!selMin || !selMax) return false
    return d >= selMin && d <= selMax
  }

  function getBarsForDay(date: Date) {
    const d = toDateString(date)
    const dayOfWeek = date.getDay()
    const isWeekStart = weekStart === 1 ? dayOfWeek === 1 : dayOfWeek === 0
    const isWeekEnd = weekStart === 1 ? dayOfWeek === 0 : dayOfWeek === 6

    return visible
      .filter(e => e.startDate <= d && e.endDate >= d)
      .map(e => {
        let pos: 'start' | 'middle' | 'end' | 'single'
        if (e.startDate === e.endDate) {
          pos = 'single'
        } else if (e.startDate === d || isWeekStart) {
          // start of span OR start of new week row → begin a new bar segment
          if (e.endDate === d || isWeekEnd) pos = 'single'
          else pos = 'start'
        } else if (e.endDate === d || isWeekEnd) {
          pos = 'end'
        } else {
          pos = 'middle'
        }
        return { event: e, pos }
      })
  }

  const handleMouseDown = useCallback((d: string) => {
    dragging.current = true
    setDragStart(d)
    setDragEnd(d)
  }, [])

  const handleMouseEnter = useCallback((d: string) => {
    if (dragging.current) setDragEnd(d)
  }, [])

  const handleMouseUp = useCallback((d: string) => {
    if (!dragging.current) return
    dragging.current = false
    const start = dragStart ?? d
    const [s, e] = start <= d ? [start, d] : [d, start]
    setDragStart(null)
    setDragEnd(null)
    onRangeSelect(s, e)
  }, [dragStart, onRangeSelect])

  const handleGridMouseLeave = useCallback(() => {
    if (dragging.current) {
      dragging.current = false
      setDragStart(null)
      setDragEnd(null)
    }
  }, [])

  return (
    <div className="flex flex-col h-full select-none">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-3 border-b bg-white shrink-0">
        <button type="button" onClick={() => setCurrent(subMonths(current, 1))}
          className="p-2 rounded-lg hover:bg-gray-100" aria-label="前月">
          <ChevronLeft size={18} className="text-gray-600" />
        </button>
        <div className="flex items-center gap-3">
          <h2 className="text-lg font-semibold text-gray-900">
            {format(current, 'yyyy年M月', { locale: ja })}
          </h2>
          <button type="button" onClick={() => setCurrent(new Date())}
            className="text-xs text-blue-600 hover:text-blue-700 border border-blue-200 px-2.5 py-1 rounded-full hover:bg-blue-50">
            今月
          </button>
        </div>
        <button type="button" onClick={() => setCurrent(addMonths(current, 1))}
          className="p-2 rounded-lg hover:bg-gray-100" aria-label="次月">
          <ChevronRight size={18} className="text-gray-600" />
        </button>
      </div>

      {/* Day names */}
      <div className="grid grid-cols-7 border-b bg-gray-50 shrink-0">
        {dayNames.map((d, i) => {
          const idx = weekStart === 1 ? (i + 1) % 7 : i
          return (
            <div key={d} className={`text-center text-xs py-2 font-medium ${
              idx === 0 ? 'text-red-500' : idx === 6 ? 'text-blue-500' : 'text-gray-500'
            }`}>
              {d}
            </div>
          )
        })}
      </div>

      {/* Grid — fills remaining height, weeks share space equally */}
      <div
        className="flex-1 grid overflow-hidden"
        style={{ gridTemplateRows: `repeat(${weeks.length}, 1fr)` }}
        onMouseLeave={handleGridMouseLeave}
      >
        {weeks.map((week, wi) => (
          <div key={wi} className="grid grid-cols-7 border-b last:border-b-0">
            {week.map((date, di) => {
              const d = toDateString(date)
              const inMonth = isSameMonth(date, current)
              const today = isToday(date)
              const dayOfWeek = weekStart === 1 ? (di + 1) % 7 : di
              const isSun = dayOfWeek === 0
              const isSat = dayOfWeek === 6
              const bars = getBarsForDay(date)
              const overflow = bars.length - MAX_BARS
              const inSel = inDragRange(d)

              return (
                <div
                  key={d}
                  className={`border-r last:border-r-0 flex flex-col overflow-hidden cursor-pointer transition-colors ${
                    inSel ? 'bg-blue-50' : !inMonth ? 'bg-gray-50/60' : 'bg-white hover:bg-gray-50/80'
                  }`}
                  onMouseDown={() => handleMouseDown(d)}
                  onMouseEnter={() => handleMouseEnter(d)}
                  onMouseUp={() => handleMouseUp(d)}
                >
                  {/* Date number — has its own padding */}
                  <div className="px-1.5 pt-1 pb-0.5">
                    <span className={`inline-flex w-6 h-6 text-xs rounded-full items-center justify-center font-medium pointer-events-none ${
                      today ? 'bg-blue-600 text-white'
                      : isSun ? inMonth ? 'text-red-500' : 'text-red-300'
                      : isSat ? inMonth ? 'text-blue-500' : 'text-blue-300'
                      : inMonth ? 'text-gray-800' : 'text-gray-400'
                    }`}>
                      {date.getDate()}
                    </span>
                  </div>

                  {/* Event bars — NO horizontal padding so multi-day bars connect */}
                  <div className="flex flex-col gap-px pb-1 pointer-events-none">
                    {bars.slice(0, MAX_BARS).map(({ event, pos }) => (
                      // Wrapper adds horizontal padding only for single/start/end
                      <div
                        key={`${event.id}-${d}`}
                        style={{
                          paddingLeft: pos === 'middle' || pos === 'end' ? 0 : '2px',
                          paddingRight: pos === 'middle' || pos === 'start' ? 0 : '2px',
                        }}
                        className="pointer-events-auto"
                      >
                        <EventBar
                          event={event}
                          allOverlaps={overlaps}
                          position={pos}
                          onClick={e => { e.stopPropagation(); onEventClick(event) }}
                        />
                      </div>
                    ))}
                    {overflow > 0 && (
                      <span className="text-[10px] text-gray-400 px-1.5">他{overflow}件</span>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        ))}
      </div>
    </div>
  )
}
