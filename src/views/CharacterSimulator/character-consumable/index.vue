<script lang="ts" setup>
import { storeToRefs } from 'pinia'
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'

import { useCharacterStore } from '@/stores/views/character'
import { useCharacterConsumableBuildStore } from '@/stores/views/character/consumable-build'

import { useNotify } from '@/shared/composables/Notify'

import SimulatorBuildItems from '../common/simulator-build-items.vue'
import CommonBuildPage from '../common/common-build-page.vue'
import CharacterConsumableList from './character-consumable-list.vue'
import CharacterConsumableCategory from './character-consumable-category.vue'

defineOptions({
  name: 'CharacterConsumable',
})

const characterStore = useCharacterStore()
const consumableStore = useCharacterConsumableBuildStore()
const { currentConsumableBuild: selectedBuild, consumableBuilds } = storeToRefs(consumableStore)

const currentConsumableBuild = computed(() => characterStore.currentCharacterState.consumableBuild)

const { t } = useI18n()

const disableAll = computed<boolean>({
  get() {
    return !characterStore.setupOptions.handleConsumable
  },
  set(value) {
    characterStore.setupOptions.handleConsumable = !value
  },
})

const notify = useNotify()

const removeSelectedConsumableBuild = () => {
  if (!selectedBuild.value) {
    return
  }
  if (consumableBuilds.value.length <= 1) {
    notify(t('character-simulator.build-common.at-least-one-build-tips'))
    return
  }
  const idx = consumableStore.removeConsumableBuild(selectedBuild.value)
  selectedBuild.value = consumableBuilds.value[idx]
}

const addConsumableBuild = () => {
  const build = consumableStore.createConsumableBuild()
  if (build) {
    selectedBuild.value = build
  }
}
</script>

<template>
  <CommonBuildPage
    v-model:selected-build="selectedBuild"
    v-model:builds="consumableBuilds"
    :current-build="currentConsumableBuild"
    @select-build="characterStore.setCharacterConsumableBuild"
    @add-build="addConsumableBuild"
    @copy-build="
      consumableStore.appendConsumableBuild(selectedBuild.clone(), { updateIndex: false })
    "
    @remove-build="removeSelectedConsumableBuild"
  >
    <template #content>
      <SimulatorBuildItems
        v-model:disabled="disableAll"
        :items="selectedBuild.items"
        :disable-label="t('character-simulator.consumable-build.disable-consumable')"
        :list-label="t('character-simulator.consumable-build.consumable-list')"
        :empty-text="t('character-simulator.consumable-build.default-tips')"
      >
        <template #settings="{ detailVisible }">
          <p class="px-2 text-sm text-(--sim-muted)">
            {{ t('character-simulator.consumable-build.selection-tips') }}
          </p>
          <CharacterConsumableCategory
            v-for="category in selectedBuild.categorys"
            :key="category.base.id"
            :category="category"
            :detail-visible="detailVisible"
          />
        </template>
        <template #list>
          <CharacterConsumableList :consumable-build="selectedBuild" />
        </template>
      </SimulatorBuildItems>
    </template>
  </CommonBuildPage>
</template>
