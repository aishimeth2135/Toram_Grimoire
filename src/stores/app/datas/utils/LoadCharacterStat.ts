import { isNumberString } from '@/shared/utils/string'

import type CharacterSystem from '@/lib/Character'
import type { CharacterStatCategory, CharacterStatOptions } from '@/lib/Character/Character'

import type { LocaleCsvDatas } from './DownloadDatas'
import { getCsvDataRowGetterHelper } from './utils'

export function LoadCharacterStats(characterSystem: CharacterSystem, datas: LocaleCsvDatas) {
  const { createRowGetter } = getCsvDataRowGetterHelper({
    'id': 0,
    'name': 1,
    'display-format': 2,
    'link': 3,
    'formula': 5,
    'limit': 6,
    'hidden-option': 7,
    'caption': 8,

    'conditional/condition': 3,
    'conditional/options': 4,
    'conditional/value': 5,

    // 'category/id': 0,
    'category/name': 1,
  })

  // Used to check if the row is category
  const CATEGORY_CHECKING_ID = '0'

  const getHiddenOptionIndex = (value: string) =>
    ['永久', '變數值為0時', '計算結果為0時'].indexOf(value)

  let curCategory: CharacterStatCategory | undefined
  let pendingStat: CharacterStatOptions | undefined
  const appendPendingStat = () => {
    if (pendingStat) {
      curCategory?.appendStat(pendingStat)
      pendingStat = undefined
    }
  }

  datas.baseData.forEach((rowData, index) => {
    if (index === 0 || rowData.every(col => col === '')) {
      return
    }

    const { row } = createRowGetter(rowData)
    const id = row('id')
    if (id === '') {
      pendingStat?.conditionalFormulas.push({
        condition: row('conditional/condition') ?? '',
        formula: row('conditional/value') ?? '',
        options: row('conditional/options') ?? '',
      })
      return
    }

    appendPendingStat()
    if (id === CATEGORY_CHECKING_ID) {
      curCategory = characterSystem.appendCharacterStatCategory(row('category/name'))
      return
    }

    const [minStr, maxStr] = (row('limit') ?? '').split('~')
    pendingStat = {
      id,
      name: row('name'),
      displayFormat: row('display-format') ?? '',
      link: row('link') ?? '',
      formula: row('formula') ?? '',
      conditionalFormulas: [],
      min: isNumberString(minStr) ? parseFloat(minStr) : null,
      max: isNumberString(maxStr) ? parseFloat(maxStr) : null,
      caption: row('caption'),
      hiddenOption: getHiddenOptionIndex(row('hidden-option')),
    }
  })
  appendPendingStat()
}
