import { useCallback, useEffect, useState } from 'react'
import type { CollectionEntry, EntryDraft } from '@/types/collection'

const STORAGE_KEY = 'pop-collection:entries:v1'

function seedEntries(): CollectionEntry[] {
  const now = Date.now()
  const base: Array<Omit<CollectionEntry, 'id' | 'createdAt'>> = [
    { category: 'movie', name: '霸王别姬', year: 1993, rating: 5, note: '华语电影天花板，程蝶衣让人心碎。' },
    { category: 'movie', name: '千与千寻', year: 2001, rating: 4, note: '每年都想重看一遍的吉卜力。' },
    { category: 'movie', name: '流浪地球2', year: 2023, rating: 3, note: '视效炸裂，剧情稍满。' },
    { category: 'game', name: '塞尔达传说：旷野之息', year: 2017, rating: 5, note: '开放世界的教科书。' },
    { category: 'game', name: '黑神话：悟空', year: 2024, rating: 4, note: '国产 3A 的排面， boss 战过瘾。' },
    { category: 'game', name: '星露谷物语', year: 2016, rating: 3, note: '种田钓鱼，治愈但费肝。' },
    { category: 'restaurant', name: '八合里海记牛肉店', rating: 5, note: '潮汕牛肉火锅，匙柄必点。', district: '南山区', x: 0.2, y: 0.62 },
    { category: 'restaurant', name: '蘩楼', rating: 4, note: '早茶点心很稳，虾饺大颗。', district: '福田区', x: 0.36, y: 0.66 },
    { category: 'restaurant', name: '光明招待所乳鸽', rating: -1, note: '名气大于味道，性价比一般。', district: '光明区', x: 0.32, y: 0.15 },
  ]
  return base.map((e, i) => ({
    ...e,
    id: `seed-${i + 1}`,
    createdAt: now - (base.length - i) * 60_000,
  }))
}

function loadEntries(): CollectionEntry[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return seedEntries()
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed) || parsed.length === 0) return seedEntries()
    return parsed as CollectionEntry[]
  } catch {
    return seedEntries()
  }
}

/** 收藏数据的本地持久化仓库（localStorage） */
export function useCollection() {
  const [entries, setEntries] = useState<CollectionEntry[]>(() => loadEntries())

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(entries))
    } catch {
      // 存储失败（如隐私模式）时静默降级为内存态
    }
  }, [entries])

  const addEntry = useCallback((draft: EntryDraft): CollectionEntry => {
    const entry: CollectionEntry = {
      ...draft,
      id: `e-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
      createdAt: Date.now(),
    }
    setEntries((prev) => [entry, ...prev])
    return entry
  }, [])

  const updateEntry = useCallback((id: string, draft: EntryDraft) => {
    setEntries((prev) => prev.map((e) => (e.id === id ? { ...e, ...draft, id } : e)))
  }, [])

  const removeEntry = useCallback((id: string) => {
    setEntries((prev) => prev.filter((e) => e.id !== id))
  }, [])

  return { entries, addEntry, updateEntry, removeEntry }
}
