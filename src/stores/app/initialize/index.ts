import { defineStore } from 'pinia'
import { computed, readonly, ref } from 'vue'

import { DataStoreIds } from '../datas'
import { InitItemStatus, InitializeStatus } from './enums'

type InitItemId = DataStoreIds | 'Locale'

const loadingMessageKeys = {
  Locale: 'app.loading-message.init-locale',
  Items: 'app.loading-message.Items',
  Crystals: 'app.loading-message.Crystals',
  Stats: 'app.loading-message.Stats',
  CharacterStats: 'app.loading-message.CharacterStats',
  Glossary: 'app.loading-message.Glossary',
  Skill: 'app.loading-message.Skill',
  Food: 'app.loading-message.Food',
  Enchant: 'app.loading-message.Enchant',
  DamageCalculation: 'app.loading-message.DamageCalculation',
  Registlet: 'app.loading-message.Registlet',
  Consumables: 'app.loading-message.Consumables',
  Quest: 'app.loading-message.Quest',
  EquipmentTrait: 'app.loading-message.EquipmentTrait',
} as const satisfies Record<InitItemId, `app.loading-message.${string}`>

interface InitItem {
  id: InitItemId
  messageKey: (typeof loadingMessageKeys)[InitItemId]
  status: InitItemStatus
}

export const useInitializeStore = defineStore('app-initialize', () => {
  const initItems = ref<InitItem[]>([])
  const status = ref<InitializeStatus>(InitializeStatus.ViewLoading)
  const isDeferred = ref(false)
  const retrying = ref(false)
  let retryHandler: (() => Promise<void>) | null = null
  const cancelHandler = ref<(() => void) | undefined>()

  const startInit = (ids: InitItemId[], deferred: boolean) => {
    status.value = InitializeStatus.ViewLoading
    isDeferred.value = deferred
    retryHandler = null
    cancelHandler.value = undefined
    initItems.value = ids.map(id => ({
      id,
      messageKey: loadingMessageKeys[id],
      status: InitItemStatus.Loading,
    }))
  }

  const updateInitItemStatus = (id: InitItemId, itemStatus: InitItemStatus) => {
    const item = initItems.value.find(initItem => initItem.id === id)
    if (item) {
      item.status = itemStatus
    }
  }

  const emitInitError = (handler: () => Promise<void>, cancel?: () => void) => {
    retryHandler = handler
    cancelHandler.value = cancel
    status.value = InitializeStatus.Error
  }

  const retryInit = async () => {
    if (!retryHandler || retrying.value) {
      return
    }
    retrying.value = true
    try {
      await retryHandler()
    } finally {
      retrying.value = false
    }
  }

  const emitInitBeforeFinished = () => {
    retryHandler = null
    status.value = InitializeStatus.BeforeFinished
  }

  const emitInitFinished = () => {
    status.value = InitializeStatus.Finished
    initItems.value = []
    isDeferred.value = false
  }

  const emitInitSkipped = () => {
    retryHandler = null
    cancelHandler.value = undefined
    status.value = InitializeStatus.Finished
    initItems.value = []
    isDeferred.value = false
  }

  return {
    initItems: readonly(initItems),
    status: readonly(status),
    isDeferred: readonly(isDeferred),
    retrying: readonly(retrying),
    canCancel: computed(() => !!cancelHandler.value),

    startInit,
    updateInitItemStatus,
    emitInitError,
    retryInit,
    cancelInit: () => cancelHandler.value?.(),
    emitInitBeforeFinished,
    emitInitFinished,
    emitInitSkipped,
  }
})
