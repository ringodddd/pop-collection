import { useMemo, useRef } from 'react'
import { DISTRICTS, MAP_H, MAP_W } from '@/data/districts'
import { ratingColor } from '@/lib/rating'
import type { CollectionEntry } from '@/types/collection'

interface ShenzhenMapProps {
  entries?: CollectionEntry[]
  /** 点击地图（用于选址），返回归一化坐标 */
  onPick?: (x: number, y: number) => void
  /** 点击钉子 */
  onPinClick?: (id: string) => void
  /** 当前高亮 / 选中的条目 id */
  selectedId?: string | null
  /** 选址模式下的临时标记 */
  draftPoint?: { x: number; y: number } | null
  compact?: boolean
}

/** 深圳 10 区示意图（非真实地图），支持点选与饭店钉子 */
export function ShenzhenMap({ entries = [], onPick, onPinClick, selectedId, draftPoint, compact }: ShenzhenMapProps) {
  const svgRef = useRef<SVGSVGElement>(null)

  const pins = useMemo(
    () => entries.filter((e) => typeof e.x === 'number' && typeof e.y === 'number'),
    [entries],
  )

  const handleClick = (ev: React.MouseEvent<SVGSVGElement>) => {
    if (!onPick || !svgRef.current) return
    const svg = svgRef.current
    const pt = svg.createSVGPoint()
    pt.x = ev.clientX
    pt.y = ev.clientY
    const ctm = svg.getScreenCTM()
    if (!ctm) return
    const p = pt.matrixTransform(ctm.inverse())
    onPick(
      Math.min(1, Math.max(0, p.x / MAP_W)),
      Math.min(1, Math.max(0, p.y / MAP_H)),
    )
  }

  return (
    <svg
      ref={svgRef}
      viewBox={`0 0 ${MAP_W} ${MAP_H}`}
      className={`w-full select-none rounded-2xl border border-neutral-200 bg-[#F7F9FB] ${onPick ? 'cursor-crosshair' : ''}`}
      onClick={handleClick}
      role="img"
      aria-label="深圳示意地图"
    >
      {!compact && (
        <text x="500" y="40" textAnchor="middle" fontSize="15" fontWeight={500} fill="#86868B">
          深圳 · 示意地图（非精确地理）
        </text>
      )}

      {DISTRICTS.map((d) => (
        <g key={d.name}>
          <polygon
            points={d.points}
            fill="#FFFFFF"
            stroke="#E5E5EA"
            strokeWidth={1.5}
            strokeLinejoin="round"
            className="transition-colors hover:fill-[#F5F5F7]"
          />
          <text
            x={d.lx}
            y={d.ly}
            textAnchor="middle"
            dominantBaseline="middle"
            fontSize={compact ? 14 : 16}
            fontWeight={500}
            fill="#86868B"
            pointerEvents="none"
          >
            {d.name.replace('区', '').replace('新区', '')}
          </text>
        </g>
      ))}

      {/* 饭店钉子：实心评分色 + 白描边，大小随评分 */}
      {pins.map((e) => {
        const px = (e.x ?? 0) * MAP_W
        const py = (e.y ?? 0) * MAP_H
        // 半径下限 7px，避免低评分钉子过小难点击
        const r = Math.max(7, 9 + Math.max(-5, Math.min(5, e.rating)) * 1.4)
        const isSel = e.id === selectedId
        return (
          <g
            key={e.id}
            transform={`translate(${px},${py})`}
            role="button"
            tabIndex={0}
            aria-label={`${e.name}，评分 ${e.rating}`}
            onClick={(ev) => {
              ev.stopPropagation()
              onPinClick?.(e.id)
            }}
            onKeyDown={(ev) => {
              if (ev.key === 'Enter' || ev.key === ' ') {
                ev.preventDefault()
                ev.stopPropagation()
                onPinClick?.(e.id)
              }
            }}
            className="group cursor-pointer outline-none"
          >
            {/* 透明热区：保证至少 16px 半径的可点击面积 */}
            <circle r={Math.max(16, r + 4)} fill="transparent" />
            {isSel && <circle r={r + 6} fill="none" stroke="#3A3A3C" strokeWidth={1.5} strokeDasharray="4 3" pointerEvents="none" />}
            {/* 键盘 focus-visible：status-blue 虚线圈 */}
            <circle
              r={r + 9}
              fill="none"
              stroke="var(--status-blue, #1783ff)"
              strokeWidth={2}
              strokeDasharray="4 3"
              pointerEvents="none"
              className="opacity-0 transition-opacity group-focus-visible:opacity-100"
            />
            <circle
              r={r}
              fill={ratingColor(e.rating)}
              stroke="#FFFFFF"
              strokeWidth={2}
              className="drop-shadow-sm"
            />
            <text
              y={3.5}
              textAnchor="middle"
              fontSize={10.5}
              fontWeight={600}
              fill="#fff"
              pointerEvents="none"
            >
              {e.rating > 0 ? `+${e.rating}` : e.rating}
            </text>
            <title>{`${e.name}（${e.district ?? '未知'}）`}</title>
          </g>
        )
      })}

      {/* 选址中的临时标记 */}
      {draftPoint && (
        <g transform={`translate(${draftPoint.x * MAP_W},${draftPoint.y * MAP_H})`} pointerEvents="none">
          <circle r={13} fill="#1783ff" fillOpacity={0.15} stroke="#1783ff" strokeWidth={1.5} />
          <circle r={4.5} fill="#1783ff" stroke="#fff" strokeWidth={1.5} />
        </g>
      )}
    </svg>
  )
}
