<script lang="ts" setup>
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'

import { CharacterEquipment } from '@/lib/Character/CharacterEquipment'
import { equipmentOriginalCategoryToType } from '@/lib/Character/CharacterEquipment'
import { StatRestriction } from '@/lib/Character/Stat'
import { BagEquipment } from '@/lib/Items/BagItem'

import CharacterEquipmentDetailsStat from '../character-equipment-details/character-equipment-details-stat.vue'

interface Props {
  equipment: BagEquipment
  previewStat: StatRestriction | null
}
interface Emits {
  (evt: 'submit', equipment: BagEquipment): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

const showDetail = ref(false)

const equipmentImage = computed(() => {
  const type = equipmentOriginalCategoryToType(props.equipment)
  return CharacterEquipment.getImagePath(type)
})

const { t } = useI18n()
</script>

<template>
  <div class="border-b border-(--sim-line) last:border-0">
    <div class="flex items-center gap-1 px-2 py-1">
      <button
        class="hover:bg-primary-5 flex min-h-12 min-w-0 grow cursor-pointer items-center gap-2 rounded-lg px-2 text-left"
        @click="emit('submit', equipment)"
      >
        <cy-icon icon="lucide:plus" class="text-primary-70" />
        <cy-icon
          :icon="equipment.unknownCategory ? 'lucide:star' : equipmentImage"
          width="1.4rem"
        />
        <span class="min-w-0 grow wrap-anywhere">{{ equipment.name }}</span>
        <span
          v-if="previewStat"
          class="shrink-0 tabular-nums"
          :class="{ 'text-(--sim-loss)': previewStat.value < 0 }"
          >{{ previewStat.showValue() }}</span
        >
        <span
          v-else-if="!equipment.unknownCategory"
          class="flex shrink-0 items-center gap-1 text-sm text-(--sim-muted) tabular-nums"
        >
          <cy-icon :icon="equipment.isWeapon() ? 'lucide:sword' : 'lucide:shield'" small />{{
            equipment.baseValue
          }}
        </span>
      </button>
      <button
        class="sim-action w-11 shrink-0"
        :class="{ active: showDetail }"
        :title="t(showDetail ? 'global.collapse' : 'global.expand')"
        @click="showDetail = !showDetail"
      >
        <cy-icon :icon="showDetail ? 'lucide:chevron-up' : 'lucide:chevron-down'" />
      </button>
    </div>
    <div v-if="showDetail" class="grid gap-x-3 px-4 pb-3 text-sm sm:grid-cols-2">
      <CharacterEquipmentDetailsStat
        v-for="stat in equipment.stats"
        :key="stat.statId"
        :stat="stat"
      />
      <p v-if="!equipment.stats.length" class="text-(--sim-muted)">
        {{ t('character-simulator.equipment-info.stat-empty') }}
      </p>
    </div>
  </div>
</template>
