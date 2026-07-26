/** 评分语义：-5..5 */
export const RATING_LABELS: Record<number, string> = {
  5: '超爱',
  4: '很喜欢',
  3: '喜欢',
  2: '还不错',
  1: '凑合',
  0: '一般',
  '-1': '不太行',
  '-2': '失望',
  '-3': '后悔',
  '-4': '很难顶',
  '-5': '踩雷',
}

export const ratingLabel = (r: number): string => RATING_LABELS[r] ?? '一般'

/** 评分胶囊样式：正分状态绿（status-green #16c456）、负分与 0 均为中性灰（label/fill 语义令牌） */
export function ratingBadgeClass(r: number): string {
  if (r > 0) return 'border-status-green/25 bg-status-green/10 text-status-green'
  return 'border-separator bg-fill-f2 text-label-tertiary'
}

/** 实心不透明评分角标（用于照片卡片上，任何图片底色都清晰）：正分实心状态绿、负分/0 实心中性灰 */
export function ratingSolidClass(r: number): string {
  if (r > 0) return 'bg-status-green text-white'
  if (r < 0) return 'bg-label-tertiary text-white'
  return 'bg-label-quaternary text-white'
}

/** 评分对应的颜色值（地图钉子等场景用），与 ratingSolidClass 同色系、同源设计令牌 */
export function ratingColor(r: number): string {
  if (r > 0) return '#16c456' /* var(--status-green) */
  if (r < 0) return 'rgba(0,0,0,0.45)' /* var(--label-tertiary) */
  return 'rgba(0,0,0,0.3)' /* var(--label-quaternary) */
}

/** 带符号的评分文案，如 +4 / -2 / 0 */
export const formatRating = (r: number): string => (r > 0 ? `+${r}` : `${r}`)
