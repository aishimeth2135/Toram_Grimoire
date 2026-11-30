import { BagConsumablesRoot, BagItemRecipeMaterial } from '@/lib/Items/BagItem'

import {
  type ConsumablesDatasetItem,
  consumableCategories,
  consumableObtainCategories,
} from './ConsumablesDatasetRows'
import { parseStatValueDataRaw } from './utils'

export function LoadConsumables(items: ConsumablesDatasetItem[]) {
  const root = BagConsumablesRoot.create()
  const categories = consumableCategories.map((name, id) => {
    const category = root.appendCategory(String(id), name)
    return consumableObtainCategories.map((label, code) =>
      category.appendObtainCategory(String(code), label)
    )
  })
  for (const item of items) {
    const consumable = categories[item.category][item.obtainCategory].appendConsumable(
      item.id,
      item.name,
      item.legacyId
    )
    for (const { key, value, restriction } of item.stats) {
      const stat = parseStatValueDataRaw(value)
      consumable.appendStat(key, Number(stat.value), stat.type, restriction)
    }
    for (const obtain of item.obtains) {
      const entry = consumable.appendObtain()
      const { name, ...fields } = obtain
      Object.assign(entry, fields)
      if (name) {
        const [source, ...suffix] = name.split('@')
        entry.name = source
        if (suffix.length) {
          entry.nameSuffix = suffix.join('@')
        }
      }
    }
    if (item.recipe) {
      const { materials, ...recipe } = item.recipe
      consumable.recipe = {
        ...recipe,
        materials: materials?.map(({ name, quantity }) =>
          BagItemRecipeMaterial.create(name, quantity)
        ),
      }
    }
    consumable.heal = item.heal
    consumable.duration = item.duration
    consumable.tradable = item.meta.tradable
    consumable.sellable = item.meta.sellable
    consumable.storable = item.meta.storable
    if (item.meta.caption) {
      consumable.setExtra().caption = item.meta.caption
    }
  }
  return root
}
