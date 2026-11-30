import { defineStore } from 'pinia'
import { useI18n } from 'vue-i18n'

import { ConsumableBuild } from '@/lib/Character/ConsumableBuild'

import { CHARACTER_SIMULATOR_BUILD_LIMIT } from '../consts'
import { useCharacterBindingBuild } from '../setup/useCharacterBindingBuild'

export const useCharacterConsumableBuildStore = defineStore(
  'view-character-consumable-build',
  () => {
    const { t } = useI18n()

    const {
      builds,
      onBuildsChange,
      replaceBuilds,
      currentBuildIndex,
      currentBuild,
      setCurrentBuild: setCurrentConsumableBuild,
      appendBuild: appendConsumableBuild,
      removeBuild: removeConsumableBuild,
      resetBuildStore: resetConsumableBuildStore,
    } = useCharacterBindingBuild<ConsumableBuild>(
      () =>
        ConsumableBuild.create(t('character-simulator.consumable-build.consumable-build') + ' 1'),
      CHARACTER_SIMULATOR_BUILD_LIMIT
    )

    const createConsumableBuild = () => {
      const newBuild = ConsumableBuild.create(
        t('character-simulator.consumable-build.consumable-build') +
          ' ' +
          (builds.value.length + 1).toString()
      )
      return appendConsumableBuild(newBuild, { updateIndex: false })
    }

    const copyCurrentConsumableBuild = () => {
      if (!currentBuild.value) {
        return
      }
      appendConsumableBuild(currentBuild.value.clone())
    }

    const saveConsumableBuilds = () => {
      return builds.value.map(build => build.save())
    }

    return {
      onBuildsChange,
      replaceBuilds,
      consumableBuilds: builds,
      currentConsumableBuildIndex: currentBuildIndex,
      currentConsumableBuild: currentBuild,
      setCurrentConsumableBuild,
      createConsumableBuild,
      copyCurrentConsumableBuild,
      removeConsumableBuild,
      appendConsumableBuild,
      saveConsumableBuilds,
      resetConsumableBuildStore,
    }
  }
)
