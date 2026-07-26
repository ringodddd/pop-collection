import { useEffect, useRef, useState } from "react"
import { createPortal } from "react-dom"

import { cn } from "@/lib/utils"

/**
 * 轻量 Toast（模块内事件总线）
 *
 * 用法：
 *   import { ToastHost, toast } from "@/components/Toast"
 *   // 应用根部挂一次：<ToastHost />
 *   toast("已加入收藏")
 *
 * 规格：Portal 到 body、顶部居中 fixed（z 用 var(--z-toast)）、深灰底 #2b2b2b、
 * 白字、左侧 #16c456 对勾图标、圆角 10px、
 * 入场 translateY(-16px) + scale(0.96) 350ms ease-out、3 秒后 260ms 淡出、最多堆叠 3 条。
 */

const MAX_TOASTS = 3
const AUTO_DISMISS_MS = 3000
const EXIT_MS = 260

interface ToastItem {
  id: number
  message: string
  leaving: boolean
}

type ToastListener = (toast: { id: number; message: string }) => void

const listeners = new Set<ToastListener>()
let nextId = 0

/** 触发一条 toast。可在任何模块（含非组件代码）中调用。 */
export function toast(message: string) {
  const item = { id: ++nextId, message }
  listeners.forEach((listener) => listener(item))
}

function CheckIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="#16c456"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="shrink-0"
    >
      <path d="M20 6 9 17l-5-5" />
    </svg>
  )
}

function ToastView({ item }: { item: ToastItem }) {
  const [entered, setEntered] = useState(false)

  useEffect(() => {
    // 首帧挂载后再进入目标态，触发 350ms 入场过渡
    const raf = requestAnimationFrame(() => setEntered(true))
    return () => cancelAnimationFrame(raf)
  }, [])

  return (
    <div
      role="status"
      className={cn(
        "pointer-events-auto flex items-center gap-2 rounded-[10px] bg-[#2b2b2b] px-4 py-2.5 text-sm font-medium text-white shadow-lg",
        "transition-[opacity,transform] ease-out",
        item.leaving
          ? "opacity-0 duration-[260ms]"
          : entered
            ? "translate-y-0 scale-100 opacity-100 duration-[350ms]"
            : "-translate-y-4 scale-[0.96] opacity-0 duration-[350ms]"
      )}
    >
      <CheckIcon />
      <span>{item.message}</span>
    </div>
  )
}

/** Toast 挂载点：Portal 到 body，顶部居中，最多堆叠 3 条。 */
export function ToastHost() {
  const [items, setItems] = useState<ToastItem[]>([])
  const timersRef = useRef<number[]>([])

  useEffect(() => {
    const schedule = (delay: number, fn: () => void) => {
      const timer = window.setTimeout(fn, delay)
      timersRef.current.push(timer)
    }

    const listener: ToastListener = ({ id, message }) => {
      setItems((prev) => {
        const next = [...prev, { id, message, leaving: false }]
        // 最多堆叠 3 条，超出丢弃最旧
        return next.length > MAX_TOASTS ? next.slice(next.length - MAX_TOASTS) : next
      })

      // 3 秒后进入淡出（260ms），淡出结束移除
      schedule(AUTO_DISMISS_MS, () => {
        setItems((prev) => prev.map((t) => (t.id === id ? { ...t, leaving: true } : t)))
        schedule(EXIT_MS, () => {
          setItems((prev) => prev.filter((t) => t.id !== id))
        })
      })
    }

    listeners.add(listener)
    const timers = timersRef.current
    return () => {
      listeners.delete(listener)
      timers.forEach((timer) => window.clearTimeout(timer))
      timers.length = 0
    }
  }, [])

  if (typeof document === "undefined") return null

  return createPortal(
    <div
      aria-live="polite"
      className="pointer-events-none fixed left-1/2 top-4 flex -translate-x-1/2 flex-col items-center gap-2"
      style={{ zIndex: "var(--z-toast, 100)" }}
    >
      {items.map((item) => (
        <ToastView key={item.id} item={item} />
      ))}
    </div>,
    document.body
  )
}
