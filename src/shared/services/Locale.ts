import type { CsvData, LocaleCsvDatas } from '@/stores/app/datas/utils/CsvData'

import { toIndex } from '../utils/number'
import type { AppStorageService } from './AppStorageService'

export type AppLocale = (typeof AppStorageService.LOCALE_LIST)[number]
type TranslatedLocale = Exclude<AppLocale, 'zh-TW'>

export function datasetLocaleOrder(
  primary: AppLocale,
  fallback: AppLocale
): [] | [TranslatedLocale] | [TranslatedLocale, TranslatedLocale] {
  if (primary === 'zh-TW') {
    return []
  }
  return fallback === 'zh-TW' || fallback === primary ? [primary] : [primary, fallback]
}

export function localizeDatasetValue<T>(
  base: T,
  translations: Partial<Record<TranslatedLocale, T>>,
  locales: readonly TranslatedLocale[]
): T {
  return locales.map(locale => translations[locale]).find(value => value) ?? base
}

export function getLocaleDataResult(
  datas: LocaleCsvDatas,
  mapping: Record<number, number>
): CsvData {
  const localeCsvDatas = [datas.primaryLocaleData, datas.fallbackLocaleData]
  Object.entries(mapping).forEach(([key, value]) => {
    const baseDataIdx = toIndex(key),
      localeDataIdx = value
    datas.baseData.forEach((data, idx) => {
      const res = localeCsvDatas
        .map(localeCsvData =>
          localeCsvData && localeCsvData[idx] ? localeCsvData[idx][localeDataIdx] : null
        )
        .find(rawData => rawData !== '' && rawData !== null && rawData !== undefined)
      if (res) {
        data[baseDataIdx] = res
      }
    })
  })

  return datas.baseData
}
