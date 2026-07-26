import { useRef, useState } from 'react'
import { Pencil, Trash2 } from 'lucide-react'
import { PhotoLightbox } from '@/components/PhotoLightbox'
import { RatingBadge } from '@/components/RatingBadge'
import { categoryById } from '@/config/categories'
import { formatRating, ratingSolidClass } from '@/lib/rating'
import type { CollectionEntry } from '@/types/collection'
import { cn } from '@/lib/utils'

interface EntryCardProps {
  entry: CollectionEntry
  onEdit: (entry: CollectionEntry) => void
  onDelete: (id: string) => void
  highlighted?: boolean
  onClick?: () => void
}

/** 白卡操作按钮：32px 容器 / 18px 图标 / active 填充 / focus-visible 焦点环 */
const iconBtn =
  'inline-flex h-8 w-8 items-center justify-center rounded-lg text-label-tertiary transition-colors hover:bg-fill-f2 hover:text-label-secondary active:bg-fill-f3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--status-blue,#1783ff)]'

/** 照片卡桌面 hover 浮现的叠层按钮（仅 hover:hover + pointer:fine 生效） */
const overlayIconBtn =
  'inline-flex h-8 w-8 items-center justify-center rounded-full bg-black/35 text-white backdrop-blur-sm transition-all hover:bg-black/55 active:scale-[0.92] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--status-blue,#1783ff)]'

/** 照片卡右滑露出的底层操作按钮 */
const swipeIconBtn =
  'inline-flex h-9 w-9 items-center justify-center rounded-full bg-fill-f2 text-label-secondary shadow-sm transition-all active:scale-[0.92] active:bg-fill-f3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--status-blue,#1783ff)]'

/** 右滑展开位移：两个 36px 按钮 + 间距 + 左内边距 */
const SWIPE_OPEN_X = 96
/** 位移超过该值视为滑动，不触发点按 */
const SWIPE_CLICK_SLOP = 10

interface TouchTrack {
  startX: number
  startY: number
  baseX: number
  axis: 'h' | 'v' | null
}

export function EntryCard({ entry, onEdit, onDelete, highlighted, onClick }: EntryCardProps) {
  const cat = categoryById(entry.category)
  const [lightboxOpen, setLightboxOpen] = useState(false)

  /* ---------- 右滑露出操作按钮（触摸设备） ---------- */
  const [swipeX, setSwipeX] = useState(0)
  const [dragging, setDragging] = useState(false)
  const touchRef = useRef<TouchTrack | null>(null)
  const movedRef = useRef(false)

  const onTouchStart = (e: React.TouchEvent) => {
    const t = e.touches[0]
    touchRef.current = { startX: t.clientX, startY: t.clientY, baseX: swipeX, axis: null }
    movedRef.current = false
    setDragging(true)
  }

  const onTouchMove = (e: React.TouchEvent) => {
    const track = touchRef.current
    if (!track) return
    const t = e.touches[0]
    const dx = t.clientX - track.startX
    const dy = t.clientY - track.startY
    if (!track.axis) {
      if (Math.abs(dx) > 8 || Math.abs(dy) > 8) {
        track.axis = Math.abs(dx) > Math.abs(dy) ? 'h' : 'v'
      }
    }
    if (track.axis !== 'h') return
    if (Math.abs(dx) > SWIPE_CLICK_SLOP) movedRef.current = true
    setSwipeX(Math.min(SWIPE_OPEN_X, Math.max(0, track.baseX + dx)))
  }

  const onTouchEnd = () => {
    touchRef.current = null
    setDragging(false)
    // 松手超过阈值吸附展开，否则收回
    setSwipeX((x) => (x > SWIPE_OPEN_X / 2 ? SWIPE_OPEN_X : 0))
  }

  const handlePhotoClick = (e: React.MouseEvent) => {
    e.stopPropagation()
    // 刚滑动手势结束（位移 > 10px），吞掉这次合成 click
    if (movedRef.current) {
      movedRef.current = false
      return
    }
    // 展开状态下点内容 = 收回
    if (swipeX > 0) {
      setSwipeX(0)
      return
    }
    setLightboxOpen(true)
  }

  /* ---------- 有照片：图文合一单格卡 ---------- */
  if (entry.photo) {
    return (
      <>
        <div
          className={cn(
            'group relative aspect-video overflow-hidden rounded-2xl border border-separator bg-fill-f1 shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition-shadow hover:shadow-[0_8px_20px_rgba(0,0,0,0.12)]',
            highlighted && 'border-neutral-300',
          )}
        >
          {/* 底层操作按钮：触屏右滑露出（点内容或左滑收回） */}
          <div className="absolute inset-y-0 left-0 flex items-center gap-2 pl-3">
            <button
              type="button"
              aria-label="编辑"
              className={swipeIconBtn}
              onClick={(e) => {
                e.stopPropagation()
                setSwipeX(0)
                onEdit(entry)
              }}
            >
              <Pencil size={18} strokeWidth={2} />
            </button>
            <button
              type="button"
              aria-label="删除"
              className={cn(swipeIconBtn, 'text-status-danger')}
              onClick={(e) => {
                e.stopPropagation()
                setSwipeX(0)
                onDelete(entry.id)
              }}
            >
              <Trash2 size={18} strokeWidth={2} />
            </button>
          </div>

          {/* 滑动内容层：手势跟手位移 */}
          <div
            className="absolute inset-0 cursor-zoom-in"
            style={{
              transform: `translateX(${swipeX}px)`,
              transition: dragging ? 'none' : 'transform 180ms ease',
              touchAction: 'pan-y',
            }}
            onTouchStart={onTouchStart}
            onTouchMove={onTouchMove}
            onTouchEnd={onTouchEnd}
            onClick={handlePhotoClick}
          >
            <img
              src={entry.photo}
              alt={entry.name}
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
            />

            {/* 右上角固定评分角标：实心高对比，任何图片底色都可读 */}
            <span
              className={cn(
                'absolute right-2.5 top-2.5 z-10 inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold leading-none shadow-md ring-1 ring-white/60',
                ratingSolidClass(entry.rating),
              )}
            >
              {formatRating(entry.rating)}
            </span>

            {/* 编辑 / 删除：桌面 hover 浮现（限定精确指针），键盘 group-focus-within 可达 */}
            <div className="absolute left-2.5 top-2.5 z-10 flex gap-1.5 opacity-0 transition-opacity group-focus-within:opacity-100 [@media(hover:hover)_and_(pointer:fine)]:group-hover:opacity-100">
              <button
                type="button"
                aria-label="编辑"
                className={overlayIconBtn}
                onClick={(e) => {
                  e.stopPropagation()
                  onEdit(entry)
                }}
              >
                <Pencil size={18} strokeWidth={2} />
              </button>
              <button
                type="button"
                aria-label="删除"
                className={cn(overlayIconBtn, 'hover:bg-status-danger')}
                onClick={(e) => {
                  e.stopPropagation()
                  onDelete(entry.id)
                }}
              >
                <Trash2 size={18} strokeWidth={2} />
              </button>
            </div>

            {/* 底部渐变蒙版 + 文字（评分见右上角角标） */}
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent px-4 pb-3.5 pt-16">
              <h3 className="break-words text-xl font-semibold leading-tight tracking-tight text-white sm:text-[22px]">
                {entry.name}
              </h3>
              <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-white/70">
                {entry.year != null && <span>{entry.year}</span>}
                {entry.district && <span>📍 {entry.district}</span>}
                {entry.date && (
                  <span>
                    {cat.datePrefix} {entry.date}
                  </span>
                )}
              </div>
              {entry.note && (
                <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-white/85">
                  {entry.note}
                </p>
              )}
            </div>
          </div>
        </div>

        <PhotoLightbox entry={entry} open={lightboxOpen} onClose={() => setLightboxOpen(false)} />
      </>
    )
  }

  /* ---------- 无照片：淡雅白卡 ---------- */
  return (
    <>
      <div
        onClick={onClick}
        className={cn(
          'group relative flex flex-col gap-2 overflow-hidden rounded-xl border border-separator bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition-colors hover:bg-neutral-50',
          onClick && 'cursor-pointer',
          highlighted && 'border-neutral-300',
        )}
        style={highlighted ? { backgroundColor: cat.soft } : undefined}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="line-clamp-2 break-words text-[20px] font-semibold leading-[30px] tracking-tight text-neutral-950">
              {entry.name}
            </h3>
            <div className="mt-2 flex flex-wrap items-center gap-1.5 text-xs text-neutral-500">
              <span className={cn('rounded-full px-2 py-0.5 text-[10px] font-medium', cat.chipClass)}>
                {cat.emoji} {cat.name}
              </span>
              {entry.year != null && <span>{entry.year}</span>}
              {entry.district && <span>📍 {entry.district}</span>}
              {entry.date && (
                <span>
                  {cat.datePrefix} {entry.date}
                </span>
              )}
            </div>
          </div>
          <RatingBadge rating={entry.rating} className="mt-0.5 shrink-0" />
        </div>

        {entry.note && <p className="text-sm leading-relaxed text-neutral-500">{entry.note}</p>}

        <div className="mt-auto flex justify-end gap-1 pt-1">
          <button
            type="button"
            aria-label="编辑"
            className={iconBtn}
            onClick={(e) => {
              e.stopPropagation()
              onEdit(entry)
            }}
          >
            <Pencil size={18} strokeWidth={2} />
          </button>
          <button
            type="button"
            aria-label="删除"
            className={cn(iconBtn, 'hover:text-status-danger')}
            onClick={(e) => {
              e.stopPropagation()
              onDelete(entry.id)
            }}
          >
            <Trash2 size={18} strokeWidth={2} />
          </button>
        </div>
      </div>

      <PhotoLightbox entry={entry} open={lightboxOpen} onClose={() => setLightboxOpen(false)} />
    </>
  )
}
