import type { CategoryId } from '@/types/collection'

export interface CategoryConfig {
  id: CategoryId
  /** 模块名，如「电影」 */
  name: string
  emoji: string
  /** 主题色（hex），用于滑杆高亮、地图钉子等需要 hex 的场景 */
  color: string
  /** 极浅底色（hex），用于高亮卡片等小块铺垫 */
  soft: string
  /** 模块页面整体背景（淡 pastel 整页氛围） */
  pageBg: string
  /** Tab / 筛选 chip 激活态（淡雅 pastel） */
  tabActive: string
  /** 分类小胶囊样式 */
  chipClass: string
  /** 是否有年份字段 */
  hasYear: boolean
  /** 是否是地图模块（饭店） */
  isMap: boolean
  /** 添加按钮文案 */
  addLabel: string
  /** 名称输入框占位 */
  namePlaceholder: string
  /** 日期字段标签，如「观看日期」 */
  dateLabel: string
  /** 卡片上日期前缀，如「观看于」 */
  datePrefix: string
}

/**
 * 模块中心配置：以后想加新模块（比如「书籍」「音乐」），
 * 在这里加一条配置 + 在 CategoryId 里补一个类型即可。
 */
export const CATEGORIES: CategoryConfig[] = [
  {
    id: 'movie',
    name: '电影',
    emoji: '🎬',
    color: '#22C55E',
    soft: '#F0FDF4',
    pageBg: 'bg-green-50',
    tabActive: 'border-green-200 bg-green-100 text-green-700',
    chipClass: 'bg-green-100 text-green-700',
    hasYear: true,
    isMap: false,
    addLabel: '添加电影',
    namePlaceholder: '比如：霸王别姬',
    dateLabel: '观看日期',
    datePrefix: '观看于',
  },
  {
    id: 'game',
    name: '游戏',
    emoji: '🎮',
    color: '#3B82F6',
    soft: '#EFF6FF',
    pageBg: 'bg-blue-50',
    tabActive: 'border-blue-200 bg-blue-100 text-blue-700',
    chipClass: 'bg-blue-100 text-blue-700',
    hasYear: true,
    isMap: false,
    addLabel: '添加游戏',
    namePlaceholder: '比如：塞尔达传说',
    dateLabel: '游玩日期',
    datePrefix: '游玩于',
  },
  {
    id: 'restaurant',
    name: '饭店',
    emoji: '🍜',
    color: '#F97316',
    soft: '#FFF7ED',
    pageBg: 'bg-orange-50',
    tabActive: 'border-orange-200 bg-orange-100 text-orange-700',
    chipClass: 'bg-orange-100 text-orange-700',
    hasYear: false,
    isMap: true,
    addLabel: '添加饭店',
    namePlaceholder: '比如：八合里海记',
    dateLabel: '探店日期',
    datePrefix: '探店于',
  },
]

export const categoryById = (id: CategoryId): CategoryConfig =>
  CATEGORIES.find((c) => c.id === id) ?? CATEGORIES[0]
