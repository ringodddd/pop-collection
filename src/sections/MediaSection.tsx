import { useMemo, useState } from 'react'
import { Film, Gamepad2, Plus } from 'lucide-react'
import { Button } from '@/components/Button'
import { EntryCard } from '@/components/EntryCard'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { categoryById } from '@/config/categories'
import type { CategoryId, CollectionEntry } from '@/types/collection'
import { cn } from '@/lib/utils'

type SortKey = 'rating' | 'year' | 'newest'

interface MediaSectionProps {
  category: CategoryId
  entries: CollectionEntry[]
  onAdd: () => void
  onEdit: (entry: CollectionEntry) => void
  onDelete: (id: string) => void
}

/** 电影 / 游戏模块：年份筛选 + 排序 + 卡片网格 */
export function MediaSection({ category, entries, onAdd, onEdit, onDelete }: MediaSectionProps) {
  const cat = categoryById(category)
  const [yearFilter, setYearFilter] = useState<string>('all')
  const [sortKey, setSortKey] = useState<SortKey>('rating')

  const years = useMemo(
    () =>
      Array.from(new Set(entries.map((e) => e.year).filter((y): y is number => y != null))).sort(
        (a, b) => b - a,
      ),
    [entries],
  )

  const visible = useMemo(() => {
    const filtered =
      yearFilter === 'all' ? entries : entries.filter((e) => e.year === Number(yearFilter))
    const sorted = [...filtered]
    if (sortKey === 'rating') sorted.sort((a, b) => b.rating - a.rating || b.createdAt - a.createdAt)
    else if (sortKey === 'year') sorted.sort((a, b) => (b.year ?? 0) - (a.year ?? 0))
    else sorted.sort((a, b) => b.createdAt - a.createdAt)
    return sorted
  }, [entries, yearFilter, sortKey])

  const EmptyIcon = category === 'game' ? Gamepad2 : Film

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-1.5">
        {years.length > 0 && (
          <>
            <FilterChip active={yearFilter === 'all'} onClick={() => setYearFilter('all')}>
              全部
            </FilterChip>
            {years.map((y) => (
              <FilterChip
                key={y}
                active={yearFilter === String(y)}
                onClick={() => setYearFilter(String(y))}
              >
                {y}
              </FilterChip>
            ))}
          </>
        )}
        <div className="ml-auto flex items-center gap-2">
          <Select value={sortKey} onValueChange={(v) => setSortKey(v as SortKey)}>
            <SelectTrigger className="h-8 w-[112px] rounded-[10px] border-neutral-200 bg-white text-sm text-neutral-600 shadow-none">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="rating">按评分</SelectItem>
              <SelectItem value="year">按年份</SelectItem>
              <SelectItem value="newest">按收录时间</SelectItem>
            </SelectContent>
          </Select>
          <Button type="button" variant="primary" size={32} onClick={onAdd}>
            <Plus />
            {cat.addLabel}
          </Button>
        </div>
      </div>

      {visible.length === 0 ? (
        <EmptyState
          icon={<EmptyIcon size={48} strokeWidth={1.2} />}
          text={yearFilter === 'all' ? '还没有收藏，先添加一条吧' : '这个年份还没有收藏'}
          onAdd={onAdd}
          actionLabel={cat.addLabel}
        />
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {visible.map((e) => (
            <EntryCard key={e.id} entry={e} onEdit={onEdit} onDelete={onDelete} />
          ))}
        </div>
      )}
    </div>
  )
}

function FilterChip({ active, onClick, children }: {
  active: boolean
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'h-7 rounded-full px-3 text-sm font-medium transition-colors',
        active ? 'bg-fill-f2 text-label-primary' : 'text-label-secondary hover:bg-fill-f1',
      )}
    >
      {children}
    </button>
  )
}

export function EmptyState({ icon, text, onAdd, actionLabel }: {
  /** 48px 线性占位图标（label-quaternary 弱化色） */
  icon: React.ReactNode
  text: string
  onAdd: () => void
  actionLabel: string
}) {
  return (
    <div className="flex flex-col items-center gap-4 rounded-2xl border border-dashed border-neutral-200 bg-white/60 py-14 text-center">
      <div className="text-label-quaternary">{icon}</div>
      <p className="text-sm text-label-tertiary">{text}</p>
      <Button type="button" variant="primary" size={44} onClick={onAdd}>
        {actionLabel}
      </Button>
    </div>
  )
}
