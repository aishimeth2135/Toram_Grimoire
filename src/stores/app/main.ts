import { defineStore } from 'pinia'
import { computed, readonly, ref, shallowReactive } from 'vue'

import Grimoire from '@/shared/Grimoire'
import { AppStorageService } from '@/shared/services/AppStorageService'

import { useLocaleStore } from './locale'

const version = '5.6.7'

export const useMainStore = defineStore('app-main', () => {
  type ServiceWorkerUpdateHandler = (reloadPage?: boolean) => Promise<void>
  type ServiceWorkerData = {
    update: ServiceWorkerUpdateHandler | null
    hasUpdate: boolean
  }

  const settingVisible = ref(false)
  const serviceWorker = shallowReactive<ServiceWorkerData>({
    update: null,
    hasUpdate: false,
  })
  const documentTitleId = ref('')
  const routerGuiding = ref(false)
  const destinationTitle = ref('')

  const serviceWorkerHasUpdate = (update: ServiceWorkerUpdateHandler) => {
    serviceWorker.update = update
    serviceWorker.hasUpdate = true
  }

  const setTitleId = (titleId: string | null = null) => {
    if (titleId !== null) {
      documentTitleId.value = titleId
    }
  }

  const languageStore = useLocaleStore()

  const updateTitle = (titleId: string | null = null) => {
    setTitleId(titleId)
    if (!languageStore.i18nMessageLoaded) {
      return
    }
    let title = Grimoire.i18n.t('app.page-title.base')
    if (documentTitleId.value) {
      title += '｜' + Grimoire.i18n.t(documentTitleId.value)
    }
    window.document.title = title
  }

  const _devMode = ref(AppStorageService.getDevMode())
  const devMode = computed({
    get() {
      return _devMode.value
    },
    set(value) {
      AppStorageService.setDevMode(value)
      _devMode.value = value
    },
  })

  const previewMode =
    window.location.hostname.startsWith('doll-preview') ||
    window.location.hostname.startsWith('127.0.0.1')

  return {
    settingVisible: settingVisible,
    version,
    serviceWorker: readonly(serviceWorker) as ServiceWorkerData,
    devMode,
    previewMode,

    serviceWorkerHasUpdate,
    updateTitle,

    toggleSetting: (force?: boolean) => {
      settingVisible.value = force ?? !settingVisible.value
    },
    startRouting: (title = '') => {
      destinationTitle.value = title
      routerGuiding.value = true
    },
    destinationTitle: readonly(destinationTitle),
    endRouting: () => (routerGuiding.value = false),
    routerGuiding: readonly(routerGuiding),
  }
})
