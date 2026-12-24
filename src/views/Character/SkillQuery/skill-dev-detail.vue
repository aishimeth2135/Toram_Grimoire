<template>
  <div class="divide-line bg-paper divide-y text-sm">
    <div v-for="eft in skill.effects" :key="eft.effectId" class="py-2">
      <div class="border-rule space-y-3 border-l-2 px-3 py-2">
        <div>
          <SkillEquipmentButton :equipments="convertEffectEquipment(eft)" />
        </div>
        <div v-for="(bch, idx) in eft.branches" :key="idx">
          <code class="text-violet-ink">
            {{
              `[${bch.overrideId === -1 ? '-' : bch.overrideId}] @${bch.name.replace(/\s/g, '_')}`
            }}
          </code>
          <div class="mt-1 space-y-1 pl-2">
            <div>
              <div v-for="[key, value] in bch.props.entries()" :key="key">
                <code>{{ `$${key}:` }}</code>
                <code class="text-primary-ink ml-2">{{ value }}</code>
              </div>
            </div>
            <div>
              <div v-for="stat in bch.stats" :key="stat.valueId">
                <code class="text-primary-mark">
                  {{ `${stat.baseId}${getStatTypeShorthand(stat)}:` }}
                </code>
                <code class="text-primary-ink ml-2">{{ stat.value }}</code>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div>
        <div
          v-for="(history, historyIdx) in eft.historys"
          :key="historyIdx"
          class="border-line border-t border-l-2 px-3 pt-2 pb-3"
        >
          <div class="text-blue-ink">{{ history.date }}</div>
          <div class="mt-2">
            <div v-for="(bch, idx) in history.branches" :key="idx">
              <code class="text-violet-ink">
                {{
                  `[${bch.overrideId === -1 ? '-' : bch.overrideId}] @${bch.name.replace(/\s/g, '_')}`
                }}
              </code>
              <div class="mt-1 space-y-1 pl-2">
                <div>
                  <div v-for="[key, value] in bch.props.entries()" :key="key">
                    <code>{{ `$${key}:` }}</code>
                    <code class="text-primary-ink ml-2">{{ value }}</code>
                  </div>
                </div>
                <div>
                  <div v-for="stat in bch.stats" :key="stat.valueId">
                    <code class="text-primary-mark">
                      {{ `${stat.baseId}${getStatTypeShorthand(stat)}:` }}
                    </code>
                    <code class="text-primary-ink ml-2">{{ stat.value }}</code>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { StatComputed } from '@/lib/Character/Stat'
import { StatTypes } from '@/lib/Character/Stat'
import { Skill } from '@/lib/Skill/Skill'
import { convertEffectEquipment } from '@/lib/Skill/SkillComputing'

import SkillEquipmentButton from '@/components/views/skill/branch/skill-equipment-button.vue'

interface Props {
  skill: Skill
}

defineProps<Props>()

const getStatTypeShorthand = (stat: StatComputed) => {
  if (stat.type === StatTypes.Multiplier) {
    return '%'
  }
  if (stat.type === StatTypes.Total) {
    return '~'
  }
  return ''
}
</script>
