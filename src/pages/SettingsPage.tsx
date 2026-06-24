import { useState } from 'react'
import { Download, Upload, Info, Check } from 'lucide-react'
import { useApp } from '../hooks/AppContext'
import { exportBackup, parseBackupFile } from '../utils/backup'
import { ConfirmDialog } from '../components/modals/ConfirmDialog'
import { getContrastColor } from '../utils/color'
import { PRESET_COLORS } from '../types'
import type { AppData } from '../types'

export function SettingsPage() {
  const { settings, events, updateSettings, restoreFromBackup } = useApp()
  const [restorePreview, setRestorePreview] = useState<AppData | null>(null)
  const [restoreError, setRestoreError] = useState<string | null>(null)
  const [showRestoreConfirm, setShowRestoreConfirm] = useState(false)
  const [exportDone, setExportDone] = useState(false)

  function handleExport() {
    exportBackup(events, settings)
    setExportDone(true)
    setTimeout(() => setExportDone(false), 2000)
  }

  function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setRestoreError(null)
    const reader = new FileReader()
    reader.onload = ev => {
      try {
        setRestorePreview(parseBackupFile(ev.target?.result as string))
      } catch (err) {
        setRestoreError(err instanceof Error ? err.message : '不明なエラー')
      }
    }
    reader.readAsText(file)
    e.target.value = ''
  }

  return (
    <div className="flex flex-col h-full overflow-y-auto">
      <div className="px-4 py-3 border-b bg-white shrink-0">
        <h2 className="text-sm font-semibold text-gray-800">設定</h2>
      </div>

      <div className="p-4 space-y-6 max-w-lg">
        <section>
          <h3 className="text-sm font-semibold text-gray-700 mb-3">カレンダー</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm text-gray-700 mb-1">週の開始</label>
              <select
                value={settings.weekStartsOn}
                onChange={e => updateSettings({ weekStartsOn: e.target.value as 'sunday' | 'monday' })}
                className="border border-gray-300 rounded-lg px-3 py-1.5 text-sm focus:outline-none"
              >
                <option value="sunday">日曜日</option>
                <option value="monday">月曜日</option>
              </select>
            </div>

            <div>
              <p className="text-sm text-gray-700 mb-2.5">デフォルト色</p>
              <div className="space-y-3">
                {([
                  { key: 'defaultTentativeColor', label: '仮押さえ' },
                  { key: 'defaultAcceptedColor', label: '確定' },
                ] as const).map(({ key, label }) => (
                  <div key={key}>
                    <p className="text-xs text-gray-500 mb-1.5">{label}</p>
                    <div className="flex gap-2 flex-wrap">
                      {PRESET_COLORS.map(c => (
                        <button
                          key={c}
                          type="button"
                          onClick={() => updateSettings({ [key]: c })}
                          className="w-7 h-7 rounded-full flex items-center justify-center transition-transform hover:scale-110 border-2"
                          style={{ backgroundColor: c, borderColor: settings[key] === c ? '#1f2937' : 'transparent' }}
                        >
                          {settings[key] === c && (
                            <Check size={12} style={{ color: getContrastColor(c) === 'white' ? '#fff' : '#111' }} />
                          )}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
              <p className="text-xs text-gray-400 mt-2">新しく予定を作るときに自動でこの色が設定されます。個別に変更することもできます。</p>
            </div>
          </div>
        </section>

        <section>
          <h3 className="text-sm font-semibold text-gray-700 mb-3">確認ダイアログ</h3>
          <div className="space-y-3">
            {([
              { key: 'confirmOnReject', label: '不合格にするとき確認する' },
              { key: 'confirmOnDelete', label: '削除するとき確認する' },
            ] as const).map(({ key, label }) => (
              <label key={key} className="flex items-center gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings[key]}
                  onChange={e => updateSettings({ [key]: e.target.checked })}
                  className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                <span className="text-sm text-gray-700">{label}</span>
              </label>
            ))}
          </div>
        </section>

        <section>
          <h3 className="text-sm font-semibold text-gray-700 mb-3">バックアップ</h3>
          <div className="space-y-3">
            <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 text-xs text-amber-800">
              バックアップファイルには登録した企業名や日程などが含まれます。第三者へ共有しないでください。
            </div>
            <button type="button" onClick={handleExport}
              className="flex items-center gap-2 text-sm bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">
              <Download size={14} />
              {exportDone ? '完了' : 'バックアップを書き出す'}
            </button>
            <div>
              <p className="text-sm text-gray-700 mb-1">復元</p>
              <label className="flex items-center gap-2 text-sm border border-gray-300 rounded-lg px-4 py-2 cursor-pointer hover:bg-gray-50 w-fit">
                <Upload size={14} />
                ファイルを選択（.internplan）
                <input type="file" accept=".internplan,.json" onChange={handleFile} className="sr-only" />
              </label>
              {restoreError && <p className="text-xs text-red-600 mt-2 whitespace-pre-wrap">{restoreError}</p>}
              {restorePreview && (
                <div className="mt-3 bg-green-50 border border-green-200 rounded-lg p-3 text-xs">
                  <p className="font-medium text-green-800 mb-1">復元内容の確認</p>
                  <p className="text-green-700">予定数: {restorePreview.events.length}件</p>
                  <p className="text-green-700">バックアップ日時: {new Date(restorePreview.updatedAt).toLocaleString('ja-JP')}</p>
                  <p className="text-amber-700 mt-1">現在のデータはすべて置き換えられます。</p>
                  <div className="flex gap-2 mt-2">
                    <button type="button" onClick={() => setShowRestoreConfirm(true)}
                      className="bg-green-700 text-white px-3 py-1 rounded text-xs hover:bg-green-800">復元する</button>
                    <button type="button" onClick={() => setRestorePreview(null)}
                      className="text-gray-600 underline text-xs">キャンセル</button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>

        <section>
          <h3 className="text-sm font-semibold text-gray-700 mb-2 flex items-center gap-1">
            <Info size={13} /> データについて
          </h3>
          <div className="bg-gray-50 border rounded-lg p-3 text-xs text-gray-600 space-y-1.5">
            <p>登録内容はブラウザ内（IndexedDB）にのみ保存されます。サーバーへの送信は一切行いません。</p>
            <ul className="list-disc list-inside space-y-1">
              <li>同じPC・ブラウザ・プロファイルで使い続ける必要があります</li>
              <li>サイトデータを削除すると消えます</li>
              <li>シークレットモードでの利用は推奨しません</li>
              <li>定期的にバックアップを書き出してください</li>
            </ul>
          </div>
        </section>
      </div>

      {showRestoreConfirm && (
        <ConfirmDialog
          title="バックアップから復元しますか？"
          message="現在のすべてのデータが置き換えられます。"
          confirmLabel="復元する"
          danger
          onConfirm={async () => {
            if (!restorePreview) return
            await restoreFromBackup(restorePreview.events, restorePreview.settings)
            setRestorePreview(null)
            setShowRestoreConfirm(false)
          }}
          onCancel={() => setShowRestoreConfirm(false)}
        />
      )}
    </div>
  )
}
