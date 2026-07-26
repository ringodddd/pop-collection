import { useEffect, useMemo, useRef, useState } from 'react'
import { ImagePlus, RefreshCw, Trash2, X } from 'lucide-react'
import * as DialogPrimitive from '@radix-ui/react-dialog'
import { Dialog, DialogOverlay } from '@/components/ui/dialog'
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
import { Button } from '@/components/Button'
import { toast } from '@/components/Toast'
import { RatingSliderInput } from '@/components/RatingSliderInput'
import { ShenzhenMap } from '@/components/ShenzhenMap'
import { categoryById } from '@/config/categories'
import { DISTRICTS, districtByName, nearestDistrict } from '@/data/districts'
import { fileToCompressedDataUrl } from '@/lib/image'
import { cn } from '@/lib/utils'
import type { CategoryId, CollectionEntry, EntryDraft } from '@/types/collection'

interface EntryDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  category: CategoryId
  /** 传入则为编辑模式 */
  entry?: CollectionEntry | null
  onSave: (draft: EntryDraft, id?: string) => void
}

/** 表单字段快照：用于脏检查（对比初始值） */
interface FormSnapshot {
  name: string
  rating: number
  year: string
  note: string
  district: string
  point: { x: number; y: number } | null
  photo: string | null
  date: string
}

/** 统一输入框：h-10 / 圆角 12 / fills.f1 底（边框同底色、视觉不可见）/ 聚焦环 status-blue */
const inputCls =
  'h-10 rounded-xl border-transparent bg-fill-f1 shadow-none focus-visible:border-transparent focus-visible:ring-1 focus-visible:ring-status-blue'
/** textarea 同风格；rows=3 需要自然高度，故用 min-h-10 */
const textareaCls =
  'min-h-10 rounded-xl border-transparent bg-fill-f1 shadow-none focus-visible:border-transparent focus-visible:ring-1 focus-visible:ring-status-blue'
/** 校验失败时输入框描边 0.5px status-danger */
const inputErrorCls = 'border-[0.5px] border-status-danger'
const labelCls = 'text-sm font-normal text-neutral-700'
const errorCls = 'text-sm text-status-danger'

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

  /** 打开时的初始快照（脏检查基准） */
  const initialRef = useRef<FormSnapshot | null>(null)
  /** 「继续编辑」返回表单时跳过重置，保留已填内容 */
  const resumeRef = useRef(false)
  /** 未保存变更确认层 */
  const [confirmDiscard, setConfirmDiscard] = useState(false)
  const keepBtnRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    if (resumeRef.current) {
      resumeRef.current = false
      return
    }
    const init: FormSnapshot = {
      name: entry?.name ?? '',
      rating: entry?.rating ?? 3,
      year: entry?.year != null ? String(entry.year) : '',
      note: entry?.note ?? '',
      district: entry?.district ?? '',
      point: entry?.x != null && entry?.y != null ? { x: entry.x, y: entry.y } : null,
      photo: entry?.photo ?? null,
      date: entry?.date ?? '',
    }
    initialRef.current = init
    setName(init.name)
    setRating(init.rating)
    setYear(init.year)
    setNote(init.note)
    setDistrict(init.district)
    setPoint(init.point)
    setPhoto(init.photo)
    setPhotoError('')
    setPhotoBusy(false)
    setDate(init.date)
  }, [open, entry])

  /** 脏检查：当前表单值与初始快照逐项对比 */
  const isDirty = useMemo(() => {
    const init = initialRef.current
    if (!open || !init) return false
    return (
      name !== init.name ||
      rating !== init.rating ||
      year !== init.year ||
      note !== init.note ||
      district !== init.district ||
      date !== init.date ||
      photo !== init.photo ||
      (point?.x ?? null) !== (init.point?.x ?? null) ||
      (point?.y ?? null) !== (init.point?.y ?? null)
    )
  }, [open, name, rating, year, note, district, date, photo, point])

  /** 请求关闭：干净表单直接关；脏表单先关表单弹窗，再弹确认层（两者不堆叠） */
  function requestClose() {
    if (!isDirty) {
      onOpenChange(false)
      return
    }
    onOpenChange(false)
    setConfirmDiscard(true)
  }

  const handleOpenChange = (v: boolean) => {
    if (v) onOpenChange(true)
    else requestClose()
  }

  /** 回到表单，已填内容原样保留 */
  function keepEditing() {
    resumeRef.current = true
    setConfirmDiscard(false)
    onOpenChange(true)
  }

  /** 放弃修改：确认层关闭；表单已关，下次打开会按初始值重置 */
  function abandonChanges() {
    setConfirmDiscard(false)
  }

  // 确认层：初始焦点落在「继续编辑」（安全选项）；Esc 等同继续编辑
  useEffect(() => {
    if (!confirmDiscard) return
    keepBtnRef.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        e.stopPropagation()
        keepEditing()
      }
    }
    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  }, [confirmDiscard])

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
    toast('已收入馆藏')
    onOpenChange(false)
  }

  return (
    <>
      <Dialog open={open} onOpenChange={handleOpenChange}>
        <DialogPrimitive.Portal>
          <DialogOverlay className="z-[var(--z-modal-backdrop)] bg-mask" />
          <DialogPrimitive.Content
            className={cn(
              'fixed left-[50%] top-[50%] grid w-full max-w-[calc(100%-2rem)] translate-x-[-50%] translate-y-[-50%] gap-4 border p-6 shadow-lg outline-none duration-200 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95',
              'z-[var(--z-modal)] max-h-[92vh] overflow-y-auto rounded-2xl border-neutral-200 bg-white shadow-xl sm:max-w-[560px]',
            )}
          >
            <DialogPrimitive.Title className="text-base font-medium text-neutral-900">
              {isEdit ? `编辑${cat.name}` : cat.addLabel}
            </DialogPrimitive.Title>
            <DialogPrimitive.Close
              aria-label="关闭"
              className="absolute right-4 top-4 flex size-8 items-center justify-center rounded-lg bg-black/5 text-neutral-500 transition-colors hover:bg-black/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-status-blue"
            >
              <X size={18} />
            </DialogPrimitive.Close>

            <div className="space-y-4 pt-1">
              <div className="space-y-1.5">
                <Label htmlFor="entry-name" className={labelCls}>名称</Label>
                <Input
                  id="entry-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={cat.namePlaceholder}
                  className={inputCls}
                />
              </div>

              <div className="space-y-1.5">
                <Label className={labelCls}>评分</Label>
                <RatingSliderInput value={rating} onChange={setRating} accent={cat.color} />
              </div>

              <div className="space-y-1.5">
                <Label className={labelCls}>照片（可选）</Label>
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
                {photoError && <p className={errorCls}>{photoError}</p>}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="entry-date" className={labelCls}>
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
                  <Label htmlFor="entry-year" className={labelCls}>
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
                    className={cn(inputCls, year && yearInvalid && inputErrorCls)}
                  />
                  {year && yearInvalid && (
                    <p className={errorCls}>请输入 1900 到 2026 之间的年份</p>
                  )}
                </div>
              )}

              {cat.isMap && (
                <div className="space-y-1.5">
                  <Label className={labelCls}>所在区 & 地图位置</Label>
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
                    <p className={errorCls}>请选择所在区或在地图上点一下</p>
                  )}
                </div>
              )}

              <div className="space-y-1.5">
                <Label htmlFor="entry-note" className={labelCls}>一句话点评</Label>
                <Textarea
                  id="entry-note"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="随便写点感受……"
                  rows={3}
                  className={textareaCls}
                />
              </div>

              <div className="flex justify-end gap-2 pt-1">
                <Button type="button" variant="secondary" onClick={requestClose}>
                  取消
                </Button>
                <Button type="button" variant="primary" disabled={invalid} onClick={handleSubmit}>
                  {isEdit ? '保存修改' : '收入馆藏'}
                </Button>
              </div>
            </div>
          </DialogPrimitive.Content>
        </DialogPrimitive.Portal>
      </Dialog>

      {/* 未保存变更确认层：表单弹窗关闭后再出现，不堆叠 */}
      {confirmDiscard && (
        <div
          className="fixed inset-0 z-[var(--z-dialog)] flex items-center justify-center bg-mask p-4"
          onClick={keepEditing}
        >
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="discard-title"
            className="w-[360px] max-w-full rounded-2xl bg-white p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 id="discard-title" className="text-base font-medium text-neutral-900">
              放弃未保存的修改？
            </h3>
            <p className="mt-2 text-sm text-neutral-500">
              你修改的内容还没有保存。放弃后将无法恢复；选择「继续编辑」会回到表单，已填内容原样保留。
            </p>
            <div className="mt-5 flex flex-col gap-2">
              <Button
                ref={keepBtnRef}
                type="button"
                variant="secondary"
                className="w-full"
                onClick={keepEditing}
              >
                继续编辑
              </Button>
              <Button
                type="button"
                variant="outline"
                className="w-full text-status-danger"
                onClick={abandonChanges}
              >
                放弃修改
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
