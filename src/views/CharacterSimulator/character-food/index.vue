<script lang="ts" setup>
import { storeToRefs } from 'pinia'
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'

import { useCharacterStore } from '@/stores/views/character'
import { useCharacterFoodStore } from '@/stores/views/character/food-build'

import { useNotify } from '@/shared/composables/Notify'

import CardRowsWrapper from '@/components/card/card-rows-wrapper.vue'
import CardRows from '@/components/card/card-rows.vue'

import CommonBuildPage from '../common/common-build-page.vue'
import CharacterFoodItem from './character-food-item.vue'

defineOptions({
  name: 'CharacterFood',
})

const { t } = useI18n()
const notify = useNotify()

const characterStore = useCharacterStore()
const foodStore = useCharacterFoodStore()

const { currentFoodBuild: selectedBuild, foodBuilds } = storeToRefs(foodStore)

const currentFoodBuild = computed(() => characterStore.currentCharacterState.foodBuild)

const copySelectedFoodBuild = () => {
  if (!selectedBuild.value) {
    return
  }
  if (!foodStore.appendFoodBuild(selectedBuild.value.clone(), { updateIndex: false })) {
    return
  }
  notify(t('character-simulator.food-build.copy-food-build-success-tips'))
}

const removeSelectedFoodBuild = () => {
  if (!selectedBuild.value) {
    return
  }
  if (foodBuilds.value.length <= 1) {
    notify(t('character-simulator.build-common.at-least-one-build-tips'))
    return
  }
  const from = selectedBuild.value
  const idx = foodStore.removeFoodBuild(from)
  selectedBuild.value = foodBuilds.value[idx]
  notify.undo(t('character-simulator.food-build.remove-food-build-success-tips'), {
    icon: 'lucide:trash',
    label: t('global.recovery'),
    onUndo: () => {
      if (!foodStore.appendFoodBuild(from)) {
        return false
      }
      notify(t('character-simulator.food-build.restore-food-build-success-tips'))
    },
  })
}

const disableAll = computed<boolean>({
  get() {
    return !characterStore.setupOptions.handleFood
  },
  set(value) {
    characterStore.setupOptions.handleFood = !value
  },
})

const addFoodBuild = () => {
  const build = foodStore.createFoodBuild()
  if (build) {
    selectedBuild.value = build
  }
}
</script>

<template>
  <CommonBuildPage
    v-model:selected-build="selectedBuild"
    v-model:builds="foodBuilds"
    :current-build="currentFoodBuild"
    @select-build="characterStore.setCharacterFoodBuild"
    @add-build="addFoodBuild"
    @copy-build="copySelectedFoodBuild"
    @remove-build="removeSelectedFoodBuild"
  >
    <template #header>
      <div
        class="sticky top-14 z-5 flex items-center justify-between rounded-xl bg-(--sim-paper) px-2 py-1"
      >
        <span class="text-primary-80"
          >{{ t('character-simulator.workbench.selection') }}
          {{ selectedBuild.selectedFoods.length }} / 5</span
        >
        <cy-button-toggle v-model:selected="disableAll">
          {{ t('character-simulator.food-build.disable-foods') }}
        </cy-button-toggle>
      </div>
    </template>
    <template #content>
      <div>
        <div class="mt-1 pl-2">
          <div class="gap-icon mr-2 inline-flex items-center text-sm text-(--sim-muted)">
            <cy-icon icon="lucide:info" small class="text-primary-30" />
            {{ t('character-simulator.food-build.introduction.0') }}
          </div>
          <div class="gap-icon inline-flex items-center text-sm text-(--sim-muted)">
            <cy-icon icon="lucide:info" small class="text-primary-30" />
            {{ t('character-simulator.food-build.introduction.1') }}
          </div>
        </div>
      </div>
      <CardRowsWrapper v-if="selectedBuild" class="mt-3">
        <CardRows :class="{ 'opacity-50': disableAll }">
          <CharacterFoodItem
            v-for="food in selectedBuild.foods"
            :key="food.foodBase.foodBaseId"
            :food-build="selectedBuild"
            :food="food"
          />
        </CardRows>
      </CardRowsWrapper>
    </template>
  </CommonBuildPage>
</template>
