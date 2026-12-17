<template>
  <CardRow class="flex items-center justify-between gap-1 py-2">
    <button
      type="button"
      class="flex min-h-11 min-w-0 grow cursor-pointer items-center gap-2 text-left"
      :class="{ 'text-(--sim-positive)': selected }"
      @click="selected = !selected"
    >
      <cy-icon
        :icon="selected ? 'lucide:circle-check' : 'lucide:circle'"
        width="1.1rem"
        class="shrink-0"
      />
      <span class="min-w-0 wrap-anywhere">{{ food.stat().show() }}</span>
    </button>
    <div class="flex shrink-0 items-center gap-1">
      <div class="hidden text-sm text-(--sim-muted) sm:block">Lv.</div>
      <SimulatorCounter v-model:value="level" compact :min="0" :max="10" />
    </div>
  </CardRow>
</template>

<script lang="ts" setup>
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'

import { useNotify } from '@/shared/composables/Notify'

import { Food, FoodsBuild } from '@/lib/Character/FoodBuild'

import CardRow from '@/components/card/card-row.vue'

import SimulatorCounter from '../common/simulator-counter.vue'

interface Props {
  foodBuild: FoodsBuild
  food: Food
}

const props = defineProps<Props>()

const { t } = useI18n()
const notify = useNotify()

const foodBuild = computed(() => props.foodBuild)

const foodIndex = computed(() => foodBuild.value.foods.indexOf(props.food))

const selected = computed<boolean>({
  set(value) {
    if (value) {
      if (!foodBuild.value.appendSelectedFood(foodIndex.value)) {
        notify(t('character-simulator.food-build.selected-food-limit-reached'))
      }
    } else {
      foodBuild.value.removeSelectedFood(foodIndex.value)
    }
  },
  get() {
    return foodBuild.value.foodSelected(foodIndex.value)
  },
})

const level = computed<number>({
  set(value) {
    if (props.food.level === 0 && value > 0 && !selected.value) {
      selected.value = true
    }
    props.food.level = value /* eslint-disable-line vue/no-mutating-props */
  },
  get() {
    return props.food.level
  },
})
</script>
