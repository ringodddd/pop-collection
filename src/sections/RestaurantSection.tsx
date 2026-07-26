import { useMemo, useState } from 'react'
import { Plus, UtensilsCrossed } from 'lucide-react'
import { Button } from '@/components/Button'
import { EntryCard } from '@/components/EntryCard'
import { ShenzhenMap } from '@/components/ShenzhenMap'
import { EmptyState } from '@/sections/MediaSection'
import { categoryById } from '@/config/categories'
import { DISTRICTS } from '@/data/districts'
import type { CollectionEntry } from '@/types/collection'
import { cn } from '@/lib/utils'

interface RestaurantSectionProps {
  entries: CollectionEntry[]
  onAdd: () => void
  onEdit: (entry: CollectionEntry) => void
  onDelete: (id: string) => void
}

/** 饭店模块：左侧深圳示意地图 + 右侧饭店卡片 */
export function RestaurantSection({ entries, onAdd, onEdit, onDelete }: RestaurantSectionProps) {
  const cat = categoryById('restaurant')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [districtFilter, setDistrictFilter] = useState<string>('all')

  const visible = useMemo(
    () =>
      (districtFilter === 'all'
        ? entries
        : entries.filter((e) => e.district === districtFilter)
      ).sort((a, b) => b.rating - a.rating),
    [entries, districtFilter],
  )

  const handlePinClick = (id: string) => {
    setSelectedId((prev) => (prev === id ? null : id))
    const el = document.getElementById(`restaurant-card-${id}`)
    el?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
  }

  const chipCls = (active: boolean) =>
    cn(
      'h-7 rounded-full px-3 text-sm font-medium transition-colors',
      active ? 'bg-fill-f2 text-label-primary' : 'text-label-secondary hover:bg-fill-f1',
    )

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-1.5">
        <button type="button" onClick={() => setDistrictFilter('all')} className={chipCls(districtFilter === 'all')}>
          全部
        </button>
        {DISTRICTS.map((d) => (
          <button
            key={d.name}
            type="button"
            onClick={() => setDistrictFilter(d.name)}
            className={chipCls(districtFilter === d.name)}
          >
            {d.name}
          </button>
        ))}
        <Button type="button" variant="primary" size={32} onClick={onAdd} className="ml-auto">
          <Plus />
          {cat.addLabel}
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <ShenzhenMap
            entries={visible}
            onPinClick={handlePinClick}
            selectedId={selectedId}
          />
          <p className="mt-2 text-xs text-neutral-400">
            钉子大小与颜色代表评分（绿=好评，灰=一般/踩雷），点钉子可定位到对应卡片
          </p>
        </div>

        <div className="lg:col-span-2">
          {visible.length === 0 ? (
            <EmptyState
              icon={<UtensilsCrossed size={48} strokeWidth={1.2} />}
              text="这个区域还没有饭店收藏"
              onAdd={onAdd}
              actionLabel={cat.addLabel}
            />
          ) : (
            <div className="grid max-h-[560px] grid-cols-1 gap-3 overflow-y-auto pr-1 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
              {visible.map((e) => (
                <div key={e.id} id={`restaurant-card-${e.id}`}>
                  <EntryCard
                    entry={e}
                    onEdit={onEdit}
                    onDelete={onDelete}
                    highlighted={e.id === selectedId}
                    onClick={() => setSelectedId((prev) => (prev === e.id ? null : e.id))}
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
