import { CalendarDays, List, XCircle, Settings } from 'lucide-react'

export type Page = 'calendar' | 'list' | 'rejected' | 'settings'

interface SidebarProps {
  current: Page
  onChange: (page: Page) => void
}

const navItems: { id: Page; label: string; Icon: typeof CalendarDays }[] = [
  { id: 'calendar', label: 'カレンダー', Icon: CalendarDays },
  { id: 'list', label: '一覧', Icon: List },
  { id: 'rejected', label: '不合格', Icon: XCircle },
  { id: 'settings', label: '設定', Icon: Settings },
]

export function Sidebar({ current, onChange }: SidebarProps) {
  return (
    <aside className="w-16 border-r bg-gray-50 flex flex-col items-center py-3 gap-1 shrink-0">
      {navItems.map(({ id, label, Icon }) => (
        <button
          key={id}
          type="button"
          onClick={() => onChange(id)}
          className={`flex flex-col items-center gap-1 w-full px-1 py-2.5 rounded-lg transition-colors ${
            current === id
              ? 'bg-blue-100 text-blue-700'
              : 'text-gray-500 hover:bg-gray-100 hover:text-gray-700'
          }`}
        >
          <Icon size={18} />
          <span className="text-[10px] leading-none">{label}</span>
        </button>
      ))}
    </aside>
  )
}
