import type { CsvData } from '@/stores/app/datas/utils/CsvData'
import { getCsvDataRowGetterHelper, parseStatValueDataRaw } from '@/stores/app/datas/utils/utils'

import Grimoire from '@/shared/Grimoire'
import { toInt } from '@/shared/utils/number'
import { splitComma } from '@/shared/utils/string'

import { StatComputed } from '@/lib/Character/Stat'
import RegistletSystem from '@/lib/Registlet'
import {
  RegistletCategory,
  RegistletCategoryIds,
  type RegistletInfos,
  RegistletItemBase,
  RegistletItemBaseSkill,
  RegistletItemBaseSpecial,
  RegistletItemBaseStat,
  RegistletItemRow,
} from '@/lib/Registlet/RegistletItem'
import { Skill } from '@/lib/Skill/Skill'

export function LoadRegistlet(root: RegistletSystem, csvData: CsvData) {
  const { createRowGetter } = getCsvDataRowGetterHelper({
    'id': 0,
    'name': 1,
    'obtain-levels': 2,
    'max-level': 3,
    'powder-cost/base': 4,
    'powder-cost/additional': 5,
    'link': 6,
    'row/category': 6,
    'row/type': 7,
    'row/value': 8,

    // category
    'category/id': 0,
  })

  const categoryIdList: string[] = [
    RegistletCategoryIds.Skill,
    RegistletCategoryIds.Special,
    RegistletCategoryIds.Stat,
  ]
  const isCategoryId = (str: string): str is RegistletCategoryIds => categoryIdList.includes(str)

  let currentCategory: RegistletCategory | null = null
  let currentItem: RegistletItemBase | null = null
  let idPrefix = ''

  csvData.forEach(rowData => {
    const { row } = createRowGetter(rowData)

    if (row('category/id') && row('category/id').startsWith('@')) {
      const categoryId = row('category/id').slice(1)
      if (isCategoryId(categoryId)) {
        if (categoryId === RegistletCategoryIds.Skill) {
          currentCategory = root.skillCategory
        } else if (categoryId === RegistletCategoryIds.Stat) {
          currentCategory = root.statCategory
        } else if (categoryId === RegistletCategoryIds.Special) {
          currentCategory = root.specialCategory
        }
      }
    }
    if (!currentCategory) {
      return
    }

    const handleIntegerData = (data: string) => toInt(data) ?? 0

    if (row('id') && row('name')) {
      const powderCost = handleIntegerData(row('powder-cost/base'))
      const infos: RegistletInfos = {
        id: row('id'),
        name: row('name'),
        obtainLevels: row('obtain-levels')
          .split(/\s*,\s*/)
          .map(item => toInt(item))
          .filter(item => item !== null) as number[],
        maxLevel: handleIntegerData(row('max-level')),
        powderCost,
        powderCostAdditional: row('powder-cost/additional')
          ? handleIntegerData(row('powder-cost/additional'))
          : powderCost * 10,
      }

      if (currentCategory.isStat()) {
        const { value: id, type } = parseStatValueDataRaw(row('link'))
        const statBase = Grimoire.Character.findStatBase(id)
        if (statBase) {
          const newItem = RegistletItemBaseStat.create(currentCategory, infos, statBase, type)
          currentCategory.appendItem(newItem)
          currentItem = newItem
        }
      } else if (currentCategory.isSkill()) {
        const skills = splitComma(row('link'))
          .map(item => Grimoire.Skill.skillRoot.findSkillById(item))
          .filter(item => item) as Skill[]
        infos.id = `-${idPrefix}-${infos.id}`
        const newItem = RegistletItemBaseSkill.create(currentCategory, infos, skills)
        currentCategory.appendItem(newItem)
        currentItem = newItem
      } else if (currentCategory.isSpecial()) {
        const newItem = RegistletItemBaseSpecial.create(currentCategory, infos)
        currentCategory.appendItem(newItem)
        currentItem = newItem
      }
    } else if (row('id')) {
      idPrefix = row('id')
    }

    if (!currentItem) {
      return
    }

    if (row('row/value')) {
      if (currentItem.isSpecial()) {
        const rowCategory = row('row/category') || 'caption'
        if (rowCategory === 'buff_stat') {
          const statData = parseStatValueDataRaw(row('row/type'))
          const statBase = Grimoire.Character.findStatBase(statData.value)
          if (statBase) {
            currentItem.buffStats ??= []
            currentItem.buffStats.push(
              StatComputed.create(statBase, statData.type, row('row/value'))
            )
          }
          return
        }
        if (rowCategory !== 'caption') {
          return
        }
      }

      let defaultRowType = 'caption'
      if (currentItem.isStat()) {
        defaultRowType = 'value'
      }
      const rowType = row('row/type') || defaultRowType
      const itemRow = RegistletItemRow.create(rowType, row('row/value'))
      currentItem.rows.push(itemRow)
    }
  })
}
