import { useLocaleStore } from '@/stores/app/locale'

import { type AppLocale, datasetLocaleOrder, localizeDatasetValue } from '@/shared/services/Locale'

import EquipmentTraitSystem from '@/lib/EquipmentTrait'

import { DatasStoreBase } from '../DatasStoreBase'
import {
  type EquipmentTraitDatasetItem,
  type EquipmentTraitTranslations,
  prepareEquipmentTraitDataset,
} from '../utils/DownloadEquipmentTraitDataset'
import { applyEquipmentTraitRow } from '../utils/LoadEquipmentTrait'

export function buildEquipmentTraitDataset(
  records: EquipmentTraitDatasetItem[],
  primary: AppLocale,
  fallback: AppLocale
) {
  const root = EquipmentTraitSystem.create()
  const locales = datasetLocaleOrder(primary, fallback)
  const localize = (value: string, translations: EquipmentTraitTranslations) =>
    localizeDatasetValue(value, translations, locales)
  for (const {
    number,
    category,
    name,
    maxLevel,
    groups,
    translations,
    publicId,
    legacyKey,
  } of records) {
    const item = root.appendEquipmentTraitItem(
      String(number),
      category,
      localize(name, translations),
      publicId,
      legacyKey
    )
    item.maxLevel = maxLevel
    for (const group of groups) {
      for (const row of group.rows) {
        applyEquipmentTraitRow(item, group.key, row.key, localize(row.value, row.translations))
      }
    }
  }
  return root
}

export async function prepareEquipmentTrait(): Promise<() => Promise<void>> {
  const { primaryLocale, fallbackLocale } = useLocaleStore()
  const build = await prepareEquipmentTraitDataset(records =>
    buildEquipmentTraitDataset(records, primaryLocale, fallbackLocale)
  )
  return async () => {
    DatasStoreBase.EquipmentTrait = await build()
  }
}
