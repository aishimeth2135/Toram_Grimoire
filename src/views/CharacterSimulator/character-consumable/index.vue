<script lang="ts" setup>
import { storeToRefs } from 'pinia'
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'

import { useCharacterStore } from '@/stores/views/character'
import { useCharacterConsumableBuildStore } from '@/stores/views/character/consumable-build'

import { useNotify } from '@/shared/composables/Notify'

import CommonBuildPage from '../common/common-build-page.vue'
import CharacterConsumableList from './character-consumable-list.vue'
import CharacterConsumableSettings from './character-consumable-settings.vue'

defineOptions({
  name: 'CharacterConsumable',
})

const characterStore = useCharacterStore()
const consumableStore = useCharacterConsumableBuildStore()
const { currentConsumableBuild: selectedBuild, consumableBuilds } = storeToRefs(consumableStore)

const currentConsumableBuild = computed(() => characterStore.currentCharacterState.consumableBuild)

const { t } = useI18n()

const currentTab = ref(0)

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
    <template #header>
      <div class="mb-2">
        <cy-button-toggle v-model:selected="disableAll">
          {{ t('character-simulator.consumable-build.disable-consumable') }}
        </cy-button-toggle>
      </div>
    </template>
    <template #content>
      <cy-tabs v-model="currentTab">
        <cy-tab :value="0">
          {{ t('character-simulator.consumable-build.consumable-settings') }}
        </cy-tab>
        <cy-tab :value="1">
          {{ t('character-simulator.consumable-build.consumable-list') }}
        </cy-tab>
      </cy-tabs>
      <div v-if="selectedBuild" class="min-w-90 overflow-x-auto py-4">
        <CharacterConsumableSettings
          v-if="currentTab === 0"
          :consumable-build="selectedBuild"
          :disabled="disableAll"
        />
        <CharacterConsumableList v-else :consumable-build="selectedBuild" />
      </div>
    </template>
  </CommonBuildPage>
</template>
