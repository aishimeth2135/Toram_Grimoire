import type { ItemPrice } from '@/stores/app/datas/utils/DownloadItemPriceDataset'

import additional from '@/assets/images/character/equipment/additional.png'
import armor from '@/assets/images/character/equipment/body-normal.png'
import bow from '@/assets/images/character/equipment/bow.png'
import bowgun from '@/assets/images/character/equipment/bowgun.png'
import halberd from '@/assets/images/character/equipment/halberd.png'
import katana from '@/assets/images/character/equipment/katana.png'
import knuckle from '@/assets/images/character/equipment/knuckle.png'
import magicDevice from '@/assets/images/character/equipment/magic-device.png'
import oneHandSword from '@/assets/images/character/equipment/one-hand-sword.png'
import special from '@/assets/images/character/equipment/special.png'
import staff from '@/assets/images/character/equipment/staff.png'
import twoHandSword from '@/assets/images/character/equipment/two-hand-sword.png'

// Seed IDs are stable across translations and subsequent renames.
const weapons = [
  oneHandSword,
  twoHandSword,
  bow,
  bowgun,
  staff,
  magicDevice,
  knuckle,
  halberd,
  katana,
]
const armors = [armor, additional, special]
const icons = [...weapons, ...weapons, ...armors, ...armors]

export function equipmentIcon(id: number): string | undefined {
  return icons[id - 1]
}

export const groups = ['weapon', 'armor', 'other'] as const

export function groupOf(id: number) {
  if (id <= 18 || id === 26) {
    return 'weapon'
  }
  return id <= 24 ? 'armor' : 'other'
}

const millions = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 })

export function priceLabel(price: number) {
  if (price > 0 && price < 5000) {
    return '<0.01M'
  }
  return millions.format(price / 1_000_000) + 'M'
}

const day = 86_400_000
const offset = 8 * 3_600_000

export function taipei(date: Date) {
  return new Date(date.getTime() + offset)
    .toISOString()
    .slice(0, 19)
    .replaceAll('-', '/')
    .replace('T', ' ')
}

export function recordLabel(record: ItemPrice, observation = false) {
  if (!observation && record.updatedAt) {
    return taipei(record.updatedAt)
  }

  const label = taipei(record.recordedAt)
  return record.precision === 'day' ? label.slice(0, 10) : label
}

export function recordDateTime(record: ItemPrice) {
  if (record.updatedAt) {
    return record.updatedAt.toISOString()
  }

  return record.precision === 'day'
    ? recordLabel(record).replaceAll('/', '-')
    : record.recordedAt.toISOString()
}

// Use Taiwan civil time and clamp e.g. March 31 to the last day of February.
function monthBefore(timestamp: number) {
  const date = new Date(timestamp + offset)
  const originalDay = date.getUTCDate()
  date.setUTCDate(0)
  date.setUTCDate(Math.min(originalDay, date.getUTCDate()))
  return date.getTime() - offset
}

export function summarize(prices: ItemPrice[]) {
  const latest = prices[0]
  if (!latest) {
    return null
  }

  const end = latest.recordedAt.getTime()
  const start = monthBefore(end)
  const monthly: ItemPrice[] = []
  let low = latest.price
  let high = latest.price
  let count = 0
  for (const record of prices) {
    const time = record.recordedAt.getTime()
    if (time < start) {
      break
    }
    monthly.push(record)
    if (time >= end - 7 * day) {
      low = Math.min(low, record.price)
      high = Math.max(high, record.price)
      count += 1
    }
  }
  return { low, high, count, monthly, start }
}
