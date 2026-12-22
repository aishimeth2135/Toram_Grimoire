<script lang="ts" setup>
import { storeToRefs } from 'pinia'
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'

import { useCharacterStore } from '@/stores/views/character'
import { useCharacterRegistletBuildStore } from '@/stores/views/character/registlet-build'

import { useNotify } from '@/shared/composables/Notify'

import SimulatorBuildItems from '../common/simulator-build-items.vue'
import CommonBuildPage from '../common/common-build-page.vue'
import CharacterRegistletList from './character-registlet-list.vue'
import CharacterRegistletItem from './character-registlet-item.vue'

defineOptions({
  name: 'CharacterRegistlet',
})

const characterStore = useCharacterStore()
const registletStore = useCharacterRegistletBuildStore()
const { currentRegistletBuild: selectedBuild, registletBuilds } = storeToRefs(registletStore)

const { t } = useI18n()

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
    <template #content>
      <SimulatorBuildItems
        v-model:disabled="disableAll"
        :items="selectedBuild.items"
        :disable-label="t('character-simulator.registlet-build.disable-registlet')"
        :list-label="t('character-simulator.registlet-build.registlet-list')"
        :empty-text="t('character-simulator.registlet-build.default-tips')"
      >
        <template #settings="{ detailVisible }">
          <CharacterRegistletItem
            v-for="item in selectedBuild.items"
            :key="item.base.id"
            :item="item"
            :detail-visible="detailVisible"
          />
        </template>
        <template #list>
          <CharacterRegistletList :registlet-build="selectedBuild" />
        </template>
        <template #tips>
          <div class="mt-3 space-y-1 pt-3 text-sm text-(--sim-muted)">
            <p
              v-for="tip in ['main-tips-1', 'main-tips-2']"
              :key="tip"
              class="flex items-start gap-2"
            >
              <cy-icon icon="lucide:info" small class="icon-first-line shrink-0" />
              {{ t('character-simulator.registlet-build.' + tip) }}
            </p>
          </div>
        </template>
      </SimulatorBuildItems>
    </template>
  </CommonBuildPage>
</template>
