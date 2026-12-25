import { nextTick } from 'vue'

import { useDatasStore } from '@/stores/app/datas'
import { DataStoreIds } from '@/stores/app/datas'
import { useInitializeStore } from '@/stores/app/initialize'
import { InitItemStatus } from '@/stores/app/initialize/enums'
import { useLocaleStore } from '@/stores/app/locale'
import { LocaleViewNamespaces } from '@/stores/app/locale/enums'

import { CommonLogger } from './Logger'

export type PageInitMode = 'blocking' | 'deferred' | 'silent'

export interface PageInitOptions {
  data?: DataStoreIds[]
  locales?: LocaleViewNamespaces[]
  mode?: PageInitMode
}

async function initializeSilently(dataStoreIds: DataStoreIds[]) {
  const datasStore = useDatasStore()
  const results = await datasStore.ensureLoaded(dataStoreIds)
  results.forEach(result => {
    if (!result.success) {
      CommonLogger.warn('initializeSilently', 'Unexpected error.', result.error)
    }
  })
}

export async function initializePage(options: PageInitOptions = {}) {
  const dataStoreIds = [...new Set(options.data ?? [])]
  const localeNamespaces = [...new Set(options.locales ?? [])]
  const mode = options.mode ?? 'blocking'

  if (mode === 'silent') {
    await initializeSilently(dataStoreIds)
    return
  }

  const initializeStore = useInitializeStore()
  const datasStore = useDatasStore()
  const localeStore = useLocaleStore()

  const hasUnloadedData = dataStoreIds.some(id => !datasStore.checkLoaded(id))
  const hasUnloadedLocale = localeNamespaces.some(
    namespace => !localeStore.i18nLoadedLocaleNamespaces.has(namespace)
  )
  if (
    (!hasUnloadedData && !hasUnloadedLocale && mode === 'deferred') ||
    (dataStoreIds.length === 0 && localeNamespaces.length === 0)
  ) {
    initializeStore.emitInitSkipped()
    await nextTick()
    return
  }

  const initLogger = new CommonLogger('Init')
  const run = async () => {
    initializeStore.startInit(
      localeNamespaces.length ? [...dataStoreIds, 'Locale'] : dataStoreIds,
      mode === 'deferred'
    )
    await nextTick()

    const localeResultPromise = localeStore.ensureLocaleLoaded(localeNamespaces).then(
      () => {
        initializeStore.updateInitItemStatus('Locale', InitItemStatus.Success)
        return true
      },
      error => {
        initializeStore.updateInitItemStatus('Locale', InitItemStatus.Error)
        CommonLogger.warn('run', 'Unexpected error.', error)
        return false
      }
    )
    dataStoreIds.forEach(id => {
      if (datasStore.checkLoaded(id)) {
        return
      }
      initLogger.addTitle(id).info('Loading...')
    })
    const dataResults = await datasStore.ensureLoaded(dataStoreIds, id => {
      initializeStore.updateInitItemStatus(id, InitItemStatus.Success)
    })
    dataResults.forEach((result, index) => {
      const id = dataStoreIds[index]
      if (result.success) {
        initLogger.addTitle(id).info('Loading finished.')
      } else {
        CommonLogger.warn('run', 'Unexpected error.', result.error)
        initializeStore.updateInitItemStatus(id, InitItemStatus.Error)
      }
    })

    const localeLoaded = await localeResultPromise
    if (dataResults.some(result => !result.success) || !localeLoaded) {
      return false
    }

    initializeStore.emitInitBeforeFinished()
    return true
  }

  if (await run()) {
    return
  }

  return new Promise<false | undefined>(resolve => {
    const cancelSkillLoad =
      dataStoreIds.includes(DataStoreIds.Skill) && !datasStore.checkLoaded(DataStoreIds.Skill)
        ? () => {
            initializeStore.emitInitSkipped()
            resolve(false)
          }
        : undefined
    const retry = async () => {
      if (await run()) {
        resolve(undefined)
      } else {
        initializeStore.emitInitError(retry, cancelSkillLoad)
      }
    }
    initializeStore.emitInitError(retry, cancelSkillLoad)
  })
}
