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

/** 评分胶囊样式：正分淡绿、负分与 0 均为中性灰 */
export function ratingBadgeClass(r: number): string {
  if (r > 0) return 'border-green-200 bg-green-50 text-green-600'
  return 'border-neutral-200 bg-neutral-100 text-neutral-500'
}

/** 实心不透明评分角标（用于照片卡片上，任何图片底色都清晰）：正分实心绿、负分/0 实心灰 */
export function ratingSolidClass(r: number): string {
  if (r > 0) return 'bg-green-500 text-white'
  if (r < 0) return 'bg-neutral-500 text-white'
  return 'bg-neutral-400 text-white'
}

/** 评分对应的颜色 hex（地图钉子等场景用），与 ratingSolidClass 同色系 */
export function ratingColor(r: number): string {
  if (r > 0) return '#22C55E'
  if (r < 0) return '#737373'
  return '#A3A3A3'
}

/** 带符号的评分文案，如 +4 / -2 / 0 */
export const formatRating = (r: number): string => (r > 0 ? `+${r}` : `${r}`)
