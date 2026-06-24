import { useState } from 'react'
import { AppProvider } from './hooks/AppContext'
import { Sidebar, type Page } from './components/layout/Sidebar'
import { CalendarPage } from './pages/CalendarPage'
import { InternshipListPage } from './pages/InternshipListPage'
import { RejectedHistoryPage } from './pages/RejectedHistoryPage'
import { SettingsPage } from './pages/SettingsPage'
import { useApp } from './hooks/AppContext'

function AppContent() {
  const [page, setPage] = useState<Page>('calendar')
  const { loading, error } = useApp()

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center text-gray-500 text-sm">
        読み込み中...
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="max-w-md text-center">
          <p className="text-red-600 font-medium mb-2">データの読み込みに失敗しました</p>
          <p className="text-sm text-gray-600 whitespace-pre-wrap mb-4">{error}</p>
          <p className="text-xs text-gray-500">
            バックアップファイルがある場合は、設定画面から復元できます。
          </p>
        </div>
      </div>
    )
  }

  return (
    <>
      <Sidebar current={page} onChange={setPage} />
      <main className="flex-1 overflow-hidden">
        {page === 'calendar' && <CalendarPage />}
        {page === 'list' && <InternshipListPage />}
        {page === 'rejected' && <RejectedHistoryPage />}
        {page === 'settings' && <SettingsPage />}
      </main>
    </>
  )
}

export default function App() {
  return (
    <AppProvider>
      <div className="flex h-screen overflow-hidden">
        <AppContent />
      </div>
    </AppProvider>
  )
}
