import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'
import { RatingBadge } from '@/components/RatingBadge'
import { categoryById } from '@/config/categories'
import type { CollectionEntry } from '@/types/collection'

/** 照片灯箱：接近全屏的大图 + 底部渐变蒙版文字，Esc / 点击空白关闭 */
export function PhotoLightbox({ entry, open, onClose }: {
  entry: CollectionEntry
  open: boolean
  onClose: () => void
}) {
  // render：是否挂载；entered：是否已进入（控制 fade+scale 过渡）
  const [render, setRender] = useState(false)
  const [entered, setEntered] = useState(false)
  const closeRef = useRef<HTMLButtonElement>(null)
  const restoreFocusRef = useRef<HTMLElement | null>(null)

  // 入场 200ms（fade + scale 0.96→1）/ 出场 150ms
  useEffect(() => {
    if (open) {
      setRender(true)
      // 双 rAF：先以初始态（透明 + 缩小）挂载，下一帧再触发过渡
      const raf = requestAnimationFrame(() => {
        requestAnimationFrame(() => setEntered(true))
      })
      return () => cancelAnimationFrame(raf)
    }
    setEntered(false)
    const timer = setTimeout(() => setRender(false), 150)
    return () => clearTimeout(timer)
  }, [open])

  // 焦点管理：打开时移到关闭按钮，关闭后还原到之前的焦点元素
  useEffect(() => {
    if (open) {
      restoreFocusRef.current = document.activeElement as HTMLElement | null
      closeRef.current?.focus()
    } else {
      restoreFocusRef.current?.focus?.()
      restoreFocusRef.current = null
    }
  }, [open])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [open, onClose])

  if (!render || !entry.photo) return null

  const duration = entered ? '200ms' : '150ms'

  return createPortal(
    <div
      className="fixed inset-0 z-[var(--z-modal)] flex items-center justify-center bg-black/90 backdrop-blur-sm transition-opacity ease-out"
      style={{ opacity: entered ? 1 : 0, transitionDuration: duration }}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`${entry.name} 的照片`}
    >
      <button
        ref={closeRef}
        type="button"
        aria-label="关闭"
        onClick={onClose}
        className="absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--status-blue,#1783ff)]"
      >
        <X size={18} />
      </button>

      <div
        className="relative flex max-h-full max-w-full items-center justify-center transition-[transform,opacity] ease-out"
        style={{
          transform: entered ? 'scale(1)' : 'scale(0.96)',
          opacity: entered ? 1 : 0,
          transitionDuration: duration,
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <img
          src={entry.photo}
          alt={entry.name}
          className="max-h-[92vh] max-w-[94vw] rounded-lg object-contain shadow-2xl"
        />

        {/* 底部渐变蒙版 + 文字 */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 rounded-b-lg bg-gradient-to-t from-black/85 via-black/45 to-transparent px-5 pb-5 pt-20">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div className="min-w-0">
              <h3 className="text-xl font-semibold text-white">{entry.name}</h3>
              <p className="mt-1 text-sm text-white/70">
                {entry.year != null && <span>{entry.year} 年</span>}
                {entry.year != null && (entry.district || entry.date) && <span className="mx-1.5">·</span>}
                {entry.district && <span>📍 {entry.district}</span>}
                {entry.district && entry.date && <span className="mx-1.5">·</span>}
                {entry.date && (
                  <span>
                    {categoryById(entry.category).datePrefix} {entry.date}
                  </span>
                )}
              </p>
              {entry.note && (
                <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-white/85">{entry.note}</p>
              )}
            </div>
            <RatingBadge rating={entry.rating} withLabel className="border-white/25 bg-black/40 backdrop-blur" />
          </div>
        </div>
      </div>
    </div>,
    document.body,
  )
}
