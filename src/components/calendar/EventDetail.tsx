import { useState } from 'react'
import { X, CheckCircle, XCircle, Pencil, Trash2, ExternalLink, AlertTriangle, MapPin, Clock } from 'lucide-react'
import type { CalendarEvent, OverlapInfo } from '../../types'
import { PLACE_LABELS } from '../../types'
import { formatDisplay } from '../../utils/date'
import { getEventOverlaps, getMaxSeverity } from '../../utils/overlap'
import { ConfirmDialog } from '../modals/ConfirmDialog'

interface EventDetailProps {
  event: CalendarEvent
  allEvents: CalendarEvent[]
  allOverlaps: OverlapInfo[]
  confirmOnReject: boolean
  confirmOnDelete: boolean
  onClose: () => void
  onEdit: () => void
  onAccept: () => Promise<void>
  onReject: () => Promise<void>
  onDelete: () => Promise<void>
}

export function EventDetail({ event, allEvents, allOverlaps, confirmOnReject, confirmOnDelete, onClose, onEdit, onAccept, onReject, onDelete }: EventDetailProps) {
  const [confirmMode, setConfirmMode] = useState<'reject' | 'delete' | null>(null)

  const myOverlaps = getEventOverlaps(event.id, allOverlaps)
  const severity = getMaxSeverity(myOverlaps)

  const overlappingEvents = myOverlaps.map(o => allEvents.find(e => e.id === o.otherEventId)).filter(Boolean) as CalendarEvent[]

  const safeUrl = (() => {
    if (!event.url) return null
    try {
      const u = new URL(event.url)
      return ['http:', 'https:'].includes(u.protocol) ? event.url : null
    } catch { return null }
  })()

  return (
    <>
      <div className="fixed inset-y-0 right-0 w-72 bg-white border-l shadow-xl z-40 flex flex-col">
        {/* Color stripe + header */}
        <div className="flex items-start justify-between px-4 py-3 border-b" style={{ borderLeftColor: event.color, borderLeftWidth: 4 }}>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 mb-0.5">
              <span className={`text-xs px-2 py-0.5 rounded-full font-medium border ${
                event.status === 'accepted'
                  ? 'bg-green-100 text-green-700 border-green-300'
                  : 'bg-blue-50 text-blue-600 border-blue-200 border-dashed'
              }`}>
                {event.status === 'accepted' ? '確定' : '仮押さえ'}
              </span>
            </div>
            <p className="font-semibold text-gray-900 text-base truncate">{event.companyName}</p>
          </div>
          <button type="button" onClick={onClose} className="ml-2 text-gray-400 hover:text-gray-600 shrink-0 p-1" aria-label="閉じる">
            <X size={16} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-4 text-sm">
          {/* Date */}
          <div>
            <p className="text-xs text-gray-400 mb-0.5">日程</p>
            <p className="text-gray-800">
              {formatDisplay(event.startDate)}
              {event.startDate !== event.endDate && <> 〜 {formatDisplay(event.endDate)}</>}
            </p>
          </div>

          {/* Time */}
          {!event.isAllDay && event.startTime && event.endTime && (
            <div className="flex items-center gap-1.5">
              <Clock size={13} className="text-gray-400" />
              <span className="text-gray-800">{event.startTime} 〜 {event.endTime}</span>
            </div>
          )}

          {/* Place */}
          {event.place !== 'unset' && (
            <div>
              <div className="flex items-center gap-1.5 mb-0.5">
                <MapPin size={13} className="text-gray-400" />
                <span className="text-gray-800">{PLACE_LABELS[event.place]}</span>
              </div>
              {event.locationMemo && <p className="text-gray-600 text-xs pl-5">{event.locationMemo}</p>}
            </div>
          )}

          {/* Memo */}
          {event.memo && (
            <div>
              <p className="text-xs text-gray-400 mb-0.5">メモ</p>
              <p className="text-gray-700 whitespace-pre-wrap">{event.memo}</p>
            </div>
          )}

          {/* URL */}
          {safeUrl && (
            <a href={safeUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-blue-600 hover:underline text-xs">
              <ExternalLink size={12} />
              採用ページを開く
            </a>
          )}

          {/* Overlap */}
          {severity && overlappingEvents.length > 0 && (
            <div className={`rounded-lg p-3 text-xs border ${
              severity === 'critical' ? 'bg-red-50 border-red-200 text-red-700'
              : severity === 'warning' ? 'bg-orange-50 border-orange-200 text-orange-700'
              : 'bg-yellow-50 border-yellow-200 text-yellow-700'
            }`}>
              <div className="flex items-center gap-1 font-medium mb-1">
                <AlertTriangle size={12} />
                {severity === 'critical' ? '日程が重複（両方確定）' : '日程が重複'}
              </div>
              {overlappingEvents.map(e => (
                <p key={e.id}>・{e.companyName} {e.status === 'accepted' ? '（確定）' : '（仮）'}</p>
              ))}
            </div>
          )}
        </div>

        {/* Actions */}
        {event.status !== 'rejected' && (
          <div className="border-t p-4 space-y-2">
            {event.status === 'tentative' && (
              <div className="grid grid-cols-2 gap-2">
                <button type="button" onClick={onAccept}
                  className="flex items-center justify-center gap-1 text-sm py-2 rounded-lg bg-green-600 text-white hover:bg-green-700">
                  <CheckCircle size={14} /> 確定
                </button>
                <button type="button" onClick={async () => {
                    if (confirmOnReject) { setConfirmMode('reject') }
                    else { await onReject(); onClose() }
                  }}
                  className="flex items-center justify-center gap-1 text-sm py-2 rounded-lg bg-gray-500 text-white hover:bg-gray-600">
                  <XCircle size={14} /> 不合格
                </button>
              </div>
            )}
            <div className="grid grid-cols-2 gap-2">
              <button type="button" onClick={onEdit}
                className="flex items-center justify-center gap-1 text-sm py-1.5 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50">
                <Pencil size={13} /> 編集
              </button>
              <button type="button" onClick={async () => {
                  if (confirmOnDelete) { setConfirmMode('delete') }
                  else { await onDelete(); onClose() }
                }}
                className="flex items-center justify-center gap-1 text-sm py-1.5 rounded-lg border border-red-200 text-red-600 hover:bg-red-50">
                <Trash2 size={13} /> 削除
              </button>
            </div>
          </div>
        )}
      </div>

      {confirmMode === 'reject' && (
        <ConfirmDialog
          title="不合格にしますか？"
          message="カレンダーから消えます。不合格履歴から復元できます。"
          confirmLabel="不合格にする"
          onConfirm={async () => { await onReject(); setConfirmMode(null); onClose() }}
          onCancel={() => setConfirmMode(null)}
        />
      )}
      {confirmMode === 'delete' && (
        <ConfirmDialog
          title="削除しますか？"
          message="この予定を削除します。元に戻せません。"
          confirmLabel="削除"
          danger
          onConfirm={async () => { await onDelete(); setConfirmMode(null); onClose() }}
          onCancel={() => setConfirmMode(null)}
        />
      )}
    </>
  )
}
