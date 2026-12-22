<script lang="ts" setup>
import { type Ref, computed, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'

import { useToggleList } from '@/shared/composables/State'

import { CharacterEquipment } from '@/lib/Character/CharacterEquipment'
import { StatRestriction } from '@/lib/Character/Stat'

import PaperChoice from '@/components/ui/form/paper-choice.vue'
import BrowseEquipmentsMain from '../browse-equipments/browse-equipments-main.vue'

interface Props {
  targetEquipment: CharacterEquipment
}

interface Emits {
  (evt: 'submit', stats: StatRestriction[]): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

const { t } = useI18n()

const current: Ref<CharacterEquipment | null> = ref(null)

const allStats: Ref<StatRestriction[]> = ref([])
const currentStats: Ref<StatRestriction[]> = ref([])

const currentPartStats = computed(() => {
  const validStats: StatRestriction[] = []
  const invalidStats: StatRestriction[] = []

  allStats.value.forEach(stat => {
    const valid = !props.targetEquipment.stats.some(_stat => _stat.equals(stat))
    ;(valid ? validStats : invalidStats).push(stat)
  })

  return {
    validStats,
    invalidStats,
  }
})

const { toggleItem, itemSelected } = useToggleList(currentStats)

watch(current, newValue => {
  if (newValue) {
    allStats.value = newValue.stats.slice()
    currentStats.value = currentPartStats.value.validStats.slice()
  } else {
    allStats.value = []
    currentStats.value = []
  }
})

const submit = () => {
  const stats = currentStats.value
    .filter(stat => currentPartStats.value.validStats.includes(stat))
    .map(stat => stat.clonePured())
  emit('submit', stats)
  current.value = null
}
</script>

<template>
  <div class="paper-theme sim-theme wd-lg:grid-cols-[20rem_minmax(0,1fr)] grid w-full gap-3">
    <div class="paper-surface p-3">
      <template v-if="current">
        <PaperChoice
          v-for="stat in currentPartStats.validStats"
          :key="stat.statId"
          class="w-full"
          :selected="itemSelected(stat)"
          @click="toggleItem(stat)"
          >{{ stat.show() }}</PaperChoice
        >
        <div
          v-for="stat in currentPartStats.invalidStats"
          :key="stat.statId"
          class="text-muted flex min-h-11 items-center gap-2 px-2"
        >
          <cy-icon icon="lucide:ban" />{{ stat.show() }}
        </div>
      </template>
      <div v-else class="text-muted space-y-2 text-sm">
        <p>{{ t('character-simulator.equipment-basic-editor.clone-stats.caption-1') }}</p>
        <p>{{ t('character-simulator.equipment-basic-editor.clone-stats.caption-2') }}</p>
      </div>
      <div class="mt-3 text-right">
        <button
          class="paper-action paper-action-primary"
          :disabled="!currentStats.length"
          @click="submit"
        >
          <cy-icon icon="lucide:check" />{{ t('global.confirm') }}
        </button>
      </div>
    </div>
    <BrowseEquipmentsMain
      v-model:selected-equipment="current"
      class="paper-surface h-[65dvh] overflow-hidden"
    />
  </div>
</template>
