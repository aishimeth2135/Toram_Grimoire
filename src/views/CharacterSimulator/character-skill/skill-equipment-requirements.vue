<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'

import { useCharacterStore } from '@/stores/views/character'

import type { EquipmentRestrictions } from '@/lib/Character/Stat'
import type { Skill } from '@/lib/Skill/Skill'

import SkillEquipmentButton from '@/components/views/skill/branch/skill-equipment-button.vue'

interface Props {
  skill: Skill
  iconOnly?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  iconOnly: false,
})

const store = useCharacterStore()
const { t } = useI18n()

const requirements = computed<Map<string, EquipmentRestrictions>>(() => {
  const effects = store.skillItemStates.get(props.skill)?.skillItem.effectItems ?? []
  const options = new Map<string, EquipmentRestrictions>()
  for (const equipment of effects.flatMap(effect => effect.equipments)) {
    const { main, sub, body } = equipment
    if (main !== null || sub !== null || body !== null) {
      options.set([main, sub, body].join('|'), equipment)
    }
  }

  return options
})
</script>

<template>
  <div class="text-loss text-sm" :class="{ flex: iconOnly }">
    <cy-popover
      v-if="requirements.size"
      tag="button"
      triggers="hover click"
      placement="bottom-start"
      class="cursor-help"
      :class="
        iconOnly
          ? 'grid size-6 place-items-center'
          : 'underline decoration-dotted underline-offset-4'
      "
      popper-content-class="max-w-xs px-3 py-2"
    >
      <cy-icon v-if="iconOnly" icon="lucide:ban" width="1rem" class="text-loss" />
      <template v-else>{{ t('character-simulator.skill-build.skill-invalid') }}</template>
      <template #popper>
        <h4 class="paper-title mb-1.5">
          {{ t('character-simulator.skill-build.matching-equipment-types') }}
          <span class="paper-rule" />
        </h4>
        <div class="flex flex-wrap gap-1.5">
          <SkillEquipmentButton
            v-for="[id, equipment] in requirements"
            :key="id"
            class="min-h-8! min-w-8 justify-center rounded-lg! px-1.5!"
            :equipments="[equipment]"
            disabled
          />
        </div>
      </template>
    </cy-popover>
    <cy-icon v-else-if="iconOnly" icon="lucide:ban" width="1rem" class="text-loss" />
    <template v-else>{{ t('character-simulator.skill-build.skill-invalid') }}</template>
  </div>
</template>
