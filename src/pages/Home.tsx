import { useMemo, useState } from 'react'
import { EntryDialog } from '@/components/EntryDialog'
import { MediaSection } from '@/sections/MediaSection'
import { RestaurantSection } from '@/sections/RestaurantSection'
import { CATEGORIES, categoryById } from '@/config/categories'
import { useCollection } from '@/hooks/useCollection'
import type { CategoryId, CollectionEntry, EntryDraft } from '@/types/collection'
import { cn } from '@/lib/utils'

export default function Home() {
  const { entries, addEntry, updateEntry, removeEntry } = useCollection()
  const [tab, setTab] = useState<CategoryId>('movie')

  const [dialogOpen, setDialogOpen] = useState(false)
  const [dialogCategory, setDialogCategory] = useState<CategoryId>('movie')
  const [editing, setEditing] = useState<CollectionEntry | null>(null)

  const byCategory = useMemo(
    () =>
      CATEGORIES.map((c) => ({
        cat: c,
        count: entries.filter((e) => e.category === c.id).length,
      })),
    [entries],
  )

  const openAdd = (category: CategoryId) => {
    setDialogCategory(category)
    setEditing(null)
    setDialogOpen(true)
  }

  const openEdit = (entry: CollectionEntry) => {
    setDialogCategory(entry.category)
    setEditing(entry)
    setDialogOpen(true)
  }

  const handleSave = (draft: EntryDraft, id?: string) => {
    if (id) updateEntry(id, draft)
    else addEntry(draft)
  }

  const handleDelete = (id: string) => {
    const target = entries.find((e) => e.id === id)
    if (target && window.confirm(`确定删除「${target.name}」吗？`)) removeEntry(id)
  }

  const activeCat = categoryById(tab)
  const activeEntries = entries.filter((e) => e.category === tab)

  return (
    <div className={cn('min-h-screen font-sans text-neutral-900 antialiased transition-colors duration-300', activeCat.pageBg)}>
      {/* 顶栏 */}
      <header className="border-b border-neutral-200/80 bg-white/80 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-3 px-4 py-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-neutral-100 text-lg">
            🏛️
          </div>
          <div>
            <h1 className="text-xl font-semibold tracking-tight">我的收藏馆</h1>
            <p className="text-xs text-neutral-500">把喜欢的电影、游戏和饭店，统统收进口袋</p>
          </div>
          <div className="ml-auto hidden items-center gap-1.5 sm:flex">
            {byCategory.map(({ cat, count }) => (
              <span
                key={cat.id}
                className="rounded-full bg-neutral-100 px-2.5 py-1 text-xs font-medium text-neutral-500"
              >
                {cat.emoji} {count}
              </span>
            ))}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 pb-16">
        {/* 模块切换 Tab */}
        <nav className={cn('sticky top-0 z-10 -mx-4 px-4 py-4 backdrop-blur transition-colors duration-300', activeCat.pageBg)}>
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setTab(c.id)}
                className={cn(
                  'rounded-full border px-5 py-2 text-sm font-medium transition-colors',
                  tab === c.id
                    ? c.tabActive
                    : 'border-neutral-200 bg-white text-neutral-500 hover:bg-neutral-50 hover:text-neutral-700',
                )}
              >
                {c.emoji} {c.name}
              </button>
            ))}
          </div>
        </nav>

        {/* 内容区 */}
        <section className="mt-2">
          {tab === 'restaurant' ? (
            <RestaurantSection
              entries={activeEntries}
              onAdd={() => openAdd('restaurant')}
              onEdit={openEdit}
              onDelete={handleDelete}
            />
          ) : (
            <MediaSection
              category={activeCat.id}
              entries={activeEntries}
              onAdd={() => openAdd(activeCat.id)}
              onEdit={openEdit}
              onDelete={handleDelete}
            />
          )}
        </section>
      </main>

      <footer className="border-t border-neutral-200/60 py-5 text-center text-xs text-neutral-400">
        我的收藏馆 · 数据保存在本地浏览器
      </footer>

      <EntryDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        category={dialogCategory}
        entry={editing}
        onSave={handleSave}
      />
    </div>
  )
}
