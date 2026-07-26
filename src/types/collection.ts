/** 模块分类 ID —— 新增模块时在 src/config/categories.ts 里登记即可 */
export type CategoryId = 'movie' | 'game' | 'restaurant'

/** 统一的收藏条目。饭店条目额外使用 district / x / y 字段 */
export interface CollectionEntry {
  id: string
  category: CategoryId
  name: string
  /** 评分：-5 到 5 的整数 */
  rating: number
  /** 年份（电影 / 游戏使用） */
  year?: number
  /** 一句话点评 */
  note?: string
  createdAt: number
  /** 饭店所属深圳行政区 */
  district?: string
  /** 饭店在示意地图上的归一化坐标 0..1 */
  x?: number
  y?: number
  /** 照片（压缩后的 JPEG data URL） */
  photo?: string
  /** 日期（YYYY-MM-DD，可选）：观看 / 游玩 / 探店日期 */
  date?: string
}

export type EntryDraft = Omit<CollectionEntry, 'id' | 'createdAt'>
