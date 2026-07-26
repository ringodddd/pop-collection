import { useMemo, useRef, useState } from 'react'
import { EntryDialog } from '@/components/EntryDialog'
import { ToastHost, toast } from '@/components/Toast'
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

  const tabRefs = useRef<(HTMLButtonElement | null)[]>([])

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
    if (target && window.confirm(`确定删除「${target.name}」吗？`)) {
      removeEntry(id)
      toast('已删除')
    }
  }

  const activeCat = categoryById(tab)
  const activeEntries = entries.filter((e) => e.category === tab)
  const activeIndex = Math.max(
    0,
    CATEGORIES.findIndex((c) => c.id === tab),
  )

  /** 分段控件键盘导航：左右方向键在选项间循环移动并跟随焦点 */
  const handleTabKeyDown = (e: React.KeyboardEvent, index: number) => {
    let next = -1
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = (index + 1) % CATEGORIES.length
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp')
      next = (index - 1 + CATEGORIES.length) % CATEGORIES.length
    if (next < 0) return
    e.preventDefault()
    setTab(CATEGORIES[next].id)
    tabRefs.current[next]?.focus()
  }

  return (
    <div className={cn('min-h-screen font-sans text-neutral-900 antialiased transition-colors duration-300', activeCat.pageBg)}>
      {/* 顶栏：64px 收敛高度，sticky 置顶 */}
      <header
        className="sticky top-0 border-b border-neutral-200/80 bg-white/80 backdrop-blur"
        style={{ zIndex: 'var(--z-header, 500)' }}
      >
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-4">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-fill-f1 text-sm">
            🏛️
          </div>
          <div>
            <h1 className="text-base font-medium leading-tight tracking-tight">我的收藏馆</h1>
            <p className="text-xs text-label-tertiary">把喜欢的电影、游戏和饭店，统统收进口袋</p>
          </div>
          <div className="ml-auto hidden items-center gap-1.5 sm:flex">
            {byCategory.map(({ cat, count }) => (
              <span
                key={cat.id}
                className="rounded-full bg-fill-f1 px-2.5 py-1 text-xs font-medium text-label-secondary"
              >
                {cat.emoji} {count}
              </span>
            ))}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 pb-16">
        {/* 模块切换：分段控件（灰底轨道 + 白底浮出滑块） */}
        <nav className={cn('sticky top-16 -mx-4 px-4 py-4 backdrop-blur transition-colors duration-300', activeCat.pageBg)}>
          <div
            role="radiogroup"
            aria-label="模块切换"
            className="relative flex w-full max-w-[420px] rounded-xl bg-fill-f2 p-1 select-none"
          >
            {/* 白底浮出滑块，随选中段 300ms 平滑滑动 */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-1 left-1 h-[calc(100%-8px)] rounded-lg bg-white shadow-[0_1px_3px_rgba(0,0,0,0.10),0_0.5px_1px_rgba(0,0,0,0.06)] transition-transform duration-300 ease-[cubic-bezier(0.2,0,0.2,1)] motion-reduce:transition-none"
              style={{
                width: `calc((100% - 8px) / ${CATEGORIES.length})`,
                transform: `translateX(${activeIndex * 100}%)`,
              }}
            />
            {CATEGORIES.map((c, i) => (
              <button
                key={c.id}
                ref={(el) => {
                  tabRefs.current[i] = el
                }}
                type="button"
                role="radio"
                aria-checked={tab === c.id}
                tabIndex={tab === c.id ? 0 : -1}
                onClick={() => setTab(c.id)}
                onKeyDown={(e) => handleTabKeyDown(e, i)}
                className={cn(
                  'relative z-[1] flex flex-1 items-center justify-center gap-1.5 rounded-lg py-2 text-sm font-medium transition-colors duration-200',
                  'focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-status-blue',
                  tab === c.id
                    ? 'font-semibold text-label-primary'
                    : 'text-label-secondary hover:text-label-primary',
                )}
              >
                <span className="text-[13px] leading-none">{c.emoji}</span>
                {c.name}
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

      <footer className="border-t border-neutral-200/60 py-5 text-center text-xs text-label-quaternary">
        我的收藏馆 · 数据保存在本地浏览器
      </footer>

      <EntryDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        category={dialogCategory}
        entry={editing}
        onSave={handleSave}
      />

      <ToastHost />
    </div>
  )
}
