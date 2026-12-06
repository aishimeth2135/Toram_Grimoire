export type CsvData = string[][]

export interface LocaleCsvDatas {
  baseData: CsvData
  primaryLocaleData: CsvData | null
  fallbackLocaleData: CsvData | null
  dataVersion: string | null
}
