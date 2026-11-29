import type ItemsSystem from '@/lib/Items'
import { type BagCrystal, type BagItemObtain, BagItemRecipeMaterial } from '@/lib/Items/BagItem'

import type { CrystalRows } from './CrystalDatasetRows'
import { parseStatValueDataRaw } from './utils'

export function LoadCrystals(root: ItemsSystem, rows: CrystalRows) {
  const byId = new Map<string, BagCrystal>()
  const links: { crystal: BagCrystal; target: string }[] = []
  let crystal: BagCrystal | undefined
  let obtain: BagItemObtain | undefined
  for (const row of rows) {
    if (row.header) {
      const { id, category, bossCategory, name, legacyName } = row.header
      crystal = root.appendCrystal(id, row.localizedName, category, bossCategory, name, legacyName)
      byId.set(id, crystal)
      obtain = undefined
    }
    if (!crystal || !row.key) {
      continue
    }

    if (row.group === 'stats') {
      const { type, value } = parseStatValueDataRaw(row.value)
      crystal.appendStat(row.key, Number(value), type, row.restriction)
    } else if (row.group === 'obtain') {
      if (row.start) {
        obtain = crystal.appendObtain()
      }
      if (!obtain) {
        throw new Error('Invalid crystal obtain')
      }
      if (row.key === 'name') {
        const [name, suffix] = row.value.split('@')
        obtain.name = name
        obtain.nameSuffix = suffix
      } else if (
        row.key === 'map' ||
        row.key === 'dye' ||
        row.key === 'npc' ||
        row.key === 'type'
      ) {
        if (row.value) {
          obtain[row.key] = row.value
        }
      }
    } else if (row.group === 'recipe') {
      const recipe = crystal.recipe ?? (crystal.recipe = {})
      if (row.materials) {
        recipe.materials = row.materials.map(({ name, quantity }) =>
          BagItemRecipeMaterial.create(name, quantity)
        )
      } else if (
        row.key === 'item_level' ||
        row.key === 'item_difficulty' ||
        row.key === 'potential' ||
        row.key === 'cost'
      ) {
        recipe[row.key] = Number(row.value)
      }
    } else if (row.group === 'meta') {
      if (row.key === 'enhancer') {
        links.push({ crystal, target: row.value })
      } else if (row.key === 'tradable' || row.key === 'sellable') {
        crystal[row.key] = row.value === '1'
      } else if (row.key === 'caption') {
        crystal.setExtra().caption = row.value
      }
    }
  }
  for (const { crystal: dependent, target } of links) {
    const predecessor = byId.get(target)
    if (!predecessor) {
      throw new Error('Invalid crystal enhancer')
    }
    dependent.setEnhancer(predecessor)
  }
}
