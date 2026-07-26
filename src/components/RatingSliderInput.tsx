import { Slider } from '@/components/ui/slider'
import { ratingBadgeClass, ratingLabel } from '@/lib/rating'
import { cn } from '@/lib/utils'

/** -5..5 的评分滑杆，带实时语义标签；轨道/滑块高亮色跟随模块主题色 */
export function RatingSliderInput({ value, onChange, accent = '#0A84FF' }: {
  value: number
  onChange: (v: number) => void
  /** 模块 pastel 主题色（来自 categories.ts） */
  accent?: string
}) {
  return (
    <div className="space-y-2">
      <div className="flex items-center gap-3">
        <Slider
          min={-5}
          max={5}
          step={1}
          value={[value]}
          onValueChange={([v]) => onChange(v)}
          className={cn(
            'flex-1',
            '[&_[data-slot=slider-track]]:bg-neutral-200',
            '[&_[data-slot=slider-range]]:bg-[var(--sa)]',
            '[&_[data-slot=slider-thumb]]:border-[var(--sa)]',
            // thumb 20px
            '[&_[data-slot=slider-thumb]]:size-5',
            // 透明 ::after 扩大点击热区（thumb 外扩 8px）
            '[&_[data-slot=slider-thumb]]:after:absolute [&_[data-slot=slider-thumb]]:after:-inset-2 [&_[data-slot=slider-thumb]]:after:content-[""]',
            // 拖动中 thumb scale(1.1) 120ms（用独立 scale 属性，不与 radix 的内联 transform 冲突）
            '[&_[data-slot=slider-thumb]]:transition-[color,box-shadow,scale] [&_[data-slot=slider-thumb]]:duration-[120ms] [&_[data-slot=slider-thumb]]:active:[scale:1.1]',
          )}
          style={{ ['--sa' as string]: accent }}
        />
        <span
          className={cn(
            'min-w-[4.5rem] rounded-full border px-2.5 py-1 text-center text-xs font-medium',
            ratingBadgeClass(value),
          )}
        >
          {value > 0 ? `+${value}` : value} {ratingLabel(value)}
        </span>
      </div>
      <div className="flex justify-between text-xs text-neutral-400">
        <span>-5 踩雷</span>
        <span>0 一般</span>
        <span>+5 超爱</span>
      </div>
    </div>
  )
}
