import { useState } from 'react'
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

const iconBtn =
  'inline-flex h-7 w-7 items-center justify-center rounded-md text-neutral-400 transition-colors hover:bg-neutral-100 hover:text-neutral-600'

const overlayIconBtn =
  'inline-flex h-8 w-8 items-center justify-center rounded-full bg-black/35 text-white backdrop-blur-sm transition-colors hover:bg-black/55'

export function EntryCard({ entry, onEdit, onDelete, highlighted, onClick }: EntryCardProps) {
  const cat = categoryById(entry.category)
  const [lightboxOpen, setLightboxOpen] = useState(false)

  /* ---------- 有照片：图文合一单格卡 ---------- */
  if (entry.photo) {
    return (
      <>
        <div
          className={cn(
            'group relative aspect-video cursor-zoom-in overflow-hidden rounded-2xl border border-neutral-200 bg-neutral-100 shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition-shadow hover:shadow-[0_8px_20px_rgba(0,0,0,0.12)]',
            highlighted && 'border-neutral-300 ring-2 ring-neutral-200',
          )}
          onClick={(e) => {
            e.stopPropagation()
            setLightboxOpen(true)
          }}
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

          {/* 编辑 / 删除（hover 浮现，位于左上角，避开评分角标） */}
          <div className="absolute left-2.5 top-2.5 z-10 flex gap-1.5 opacity-0 transition-opacity group-hover:opacity-100">
            <button
              type="button"
              aria-label="编辑"
              className={overlayIconBtn}
              onClick={(e) => {
                e.stopPropagation()
                onEdit(entry)
              }}
            >
              <Pencil size={14} strokeWidth={2} />
            </button>
            <button
              type="button"
              aria-label="删除"
              className={overlayIconBtn}
              onClick={(e) => {
                e.stopPropagation()
                onDelete(entry.id)
              }}
            >
              <Trash2 size={14} strokeWidth={2} />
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
          'group relative flex flex-col gap-2 overflow-hidden rounded-2xl border border-neutral-200 bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition-all hover:-translate-y-0.5 hover:shadow-[0_6px_16px_rgba(0,0,0,0.06)]',
          onClick && 'cursor-pointer',
          highlighted && 'border-neutral-300 ring-2 ring-neutral-200',
        )}
        style={highlighted ? { backgroundColor: cat.soft } : undefined}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="break-words text-xl font-semibold leading-tight tracking-tight text-neutral-950 sm:text-[22px]">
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
            <Pencil size={14} strokeWidth={2} />
          </button>
          <button
            type="button"
            aria-label="删除"
            className={cn(iconBtn, 'hover:bg-red-50 hover:text-red-500')}
            onClick={(e) => {
              e.stopPropagation()
              onDelete(entry.id)
            }}
          >
            <Trash2 size={14} strokeWidth={2} />
          </button>
        </div>
      </div>

      <PhotoLightbox entry={entry} open={lightboxOpen} onClose={() => setLightboxOpen(false)} />
    </>
  )
}
