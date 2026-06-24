import { Check } from 'lucide-react'
import { PRESET_COLORS } from '../../types'
import { getContrastColor } from '../../utils/color'

interface ColorPickerProps {
  value: string
  onChange: (color: string) => void
}

export function ColorPicker({ value, onChange }: ColorPickerProps) {
  return (
    <div>
      <div className="flex flex-wrap gap-2 mb-2">
        {PRESET_COLORS.map((color) => (
          <button
            key={color}
            type="button"
            className="w-8 h-8 rounded-full border-2 flex items-center justify-center transition-transform hover:scale-110"
            style={{
              backgroundColor: color,
              borderColor: value === color ? '#1f2937' : 'transparent',
            }}
            onClick={() => onChange(color)}
            aria-label={color}
          >
            {value === color && (
              <Check
                size={14}
                style={{ color: getContrastColor(color) === 'white' ? '#fff' : '#111' }}
              />
            )}
          </button>
        ))}
      </div>
      <div className="flex items-center gap-2">
        <input
          type="color"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-8 h-8 rounded cursor-pointer border border-gray-300"
          aria-label="カスタムカラー"
        />
        <span className="text-sm text-gray-500">カスタムカラー: {value}</span>
        <button
          type="button"
          className="text-xs text-blue-600 hover:underline"
          onClick={() => onChange(PRESET_COLORS[5])}
        >
          初期色に戻す
        </button>
      </div>
    </div>
  )
}
