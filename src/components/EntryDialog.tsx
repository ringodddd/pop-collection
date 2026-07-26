import { useEffect, useMemo, useRef, useState } from 'react'
import { ImagePlus, RefreshCw, Trash2 } from 'lucide-react'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { RatingSliderInput } from '@/components/RatingSliderInput'
import { ShenzhenMap } from '@/components/ShenzhenMap'
import { categoryById } from '@/config/categories'
import { DISTRICTS, districtByName, nearestDistrict } from '@/data/districts'
import { fileToCompressedDataUrl } from '@/lib/image'
import type { CategoryId, CollectionEntry, EntryDraft } from '@/types/collection'

interface EntryDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  category: CategoryId
  /** 传入则为编辑模式 */
  entry?: CollectionEntry | null
  onSave: (draft: EntryDraft, id?: string) => void
}

const btn =
  'rounded-full px-4 py-2 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-40'

const inputCls = 'border-neutral-200 bg-white focus-visible:ring-1 focus-visible:ring-neutral-300'

export function EntryDialog({ open, onOpenChange, category, entry, onSave }: EntryDialogProps) {
  const cat = categoryById(category)
  const isEdit = !!entry

  const [name, setName] = useState('')
  const [rating, setRating] = useState(3)
  const [year, setYear] = useState<string>('')
  const [note, setNote] = useState('')
  const [district, setDistrict] = useState<string>('')
  const [point, setPoint] = useState<{ x: number; y: number } | null>(null)
  const [photo, setPhoto] = useState<string | null>(null)
  const [photoError, setPhotoError] = useState('')
  const [photoBusy, setPhotoBusy] = useState(false)
  const [date, setDate] = useState('')
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!open) return
    setName(entry?.name ?? '')
    setRating(entry?.rating ?? 3)
    setYear(entry?.year != null ? String(entry.year) : '')
    setNote(entry?.note ?? '')
    setDistrict(entry?.district ?? '')
    setPoint(entry?.x != null && entry?.y != null ? { x: entry.x, y: entry.y } : null)
    setPhoto(entry?.photo ?? null)
    setPhotoError('')
    setPhotoBusy(false)
    setDate(entry?.date ?? '')
  }, [open, entry])

  const handlePhotoPick = async (file: File | undefined) => {
    if (!file) return
    setPhotoBusy(true)
    setPhotoError('')
    try {
      setPhoto(await fileToCompressedDataUrl(file))
    } catch (err) {
      setPhotoError(err instanceof Error ? err.message : '图片处理失败')
    } finally {
      setPhotoBusy(false)
    }
  }

  const yearNum = useMemo(() => {
    const n = parseInt(year, 10)
    return Number.isFinite(n) ? n : undefined
  }, [year])

  const yearInvalid = cat.hasYear && (yearNum == null || yearNum < 1900 || yearNum > 2026)
  const nameInvalid = name.trim().length === 0
  const restaurantInvalid = cat.isMap && !district
  const invalid = nameInvalid || yearInvalid || restaurantInvalid

  const handleMapPick = (x: number, y: number) => {
    setPoint({ x, y })
    setDistrict(nearestDistrict(x, y).name)
  }

  const handleDistrictChange = (d: string) => {
    setDistrict(d)
    // 若尚未点选位置，则放到该区中心
    if (!point) {
      const shape = districtByName(d)
      if (shape) setPoint({ x: shape.cx, y: shape.cy })
    }
  }

  const handleSubmit = () => {
    if (invalid) return
    const draft: EntryDraft = {
      category,
      name: name.trim(),
      rating,
      note: note.trim() || undefined,
      year: cat.hasYear ? yearNum : undefined,
      district: cat.isMap ? district : undefined,
      x: cat.isMap ? point?.x : undefined,
      y: cat.isMap ? point?.y : undefined,
      photo: photo ?? undefined,
      date: date || undefined,
    }
    onSave(draft, entry?.id)
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] overflow-y-auto rounded-2xl border-neutral-200 bg-white shadow-xl sm:max-w-xl">
        <DialogHeader>
          <DialogTitle className="text-lg font-semibold text-neutral-900">
            {cat.emoji} {isEdit ? `编辑${cat.name}` : cat.addLabel}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 pt-1">
          <div className="space-y-1.5">
            <Label htmlFor="entry-name" className="text-sm font-medium text-neutral-700">名称</Label>
            <Input
              id="entry-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={cat.namePlaceholder}
              className={inputCls}
            />
          </div>

          <div className="space-y-1.5">
            <Label className="text-sm font-medium text-neutral-700">评分</Label>
            <RatingSliderInput value={rating} onChange={setRating} accent={cat.color} />
          </div>

          <div className="space-y-1.5">
            <Label className="text-sm font-medium text-neutral-700">照片（可选）</Label>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                void handlePhotoPick(e.target.files?.[0])
                e.target.value = ''
              }}
            />
            {photo ? (
              <div className="space-y-2">
                <img
                  src={photo}
                  alt="条目照片预览"
                  className="aspect-video w-full rounded-xl border border-neutral-200 object-cover"
                />
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={photoBusy}
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex h-8 items-center gap-1.5 rounded-full border border-neutral-200 bg-white px-3 text-xs font-medium text-neutral-600 transition-colors hover:bg-neutral-50 disabled:opacity-40"
                  >
                    <RefreshCw size={12} />
                    重新上传
                  </button>
                  <button
                    type="button"
                    onClick={() => setPhoto(null)}
                    className="inline-flex h-8 items-center gap-1.5 rounded-full border border-neutral-200 bg-white px-3 text-xs font-medium text-neutral-600 transition-colors hover:bg-red-50 hover:text-red-500"
                  >
                    <Trash2 size={12} />
                    移除照片
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                disabled={photoBusy}
                onClick={() => fileInputRef.current?.click()}
                className="flex w-full flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed border-neutral-300 bg-neutral-50/50 py-6 text-neutral-400 transition-colors hover:border-neutral-400 hover:text-neutral-500 disabled:opacity-40"
              >
                <ImagePlus size={20} strokeWidth={1.75} />
                <span className="text-xs font-medium">
                  {photoBusy ? '处理中…' : '点击上传照片（自动压缩）'}
                </span>
              </button>
            )}
            {photoError && <p className="text-xs text-red-500">{photoError}</p>}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="entry-date" className="text-sm font-medium text-neutral-700">
              {cat.dateLabel}（可选）
            </Label>
            <Input
              id="entry-date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className={inputCls}
            />
          </div>

          {cat.hasYear && (
            <div className="space-y-1.5">
              <Label htmlFor="entry-year" className="text-sm font-medium text-neutral-700">
                年份（1900–2026）
              </Label>
              <Input
                id="entry-year"
                type="number"
                min={1900}
                max={2026}
                value={year}
                onChange={(e) => setYear(e.target.value)}
                placeholder="比如：2024"
                className={inputCls}
              />
              {year && yearInvalid && (
                <p className="text-xs text-red-500">请输入 1900 到 2026 之间的年份</p>
              )}
            </div>
          )}

          {cat.isMap && (
            <div className="space-y-1.5">
              <Label className="text-sm font-medium text-neutral-700">所在区 & 地图位置</Label>
              <Select value={district} onValueChange={handleDistrictChange}>
                <SelectTrigger className="border-neutral-200 bg-white">
                  <SelectValue placeholder="选择行政区" />
                </SelectTrigger>
                <SelectContent>
                  {DISTRICTS.map((d) => (
                    <SelectItem key={d.name} value={d.name}>{d.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="text-xs text-neutral-400">
                或直接点击地图放置位置（会自动识别所在区）
              </p>
              <ShenzhenMap onPick={handleMapPick} draftPoint={point} compact />
              {restaurantInvalid && (
                <p className="text-xs text-red-500">请选择所在区或在地图上点一下</p>
              )}
            </div>
          )}

          <div className="space-y-1.5">
            <Label htmlFor="entry-note" className="text-sm font-medium text-neutral-700">一句话点评</Label>
            <Textarea
              id="entry-note"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="随便写点感受……"
              rows={3}
              className={inputCls}
            />
          </div>

          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              className={`${btn} text-neutral-500 hover:bg-neutral-100`}
              onClick={() => onOpenChange(false)}
            >
              取消
            </button>
            <button
              type="button"
              disabled={invalid}
              onClick={handleSubmit}
              className={`${btn} bg-neutral-900 text-white hover:bg-neutral-700`}
            >
              {isEdit ? '保存修改' : '收入馆藏'}
            </button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
