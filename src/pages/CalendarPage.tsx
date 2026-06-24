import { useState } from 'react'
import { Filter } from 'lucide-react'
import { MonthlyCalendar } from '../components/calendar/MonthlyCalendar'
import { EventDetail } from '../components/calendar/EventDetail'
import { Modal } from '../components/modals/Modal'
import { EventForm } from '../components/forms/EventForm'
import { useApp } from '../hooks/AppContext'
import type { CalendarEvent, CalendarFilter } from '../types'

export function CalendarPage() {
  const { events, overlaps, settings, addEvent, updateEvent, removeEvent, rejectEvent, acceptEvent } = useApp()

  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null)
  const [formRange, setFormRange] = useState<{ start: string; end: string } | null>(null)
  const [editTarget, setEditTarget] = useState<CalendarEvent | null>(null)
  const [filter, setFilter] = useState<CalendarFilter>(settings.calendarFilter)

  function handleRangeSelect(start: string, end: string) {
    setSelectedEvent(null)
    setFormRange({ start, end })
  }

  async function handleAdd(data: Omit<CalendarEvent, 'id' | 'createdAt' | 'updatedAt'>) {
    await addEvent(data)
    setFormRange(null)
  }

  async function handleEdit(data: Omit<CalendarEvent, 'id' | 'createdAt' | 'updatedAt'>) {
    if (!editTarget) return
    await updateEvent(editTarget.id, data)
    setEditTarget(null)
    setSelectedEvent(null)
  }

  const filterOptions: { value: CalendarFilter; label: string }[] = [
    { value: 'all', label: 'すべて' },
    { value: 'tentative', label: '仮のみ' },
    { value: 'accepted', label: '確定のみ' },
  ]

  return (
    <div className="flex flex-col h-full relative">
      {/* Filter toolbar */}
      <div className="flex items-center gap-2 px-4 py-2 border-b bg-white shrink-0 justify-end">
        <Filter size={13} className="text-gray-400" />
        <div className="flex rounded-lg border border-gray-200 overflow-hidden text-xs">
          {filterOptions.map(opt => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setFilter(opt.value)}
              className={`px-3 py-1.5 transition-colors ${filter === opt.value ? 'bg-blue-600 text-white' : 'text-gray-600 hover:bg-gray-50'}`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Calendar */}
      <div className={`flex-1 overflow-hidden transition-all ${selectedEvent ? 'mr-72' : ''}`}>
        <MonthlyCalendar
          events={events}
          overlaps={overlaps}
          filter={filter}
          weekStartsOn={settings.weekStartsOn}
          onRangeSelect={handleRangeSelect}
          onEventClick={ev => { setFormRange(null); setSelectedEvent(ev) }}
        />
      </div>

      {/* Detail panel */}
      {selectedEvent && (
        <EventDetail
          event={selectedEvent}
          allEvents={events}
          allOverlaps={overlaps}
          confirmOnReject={settings.confirmOnReject}
          confirmOnDelete={settings.confirmOnDelete}
          onClose={() => setSelectedEvent(null)}
          onEdit={() => { setEditTarget(selectedEvent); setSelectedEvent(null) }}
          onAccept={() => acceptEvent(selectedEvent.id)}
          onReject={() => rejectEvent(selectedEvent.id)}
          onDelete={() => removeEvent(selectedEvent.id)}
        />
      )}

      {/* Add form modal */}
      {formRange && (
        <Modal title="予定を追加" onClose={() => setFormRange(null)}>
          <EventForm
            initialStartDate={formRange.start}
            initialEndDate={formRange.end}
            defaultTentativeColor={settings.defaultTentativeColor}
            defaultAcceptedColor={settings.defaultAcceptedColor}
            onSubmit={handleAdd}
            onCancel={() => setFormRange(null)}
          />
        </Modal>
      )}

      {/* Edit form modal */}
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
    </div>
  )
}
