import { useState } from 'react'
import { RotateCcw, CheckCircle, Trash2 } from 'lucide-react'
import { useApp } from '../hooks/AppContext'
import { ConfirmDialog } from '../components/modals/ConfirmDialog'
import { formatDisplay } from '../utils/date'
import type { CalendarEvent } from '../types'

export function RejectedHistoryPage() {
  const { events, settings, restoreEvent, acceptEvent, removeEvent } = useApp()
  const [deleteTarget, setDeleteTarget] = useState<CalendarEvent | null>(null)

  const rejected = events
    .filter(e => e.status === 'rejected')
    .sort((a, b) => (b.rejectedAt ?? '').localeCompare(a.rejectedAt ?? ''))

  return (
    <div className="flex flex-col h-full">
      <div className="px-4 py-3 border-b bg-white shrink-0">
        <h2 className="text-sm font-semibold text-gray-800">不合格履歴</h2>
        <p className="text-xs text-gray-400 mt-0.5">{rejected.length}件</p>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-2">
        {rejected.length === 0 && (
          <p className="text-sm text-gray-400 text-center pt-10">不合格の履歴はありません</p>
        )}
        {rejected.map(ev => (
          <div key={ev.id} className="bg-white border rounded-xl p-3.5 shadow-sm opacity-70">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-2.5 min-w-0">
                <div className="w-2.5 h-2.5 rounded-full shrink-0 mt-1 opacity-50" style={{ backgroundColor: ev.color }} />
                <div className="min-w-0">
                  <p className="font-medium text-gray-700 text-sm truncate">{ev.companyName}</p>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {formatDisplay(ev.startDate)}
                    {ev.startDate !== ev.endDate && <> 〜 {formatDisplay(ev.endDate)}</>}
                  </p>
                  {ev.rejectedAt && (
                    <p className="text-xs text-gray-400 mt-0.5">
                      不合格: {new Date(ev.rejectedAt).toLocaleString('ja-JP')}
                    </p>
                  )}
                  {ev.memo && <p className="text-xs text-gray-400 mt-1 truncate">{ev.memo}</p>}
                </div>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button type="button" onClick={() => restoreEvent(ev.id)}
                  className="p-1.5 text-gray-400 hover:text-blue-600 rounded" title="仮押さえに戻す" aria-label="仮押さえに戻す">
                  <RotateCcw size={14} />
                </button>
                <button type="button" onClick={() => acceptEvent(ev.id)}
                  className="p-1.5 text-gray-400 hover:text-green-600 rounded" title="確定にする" aria-label="確定にする">
                  <CheckCircle size={14} />
                </button>
                <button type="button" onClick={async () => {
                    if (settings.confirmOnDelete) { setDeleteTarget(ev) }
                    else { await removeEvent(ev.id) }
                  }}
                  className="p-1.5 text-gray-400 hover:text-red-600 rounded" aria-label="完全削除">
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {deleteTarget && (
        <ConfirmDialog
          title="完全削除しますか？"
          message={`「${deleteTarget.companyName}」を完全に削除します。元に戻せません。`}
          confirmLabel="完全削除"
          danger
          onConfirm={async () => { await removeEvent(deleteTarget.id); setDeleteTarget(null) }}
          onCancel={() => setDeleteTarget(null)}
        />
      )}
    </div>
  )
}
