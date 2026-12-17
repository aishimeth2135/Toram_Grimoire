<script lang="ts" setup>
import { storeToRefs } from 'pinia'
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'

import { useCharacterStore } from '@/stores/views/character'
import { useCharacterRegistletBuildStore } from '@/stores/views/character/registlet-build'

import { useNotify } from '@/shared/composables/Notify'

import CommonBuildPage from '../common/common-build-page.vue'
import CharacterRegistletList from './character-registlet-list.vue'
import CharacterRegistletSettings from './character-registlet-settings.vue'

defineOptions({
  name: 'CharacterRegistlet',
})

const characterStore = useCharacterStore()
const registletStore = useCharacterRegistletBuildStore()
const { currentRegistletBuild: selectedBuild, registletBuilds } = storeToRefs(registletStore)

const { t } = useI18n()

const currentTab = ref(0)

const currentRegistletBuild = computed(() => characterStore.currentCharacterState.registletBuild)

const disableAll = computed<boolean>({
  get() {
    return !characterStore.setupOptions.handleRegistlet
  },
  set(value) {
    characterStore.setupOptions.handleRegistlet = !value
  },
})

const notify = useNotify()

const removeSelectedBuild = () => {
  if (!selectedBuild.value) {
    return
  }
  if (registletBuilds.value.length <= 1) {
    notify(t('character-simulator.build-common.at-least-one-build-tips'))
    return
  }
  const idx = registletStore.removeRegistletBuild(selectedBuild.value)
  registletStore.setCurrentRegistletBuild(idx)
}

const addRegistletBuild = () => {
  const build = registletStore.createRegistletBuild()
  if (build) {
    selectedBuild.value = build
  }
}
</script>

<template>
  <CommonBuildPage
    v-model:selected-build="selectedBuild"
    v-model:builds="registletBuilds"
    :current-build="currentRegistletBuild"
    @select-build="characterStore.setCharacterRegistletBuild"
    @add-build="addRegistletBuild"
    @copy-build="registletStore.appendRegistletBuild(selectedBuild.clone(), { updateIndex: false })"
    @remove-build="removeSelectedBuild"
  >
    <template #header>
      <div class="mb-2 flex flex-wrap items-center justify-between gap-2">
        <cy-button-toggle v-model:selected="disableAll">
          {{ t('character-simulator.registlet-build.disable-registlet') }}
        </cy-button-toggle>
        <span class="text-sm text-(--sim-muted)"
          >{{ t('character-simulator.workbench.added') }} {{ selectedBuild.items.length }} ·
          {{ t('character-simulator.workbench.on') }}
          {{ disableAll ? 0 : selectedBuild.items.filter(item => item.enabled).length }}</span
        >
      </div>
    </template>
    <template #content>
      <div class="sim-tabs mt-2 grid grid-cols-2">
        <button class="sim-action" :class="{ active: currentTab === 0 }" @click="currentTab = 0">
          {{ t('character-simulator.workbench.settings') }}
        </button>
        <button class="sim-action" :class="{ active: currentTab === 1 }" @click="currentTab = 1">
          {{ t('character-simulator.registlet-build.registlet-list') }}
        </button>
      </div>
      <div v-if="selectedBuild" class="min-w-0 py-3">
        <CharacterRegistletSettings
          v-if="currentTab === 0"
          :registlet-build="selectedBuild"
          :disabled="disableAll"
        />
        <div v-if="currentTab === 0 && !selectedBuild.items.length" class="text-center">
          <button class="sim-action sim-primary" @click="currentTab = 1">
            <cy-icon icon="lucide:plus" />{{ t('character-simulator.workbench.overview') }}
          </button>
        </div>
        <CharacterRegistletList v-show="currentTab === 1" :registlet-build="selectedBuild" />
      </div>
    </template>
  </CommonBuildPage>
</template>
