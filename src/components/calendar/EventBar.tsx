import { AlertTriangle } from 'lucide-react'
import type { CalendarEvent, OverlapInfo } from '../../types'
import { getContrastColor, hexWithOpacity } from '../../utils/color'
import { getEventOverlaps, getMaxSeverity } from '../../utils/overlap'

interface EventBarProps {
  event: CalendarEvent
  allOverlaps: OverlapInfo[]
  position: 'start' | 'middle' | 'end' | 'single'
  onClick: (e: React.MouseEvent) => void
}

export function EventBar({ event, allOverlaps, position, onClick }: EventBarProps) {
  const isAccepted = event.status === 'accepted'
  const myOverlaps = getEventOverlaps(event.id, allOverlaps)
  const severity = getMaxSeverity(myOverlaps)

  const bg = isAccepted ? event.color : hexWithOpacity(event.color, 0.25)
  const textColor = isAccepted ? getContrastColor(event.color) : '#374151'
  const borderColor = isAccepted ? event.color : hexWithOpacity(event.color, 0.6)

  // Rounding: only on the edges of the multi-day span
  const borderRadius =
    position === 'single' ? '4px'
    : position === 'start' ? '4px 0 0 4px'
    : position === 'end' ? '0 4px 4px 0'
    : '0'

  // Border: dashed for tentative, solid for accepted
  const borderStyle = isAccepted ? 'solid' : 'dashed'

  // Show label only at the start of a span
  const showLabel = position === 'single' || position === 'start'

  return (
    <button
      type="button"
      onMouseDown={e => e.stopPropagation()}
      onClick={onClick}
      className="flex items-center gap-0.5 text-xs h-5 w-full overflow-hidden leading-none hover:brightness-95 active:brightness-90 transition-all"
      style={{
        backgroundColor: bg,
        color: textColor,
        borderStyle,
        borderColor,
        borderWidth: '1.5px',
        borderLeftWidth: position === 'middle' || position === 'end' ? 0 : '1.5px',
        borderRightWidth: position === 'middle' || position === 'start' ? 0 : '1.5px',
        borderRadius,
        paddingLeft: showLabel ? '4px' : '0',
        paddingRight: position === 'single' || position === 'end' ? '4px' : '0',
      }}
      title={event.companyName}
    >
      <span
        className="shrink-0 text-[9px] font-bold px-0.5 rounded leading-tight"
        style={{ backgroundColor: isAccepted ? 'rgba(255,255,255,0.25)' : 'rgba(0,0,0,0.08)' }}
      >
        {isAccepted ? '確定' : '仮'}
      </span>
      {showLabel && (
        <span className="truncate ml-0.5">{event.companyName}</span>
      )}
      {severity && showLabel && (
        <AlertTriangle size={9} className={`shrink-0 ml-auto mr-0.5 ${
          severity === 'critical' ? 'text-red-600' : severity === 'warning' ? 'text-orange-500' : 'text-yellow-500'
        }`} />
      )}
    </button>
  )
}
