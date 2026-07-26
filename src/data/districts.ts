/**
 * 深圳 10 区示意地图数据（非真实地理边界，风格化多边形）。
 * 坐标基于 viewBox 0 0 1000 620。
 */
export interface DistrictShape {
  name: string
  points: string
  /** 标签位置（viewBox 坐标） */
  lx: number
  ly: number
  /** 归一化中心点，用于放置未手动点选的饭店 */
  cx: number
  cy: number
}

export const MAP_W = 1000
export const MAP_H = 620

export const DISTRICTS: DistrictShape[] = [
  { name: '光明区',   points: '240,60 420,60 435,170 250,170',                        lx: 337, ly: 122, cx: 0.336, cy: 0.185 },
  { name: '宝安区',   points: '70,170 250,170 240,330 60,310 40,230',                 lx: 145, ly: 252, cx: 0.145, cy: 0.4 },
  { name: '龙华区',   points: '250,170 435,170 480,260 360,320 240,330',              lx: 355, ly: 245, cx: 0.355, cy: 0.395 },
  { name: '龙岗区',   points: '480,180 760,140 820,300 640,380 480,320 480,260',      lx: 640, ly: 262, cx: 0.64, cy: 0.42 },
  { name: '坪山区',   points: '760,140 940,160 950,300 820,300',                      lx: 862, ly: 228, cx: 0.862, cy: 0.365 },
  { name: '南山区',   points: '60,310 240,330 300,410 250,500 90,460',                lx: 182, ly: 408, cx: 0.182, cy: 0.655 },
  { name: '福田区',   points: '300,410 240,330 360,320 430,400 380,470 310,462',      lx: 338, ly: 402, cx: 0.338, cy: 0.645 },
  { name: '罗湖区',   points: '430,400 360,320 480,320 545,380 500,450 380,470',      lx: 455, ly: 395, cx: 0.455, cy: 0.635 },
  { name: '盐田区',   points: '545,380 640,380 685,430 590,470 500,450',              lx: 590, ly: 428, cx: 0.59, cy: 0.685 },
  { name: '大鹏新区', points: '590,470 685,430 790,470 765,575 620,585 555,530',      lx: 672, ly: 522, cx: 0.672, cy: 0.84 },
]

export const districtByName = (name?: string): DistrictShape | undefined =>
  DISTRICTS.find((d) => d.name === name)

/** 找距离某个归一化坐标最近的区 */
export function nearestDistrict(x: number, y: number): DistrictShape {
  let best = DISTRICTS[0]
  let bestD = Infinity
  for (const d of DISTRICTS) {
    const dd = (d.cx - x) ** 2 + ((d.cy - y) * (MAP_H / MAP_W)) ** 2
    if (dd < bestD) {
      bestD = dd
      best = d
    }
  }
  return best
}
