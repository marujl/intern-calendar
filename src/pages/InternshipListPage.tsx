import { useState, useMemo } from 'react'
import { Search, Pencil, Trash2, AlertTriangle, ExternalLink } from 'lucide-react'
import { useApp } from '../hooks/AppContext'
import { Modal } from '../components/modals/Modal'
import { ConfirmDialog } from '../components/modals/ConfirmDialog'
import { EventForm } from '../components/forms/EventForm'
import type { CalendarEvent } from '../types'
import { PLACE_LABELS } from '../types'
import { formatDisplayShort } from '../utils/date'
import { hasOverlap } from '../utils/overlap'

export function InternshipListPage() {
  const { events, overlaps, settings, updateEvent, removeEvent } = useApp()
  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState<'all' | 'tentative' | 'accepted' | 'overlap'>('all')
  const [editTarget, setEditTarget] = useState<CalendarEvent | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<CalendarEvent | null>(null)

  const activeEvents = useMemo(() =>
    events.filter(e => e.status !== 'rejected')
  , [events])

  const filtered = useMemo(() => {
    return activeEvents.filter(e => {
      const q = search.toLowerCase()
      if (q && !e.companyName.toLowerCase().includes(q)) return false
      if (filterStatus === 'tentative' && e.status !== 'tentative') return false
      if (filterStatus === 'accepted' && e.status !== 'accepted') return false
      if (filterStatus === 'overlap' && !hasOverlap(e.id, overlaps)) return false
      return true
    }).sort((a, b) => a.startDate.localeCompare(b.startDate))
  }, [activeEvents, overlaps, search, filterStatus])

  const safeUrl = (url?: string) => {
    if (!url) return null
    try { const u = new URL(url); return ['http:', 'https:'].includes(u.protocol) ? url : null } catch { return null }
  }

  async function handleEdit(data: Omit<CalendarEvent, 'id' | 'createdAt' | 'updatedAt'>) {
    if (!editTarget) return
    await updateEvent(editTarget.id, data)
    setEditTarget(null)
  }

  return (
    <div className="flex flex-col h-full">
      <div className="px-4 py-3 border-b bg-white shrink-0 space-y-2">
        <div className="flex items-center gap-2 flex-wrap">
          <div className="relative flex-1 min-w-48 max-w-xs">
            <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="企業名で検索"
              className="w-full pl-8 pr-3 py-1.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div className="flex rounded-lg border border-gray-200 overflow-hidden text-xs">
            {([['all','すべて'],['tentative','仮'],['accepted','確定'],['overlap','重複']] as const).map(([v, l]) => (
              <button key={v} type="button" onClick={() => setFilterStatus(v)}
                className={`px-3 py-1.5 ${filterStatus === v ? 'bg-blue-600 text-white' : 'text-gray-600 hover:bg-gray-50'}`}>{l}</button>
            ))}
          </div>
        </div>
        <p className="text-xs text-gray-400">{filtered.length}件</p>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-2">
        {filtered.length === 0 && (
          <p className="text-sm text-gray-400 text-center pt-10">該当する予定がありません</p>
        )}
        {filtered.map(ev => {
          const overlap = hasOverlap(ev.id, overlaps)
          const url = safeUrl(ev.url)
          return (
            <div key={ev.id} className="bg-white border rounded-xl p-3.5 shadow-sm">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-2.5 min-w-0">
                  <div className="w-2.5 h-2.5 rounded-full shrink-0 mt-1" style={{ backgroundColor: ev.color }} />
                  <div className="min-w-0">
                    <p className="font-medium text-gray-900 text-sm truncate">{ev.companyName}</p>
                    <p className="text-xs text-gray-500 mt-0.5">
                      {formatDisplayShort(ev.startDate)}
                      {ev.startDate !== ev.endDate && ` 〜 ${formatDisplayShort(ev.endDate)}`}
                      {!ev.isAllDay && ev.startTime && ` ${ev.startTime}〜${ev.endTime}`}
                    </p>
                    <div className="flex flex-wrap gap-1 mt-1.5">
                      <span className={`text-[11px] px-1.5 py-0.5 rounded border ${
                        ev.status === 'accepted'
                          ? 'bg-green-50 text-green-700 border-green-200'
                          : 'bg-blue-50 text-blue-600 border-blue-200 border-dashed'
                      }`}>
                        {ev.status === 'accepted' ? '確定' : '仮'}
                      </span>
                      {ev.place !== 'unset' && (
                        <span className="text-[11px] bg-gray-100 text-gray-600 px-1.5 py-0.5 rounded">{PLACE_LABELS[ev.place]}</span>
                      )}
                      {overlap && (
                        <span className="text-[11px] bg-red-50 text-red-600 px-1.5 py-0.5 rounded flex items-center gap-0.5">
                          <AlertTriangle size={9} /> 重複
                        </span>
                      )}
                    </div>
                    {ev.memo && <p className="text-xs text-gray-400 mt-1 truncate">{ev.memo}</p>}
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  {url && (
                    <a href={url} target="_blank" rel="noopener noreferrer" className="p-1.5 text-gray-400 hover:text-blue-600 rounded" aria-label="採用ページ">
                      <ExternalLink size={13} />
                    </a>
                  )}
                  <button type="button" onClick={() => setEditTarget(ev)} className="p-1.5 text-gray-400 hover:text-gray-600 rounded" aria-label="編集">
                    <Pencil size={13} />
                  </button>
                  <button type="button" onClick={async () => {
                      if (settings.confirmOnDelete) { setDeleteTarget(ev) }
                      else { await removeEvent(ev.id) }
                    }} className="p-1.5 text-gray-400 hover:text-red-600 rounded" aria-label="削除">
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {editTarget && (
        <Modal title="予定を編集" onClose={() => setEditTarget(null)}>
          <EventForm
            initialStartDate={editTarget.startDate}
            initialEndDate={editTarget.endDate}
            initial={editTarget}
            defaultTentativeColor={settings.defaultTentativeColor}
            defaultAcceptedColor={settings.defaultAcceptedColor}
            onSubmit={handleEdit}
            onCancel={() => setEditTarget(null)}
          />
        </Modal>
      )}

      {deleteTarget && (
        <ConfirmDialog
          title="削除しますか？"
          message={`「${deleteTarget.companyName}」の予定を削除します。元に戻せません。`}
          confirmLabel="削除"
          danger
          onConfirm={async () => { await removeEvent(deleteTarget.id); setDeleteTarget(null) }}
          onCancel={() => setDeleteTarget(null)}
        />
      )}
    </div>
  )
}
