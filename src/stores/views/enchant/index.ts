import { defineStore } from 'pinia'
import { type Ref, computed, ref } from 'vue'

import { useMainStore } from '@/stores/app/main'

import Grimoire from '@/shared/Grimoire'
import { useNotify } from '@/shared/composables/Notify'
import { CommonLogger } from '@/shared/services/Logger'
import { LocalStorageService } from '@/shared/services/Storage'

import { EnchantBuild } from '@/lib/Enchant/Enchant'
import {
  type EnchantStoreConfig,
  enchantConfig,
  updateCharacterMaxLevel,
} from '@/lib/Enchant/config'

import { EnchantPersistenceService, type EnchantStoreSaveData } from './persistence'

export const useEnchantStore = defineStore('view-enchant', () => {
  const enchantBuilds: Ref<EnchantBuild[]> = ref([])
  const currentBuildIndex = ref(-1)
  const hasInit = ref(false)
  const config = enchantConfig
  let hasFirstLoaded = false
  let saveDisabled = false

  const mainStore = useMainStore()
  if (mainStore.devMode) {
    updateCharacterMaxLevel(900)
  }

  const currentBuild = computed<EnchantBuild | null>(
    () => enchantBuilds.value[currentBuildIndex.value] ?? null
  )

  const resetConfig = (configToSet: EnchantStoreConfig) => {
    config.characterLevel = configToSet.characterLevel
    config.smithLevel = configToSet.smithLevel

    // need migrate
    config.materialSkillLevels = (configToSet.materialSkillLevels ?? []).slice()
    config.materialAnvilSkillLevelSum = configToSet.materialAnvilSkillLevelSum ?? 40
    config.hasExpertsCustomization2Skill = configToSet.hasExpertsCustomization2Skill ?? true
  }

  const appendBuild = (build: EnchantBuild) => {
    enchantBuilds.value.push(build)
    currentBuildIndex.value = enchantBuilds.value.length - 1
  }

  const removeBuild = (build: EnchantBuild) => {
    const idx = enchantBuilds.value.indexOf(build)
    if (idx !== -1) {
      enchantBuilds.value.splice(idx, 1)
      if (currentBuildIndex.value !== 0) {
        currentBuildIndex.value -= 1
      }
    }
  }

  const copyBuild = (build: EnchantBuild) => {
    const newBuild = build.clone()
    newBuild.name += '*'
    currentBuildIndex.value += 1
    enchantBuilds.value.splice(currentBuildIndex.value, 0, newBuild)
  }

  const setCurrentBuild = (idx: number | EnchantBuild) => {
    if (typeof idx !== 'number') {
      idx = enchantBuilds.value.indexOf(idx)
    }
    currentBuildIndex.value = idx
  }

  const save = () => {
    if (!LocalStorageService.isAvailable()) {
      return
    }
    if (saveDisabled) {
      return
    }
    const builds = enchantBuilds.value.map(build => build.save())
    const data: EnchantStoreSaveData = {
      builds,
      index: currentBuildIndex.value,
      config: config,
    }
    const result = EnchantPersistenceService.save(data)
    if (!result.success) {
      throw result.error
    }
  }

  const load = () => {
    if (!LocalStorageService.isAvailable()) {
      return
    }
    const origin = {
      builds: enchantBuilds.value,
      index: currentBuildIndex.value,
      config: config,
    }
    try {
      const result = EnchantPersistenceService.load()
      if (!result.success) {
        throw result.error
      }
      if (result.value === null) {
        CommonLogger.warn('enchant-store/load', 'loaded data not found')
        return
      }
      const data = result.value
      enchantBuilds.value = data.builds.map(buildData => EnchantBuild.load(buildData))
      currentBuildIndex.value = data.index

      resetConfig(data.config)

      hasFirstLoaded = true
      EnchantPersistenceService.confirmLoaded()
    } catch (err) {
      CommonLogger.start('enchant-store/load', 'load failed').warn(err).end()
      enchantBuilds.value = origin.builds
      currentBuildIndex.value = origin.index
      resetConfig(origin.config)
      if (!hasFirstLoaded) {
        saveDisabled = true
        const notify = useNotify()
        notify.error(Grimoire.i18n.t('enchant-simulator.tips.first-load-failed-tips'), {
          id: 'enchant-simulator.tips.first-load-failed-tips',
          persistent: true,
        })
      }
    }
  }

  const init = () => {
    if (hasInit.value) {
      return
    }
    load()
    hasInit.value = true
  }

  const exportDollBuild = (build: EnchantBuild) => {
    appendBuild(build)
    save()
  }

  return {
    enchantBuilds,
    currentBuild,
    config,

    appendBuild,
    removeBuild,
    copyBuild,
    setCurrentBuild,
    save,
    init,
    exportDollBuild,
  }
})
