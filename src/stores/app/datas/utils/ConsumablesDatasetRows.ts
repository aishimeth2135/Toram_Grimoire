export const consumablesBaseHeader = [
  'id',
  'name',
  'category',
  'obtain_category',
  'legacy_id',
  'group',
  'key',
  'value',
  'restriction',
] as const

export const consumableCategories = [
  '單次回復',
  'HP增加類',
  'HP回復類',
  'MP增加類',
  'MP回復類',
  'ATK類',
  'MATK類',
  '屬性強化類',
  'ASPD類',
  'CSPD類',
  '命中類',
  '迴避類',
  '物理抗性類',
  '魔法抗性類',
  '屬性抗性類',
  '疫苗類',
  '參拜類',
] as const
export const consumableObtainCategories = [
  '合成類(通常)',
  '合成類(活動)',
  '掉落(通常)',
  '掉落(活動)',
] as const
const groupOrder = ['', 'stats', 'recipe', 'obtain', 'heal', 'duration', 'meta'] as const
const obtainKeys = ['type', 'name', 'map', 'dye', 'npc', 'event'] as const
const recipeKeys = ['item_level', 'item_difficulty', 'cost', 'potential', 'set'] as const
const flags = ['tradable', 'sellable', 'storable'] as const

type Obtain = Partial<Record<(typeof obtainKeys)[number], string>>
type Material = { name: string; quantity: number }
type Recipe = Partial<Record<(typeof recipeKeys)[number], number>> & { materials?: Material[] }
type Group = (typeof groupOrder)[number]
export interface ConsumablesDatasetItem {
  id: string
  legacyId: string | null
  name: string
  category: number
  obtainCategory: number
  stats: { key: string; value: string; restriction: string }[]
  obtains: Obtain[]
  recipe: Recipe | null
  heal: { hp?: string; mp?: string }
  duration: { time?: string; cycle?: number }
  meta: Record<(typeof flags)[number], boolean> & { caption: string }
}

const unsigned = (value: string) =>
  /^(?:0|[1-9][0-9]*)$/.test(value) && Number.isSafeInteger(Number(value))

function invalid(line: number): never {
  throw new Error('Invalid consumables CSV row ' + line)
}

function parseMaterials(value: string, line: number) {
  return value.split(',').map(part => {
    const [name, quantity, ...extra] = part.split('#')
    if (!name.trim() || !unsigned(quantity ?? '') || extra.length) {
      invalid(line)
    }
    return { name, quantity: Number(quantity) }
  })
}

function appendField(
  item: ConsumablesDatasetItem,
  group: Group,
  key: string,
  value: string,
  restriction: string,
  line: number
) {
  if (group === 'stats') {
    const amount = Number(value.replace(/[%~]$/, ''))
    if (
      !/^[^\s%~]+$/.test(key) ||
      !/^[+-]?(?:[0-9]+(?:\.[0-9]+)?|\.[0-9]+)(?:e[+-]?[0-9]+)?[%~]?$/i.test(value) ||
      !Number.isFinite(amount)
    ) {
      invalid(line)
    }
    item.stats.push({ key, value, restriction })
  } else if (group === 'recipe' && item.recipe) {
    if (key === 'materials') {
      item.recipe.materials = parseMaterials(value, line)
    } else {
      const field = recipeKeys.find(entry => entry === key)
      if (!field || !unsigned(value) || (field === 'set' && value === '0')) {
        invalid(line)
      }
      item.recipe[field] = Number(value)
    }
  } else if (group === 'obtain') {
    const field = obtainKeys.find(entry => entry === key)
    const obtain = item.obtains.at(-1)
    if (!field || !obtain || (!value && field !== 'type')) {
      invalid(line)
    }
    if (value) {
      obtain[field] = field === 'type' && value === 'boss,mob' ? 'world_drop' : value
    }
  } else if (group === 'heal' && (key === 'hp' || key === 'mp')) {
    if (!/^[0-9]+(?:\.[0-9]+)?%?$/.test(value)) {
      invalid(line)
    }
    item.heal[key] = value
  } else if (group === 'duration') {
    if (key === 'time' && /^[0-9]+:[0-5][0-9]$/.test(value)) {
      item.duration.time = value
    } else if (key === 'cycle' && unsigned(value) && value !== '0' && item.duration.time) {
      item.duration.cycle = Number(value)
    } else {
      invalid(line)
    }
  } else if (group === 'meta') {
    if (key === 'caption') {
      item.meta.caption = value
    } else {
      const flag = flags.find(entry => entry === key)
      if (!flag || !/^[01]$/.test(value)) {
        invalid(line)
      }
      item.meta[flag] = value === '1'
    }
  } else {
    invalid(line)
  }
}

export function parseConsumablesRows(rows: string[][]) {
  const items: ConsumablesDatasetItem[] = []
  const aliases = new Set<string>()
  let item: ConsumablesDatasetItem | undefined
  let group: Group = ''
  let keys = new Set<string>()
  let priorId = 0
  for (const [index, row] of rows.slice(1).entries()) {
    const line = index + 2
    const [id, name, category, obtainCategory, legacyId, start, key, value, restriction] = row
    if (id) {
      if (
        !unsigned(id) ||
        Number(id) <= priorId ||
        !name.trim() ||
        !unsigned(category) ||
        Number(category) >= consumableCategories.length ||
        !unsigned(obtainCategory) ||
        Number(obtainCategory) >= consumableObtainCategories.length ||
        (legacyId && (!/^[0-9]+-[0-9]+-[0-9]+$/.test(legacyId) || aliases.has(legacyId)))
      ) {
        invalid(line)
      }
      priorId = Number(id)
      if (legacyId) {
        aliases.add(legacyId)
      }
      item = {
        id,
        name,
        category: Number(category),
        obtainCategory: Number(obtainCategory),
        legacyId: legacyId || null,
        stats: [],
        obtains: [],
        recipe: null,
        heal: {},
        duration: {},
        meta: { tradable: true, sellable: true, storable: true, caption: '' },
      }
      items.push(item)
      group = ''
    } else if (!item || name || category || obtainCategory || legacyId) {
      invalid(line)
    }
    if (!key) {
      if (!id || start || value || restriction) {
        invalid(line)
      }
      continue
    }
    if (start) {
      const next = groupOrder.find(entry => entry === start)
      if (
        !next ||
        groupOrder.indexOf(next) < groupOrder.indexOf(group) ||
        (next === group && next !== 'obtain')
      ) {
        invalid(line)
      }
      group = next
      keys = new Set()
      if (group === 'obtain') {
        item.obtains.push({})
      }
      if (group === 'recipe') {
        item.recipe = {}
      }
    }
    if (group !== 'stats' && (restriction || keys.has(key))) {
      invalid(line)
    }
    keys.add(key)
    appendField(item, group, key, value, restriction, line)
  }
  return items
}
