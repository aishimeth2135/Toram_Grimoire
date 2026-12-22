<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'

import { useCharacterStore } from '@/stores/views/character'

import { CharacterEquipment } from '@/lib/Character/CharacterEquipment'
import type { Skill } from '@/lib/Skill/Skill'

interface Props {
  skill: Skill
}

const props = defineProps<Props>()
const store = useCharacterStore()
const { t } = useI18n()

const requirements = computed<string[]>(() => {
  const effects = store.skillItemStates.get(props.skill)?.skillItem.effectItems ?? []
  const fields = ['main', 'sub', 'body'] as const
  const options = effects.flatMap(effect =>
    effect.equipments.map(equipment =>
      fields
        .flatMap((field, index) => {
          const type = equipment[field]
          return type === null
            ? []
            : [
                t('character-simulator.workbench.slots.' + index) +
                  ' ' +
                  CharacterEquipment.getTypeText(type),
              ]
        })
        .join(' + ')
    )
  )
  return [...new Set(options.filter(Boolean))]
})
</script>

<template>
  <div class="text-sm text-(--sim-loss)">
    {{ t('character-simulator.skill-build.skill-invalid') }}
    <span class="text-(--sim-muted)">{{ requirements.join(' / ') }}</span>
  </div>
</template>
