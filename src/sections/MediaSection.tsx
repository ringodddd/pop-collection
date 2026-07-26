import { useMemo, useState } from 'react'
import { Plus } from 'lucide-react'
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

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-1.5">
        {years.length > 0 && (
          <>
            <FilterChip active={yearFilter === 'all'} onClick={() => setYearFilter('all')} activeClass={cat.tabActive}>
              全部
            </FilterChip>
            {years.map((y) => (
              <FilterChip
                key={y}
                active={yearFilter === String(y)}
                onClick={() => setYearFilter(String(y))}
                activeClass={cat.tabActive}
              >
                {y}
              </FilterChip>
            ))}
          </>
        )}
        <div className="ml-auto flex items-center gap-2">
          <Select value={sortKey} onValueChange={(v) => setSortKey(v as SortKey)}>
            <SelectTrigger className="h-8 w-[112px] rounded-full border-neutral-200 bg-white text-xs text-neutral-600 shadow-none">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="rating">按评分</SelectItem>
              <SelectItem value="year">按年份</SelectItem>
              <SelectItem value="newest">按收录时间</SelectItem>
            </SelectContent>
          </Select>
          <button
            type="button"
            onClick={onAdd}
            className="inline-flex h-8 items-center gap-1 rounded-full bg-neutral-900 px-3.5 text-xs font-medium text-white transition-colors hover:bg-neutral-700"
          >
            <Plus size={14} strokeWidth={2.5} />
            {cat.addLabel}
          </button>
        </div>
      </div>

      {visible.length === 0 ? (
        <EmptyState text={yearFilter === 'all' ? '还没有收藏，点右上角添加吧' : '这个年份还没有收藏'} />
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

function FilterChip({ active, onClick, activeClass, children }: {
  active: boolean
  onClick: () => void
  activeClass: string
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'rounded-full border px-3 py-1 text-xs font-medium transition-colors',
        active ? activeClass : 'border-neutral-200 bg-white text-neutral-500 hover:bg-neutral-50',
      )}
    >
      {children}
    </button>
  )
}

export function EmptyState({ text }: { text: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-neutral-200 bg-white/60 py-14 text-center text-sm text-neutral-400">
      {text}
    </div>
  )
}
