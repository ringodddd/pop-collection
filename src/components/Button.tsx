import * as React from "react"

import { cn } from "@/lib/utils"

/**
 * 统一按钮组件（P0-3 · 按 components-web/button.md 实现）
 *
 * - 三变体：primary（labels.primary 黑底）/ secondary（fills.f1 灰填充）/ outline（separator.s1 描边）
 * - size 32 = 高32px / 圆角10px / 字号14·500 / 图标18px / padding 6px 10px / min-width 62px
 * - size 44 = 高44px / 圆角12px / 字号16·500
 * - :active scale(0.97) 120ms；:focus-visible 2px var(--status-blue) 焦点环
 * - disabled 用 labels.quaternary 文字且不触发 hover；loading 显示 spinner + aria-busy
 * - 禁止 pill（rounded-full）等自造变体
 */

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** 变体：primary 黑底 / secondary 灰填充 / outline 描边。默认 primary */
  variant?: "primary" | "secondary" | "outline"
  /** 尺寸：32（默认）或 44 */
  size?: 32 | 44
  /** 加载中：显示 spinner、aria-busy，锁定宽度并禁用交互 */
  loading?: boolean
}

const sizeClasses: Record<32 | 44, string> = {
  32: "h-8 min-w-[62px] gap-1 rounded-[10px] px-2.5 py-1.5 text-sm font-medium [&_svg]:size-[18px] [&_svg]:shrink-0",
  44: "h-11 min-w-[62px] gap-1.5 rounded-xl px-4 py-2 text-base font-medium [&_svg]:size-[18px] [&_svg]:shrink-0",
}

const variantClasses: Record<NonNullable<ButtonProps["variant"]>, string> = {
  primary:
    "bg-[rgba(0,0,0,0.9)] text-white hover:bg-[#252525]",
  secondary:
    "bg-[var(--fill-f1,rgba(0,0,0,0.03))] text-[rgba(0,0,0,0.9)] hover:bg-[var(--fill-f2,rgba(0,0,0,0.059))]",
  outline:
    "bg-transparent text-[rgba(0,0,0,0.9)] shadow-[inset_0_0_0_0.5px_var(--separator-s1,rgba(0,0,0,0.13))] hover:bg-[var(--fill-f1,rgba(0,0,0,0.03))]",
}

const disabledClasses =
  "bg-[var(--fill-f1,rgba(0,0,0,0.03))] text-[var(--label-quaternary,rgba(0,0,0,0.25))] shadow-none cursor-not-allowed active:scale-100"

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = "primary",
      size = 32,
      loading = false,
      disabled = false,
      className,
      children,
      ...props
    },
    ref
  ) => {
    const isDisabled = disabled || loading

    return (
      <button
        ref={ref}
        disabled={isDisabled}
        aria-busy={loading || undefined}
        className={cn(
          // 基础结构
          "inline-flex select-none items-center justify-center whitespace-nowrap font-[inherit]",
          // 交互反馈：颜色 150ms；按下 scale(0.97) 120ms 回弹
          "transition-[background-color,color,box-shadow,transform] duration-150 ease-out",
          "active:scale-[0.97] active:duration-[120ms]",
          // 键盘焦点环：2px var(--status-blue)，不位移布局
          "outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--status-blue,#1783ff)]",
          sizeClasses[size],
          // disabled（非 loading）用低对比填充 + labels.quaternary，不触发 hover
          disabled && !loading ? disabledClasses : variantClasses[variant],
          loading && "cursor-default",
          className
        )}
        {...props}
      >
        {loading && (
          <span
            aria-hidden="true"
            className="size-4 shrink-0 animate-spin rounded-full border-2 [border-color:color-mix(in_srgb,currentColor_35%,transparent)] [border-top-color:currentColor]"
          />
        )}
        {children}
      </button>
    )
  }
)
Button.displayName = "Button"

export { Button }
