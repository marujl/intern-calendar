import { useState } from 'react'
import { Clock, MapPin, Check } from 'lucide-react'
import type { CalendarEvent, PlaceType } from '../../types'
import { PRESET_COLORS } from '../../types'
import { getContrastColor } from '../../utils/color'
import { formatDisplay } from '../../utils/date'

interface EventFormProps {
  initialStartDate: string
  initialEndDate: string
  initial?: CalendarEvent
  defaultTentativeColor: string
  defaultAcceptedColor: string
  onSubmit: (data: Omit<CalendarEvent, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>
  onCancel: () => void
}

export function EventForm({
  initialStartDate, initialEndDate, initial,
  defaultTentativeColor, defaultAcceptedColor,
  onSubmit, onCancel,
}: EventFormProps) {
  const isEdit = !!initial

  const [companyName, setCompanyName] = useState(initial?.companyName ?? '')
  const [status, setStatus] = useState<'tentative' | 'accepted'>(
    initial?.status === 'accepted' ? 'accepted' : 'tentative'
  )
  // color follows status default for new events until user picks manually
  const [color, setColor] = useState(
    initial?.color ?? (status === 'tentative' ? defaultTentativeColor : defaultAcceptedColor)
  )
  const [colorPicked, setColorPicked] = useState(isEdit)

  const [isAllDay, setIsAllDay] = useState(initial?.isAllDay ?? true)
  const [startTime, setStartTime] = useState(initial?.startTime ?? '10:00')
  const [endTime, setEndTime] = useState(initial?.endTime ?? '18:00')

  const [place, setPlace] = useState<PlaceType>(initial?.place ?? 'unset')
  const [locationMemo, setLocationMemo] = useState(initial?.locationMemo ?? '')
  const [url, setUrl] = useState(initial?.url ?? '')
  const [memo, setMemo] = useState(initial?.memo ?? '')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const startDate = initial?.startDate ?? initialStartDate
  const endDate = initial?.endDate ?? initialEndDate

  function handleStatusChange(s: 'tentative' | 'accepted') {
    setStatus(s)
    // auto-update color if user hasn't manually picked one
    if (!colorPicked) {
      setColor(s === 'accepted' ? defaultAcceptedColor : defaultTentativeColor)
    }
  }

  function handleColorChange(c: string) {
    setColor(c)
    setColorPicked(true)
  }

  function handleAllDayChange(val: boolean) {
    setIsAllDay(val)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!companyName.trim()) { setError('企業名を入力してください'); return }
    if (!isAllDay && startTime >= endTime) { setError('終了時刻は開始時刻より後にしてください'); return }
    if (url && !/^https?:\/\/.+/.test(url)) { setError('URLはhttp/httpsで始めてください'); return }
    setError(null)
    setSubmitting(true)
    try {
      await onSubmit({
        companyName: companyName.trim(),
        color,
        startDate,
        endDate,
        isAllDay,
        startTime: isAllDay ? undefined : startTime,
        endTime: isAllDay ? undefined : endTime,
        status,
        place,
        locationMemo: locationMemo.trim() || undefined,
        url: url.trim() || undefined,
        memo: memo.trim() || undefined,
      })
    } finally {
      setSubmitting(false)
    }
  }

  const dateLabel = startDate === endDate
    ? formatDisplay(startDate)
    : `${formatDisplay(startDate)} 〜 ${formatDisplay(endDate)}`

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div className="space-y-4">

        {/* Company name */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">
            企業名 <span className="text-red-500">*</span>
          </label>
          <input
            autoFocus
            value={companyName}
            onChange={e => setCompanyName(e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Date (read-only) */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">日程</label>
          <div className="text-sm text-gray-800 bg-gray-50 rounded-lg px-3 py-2.5 border border-gray-200">
            {dateLabel}
          </div>
        </div>

        {/* Status toggle */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">状態</label>
          <div className="flex rounded-lg border border-gray-300 overflow-hidden w-fit">
            {(['tentative', 'accepted'] as const).map(s => (
              <button
                key={s}
                type="button"
                onClick={() => handleStatusChange(s)}
                className={`px-5 py-2 text-sm font-medium transition-colors ${
                  status === s
                    ? s === 'accepted' ? 'bg-green-600 text-white' : 'bg-blue-600 text-white'
                    : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                {s === 'tentative' ? '仮押さえ' : '確定'}
              </button>
            ))}
          </div>
        </div>

        {/* Time section */}
        <div className="rounded-xl border border-gray-200 overflow-hidden">
          <div className="flex items-center justify-between px-4 py-2.5 bg-gray-50">
            <div className="flex items-center gap-2">
              <Clock size={14} className="text-gray-500" />
              <span className="text-sm font-medium text-gray-700">終日</span>
            </div>
            <button
              type="button"
              onClick={() => handleAllDayChange(!isAllDay)}
              className={`relative w-10 h-5 rounded-full transition-colors ${isAllDay ? 'bg-blue-500' : 'bg-gray-300'}`}
              role="switch"
              aria-checked={isAllDay}
            >
              <span className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${isAllDay ? 'translate-x-5' : 'translate-x-0.5'}`} />
            </button>
          </div>

          <div className={`px-4 py-3 border-t border-gray-100 flex items-end gap-3 transition-opacity ${isAllDay ? 'opacity-30 pointer-events-none' : 'opacity-100'}`}>
            <div className="flex-1">
              <p className="text-xs text-gray-500 mb-1">開始</p>
              <input
                type="time"
                step={900}
                value={startTime}
                disabled={isAllDay}
                onChange={e => setStartTime(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-2 py-2.5 text-base font-mono text-center focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <span className="text-gray-400 pb-2.5 shrink-0">—</span>
            <div className="flex-1">
              <p className="text-xs text-gray-500 mb-1">終了</p>
              <input
                type="time"
                step={900}
                value={endTime}
                disabled={isAllDay}
                onChange={e => setEndTime(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-2 py-2.5 text-base font-mono text-center focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
        </div>

        {/* Place */}
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <MapPin size={14} className="text-gray-500" />
            <label className="text-sm font-medium text-gray-700">場所</label>
          </div>
          <div className="flex rounded-lg border border-gray-300 overflow-hidden w-fit mb-2">
            {(['unset', 'remote', 'offline'] as PlaceType[]).map(p => (
              <button
                key={p}
                type="button"
                onClick={() => setPlace(p)}
                className={`px-4 py-1.5 text-sm transition-colors ${
                  place === p ? 'bg-gray-700 text-white' : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                {p === 'unset' ? '未設定' : p === 'remote' ? 'リモート' : '対面'}
              </button>
            ))}
          </div>
          {place !== 'unset' && (
            <input
              value={locationMemo}
              onChange={e => setLocationMemo(e.target.value)}
              placeholder="場所メモ（任意）"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          )}
        </div>

        {/* Color */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">色</label>
          <div className="flex gap-2 flex-wrap">
            {PRESET_COLORS.map(c => (
              <button
                key={c}
                type="button"
                onClick={() => handleColorChange(c)}
                className="w-7 h-7 rounded-full flex items-center justify-center transition-transform hover:scale-110 border-2"
                style={{ backgroundColor: c, borderColor: color === c ? '#1f2937' : 'transparent' }}
                aria-label={c}
              >
                {color === c && (
                  <Check size={12} style={{ color: getContrastColor(c) === 'white' ? '#fff' : '#111' }} />
                )}
              </button>
            ))}
          </div>
        </div>

        {/* URL */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">URL（任意）</label>
          <input
            type="url"
            value={url}
            onChange={e => setUrl(e.target.value)}
            placeholder="https://..."
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Memo */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">メモ（任意）</label>
          <textarea
            value={memo}
            onChange={e => setMemo(e.target.value)}
            rows={2}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
          />
        </div>

        {error && <p className="text-sm text-red-600">{error}</p>}
      </div>

      <div className="flex gap-2 justify-end mt-5 pt-4 border-t">
        <button type="button" onClick={onCancel}
          className="px-4 py-2 text-sm rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50">
          キャンセル
        </button>
        <button type="submit" disabled={submitting}
          className="px-5 py-2 text-sm rounded-lg bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50 font-medium">
          {submitting ? '保存中...' : isEdit ? '更新' : '保存'}
        </button>
      </div>
    </form>
  )
}
