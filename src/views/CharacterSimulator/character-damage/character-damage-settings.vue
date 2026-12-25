<script setup lang="ts">
import { useI18n } from 'vue-i18n'

import { useCharacterStore } from '@/stores/views/character'

import { CalculationItemIds } from '@/lib/Damage/DamageCalculation'
import { EnemyElements } from '@/lib/Enemy/Enemy'

import PaperNumberField from '@/components/ui/form/paper-number-field.vue'

const store = useCharacterStore()
const { t } = useI18n()

const targetFields = [
  ['level', 'target_level', ''],
  ['def', 'target_def', ''],
  ['mdef', 'target_mdef', ''],
  ['physicalResistance', 'target_physical_resistance', '%'],
  ['magicResistance', 'target_magic_resistance', '%'],
  ['dodge', 'target_dodge', ''],
  ['criticalRateResistance', 'target_critical_rate_resistance', '%'],
  ['criticalRateResistanceTotal', 'target_critical_rate_resistance_total', '%'],
] as const

const rangeOptions = [
  [CalculationItemIds.ShortRangeDamage, 'short_range_damage'],
  [CalculationItemIds.LongRangeDamage, 'long_range_damage'],
] as const

const elements = [
  null,
  EnemyElements.Neutral,
  EnemyElements.Fire,
  EnemyElements.Water,
  EnemyElements.Wind,
  EnemyElements.Earth,
  EnemyElements.Light,
  EnemyElements.Dark,
]
</script>

<template>
  <div class="space-y-4">
    <section>
      <h3 class="paper-title mb-1">
        {{ t('character-simulator.character-damage.options-base-title')
        }}<span class="paper-rule" />
      </h3>
      <PaperNumberField
        v-model:value="store.calculationOptions.proration"
        :range="[50, 250]"
        :title="t('damage-calculation.item-base-titles.proration')"
        unit="%"
      />
      <PaperNumberField
        v-model:value="store.calculationOptions.comboRate"
        :range="[10, 150]"
        :title="t('damage-calculation.item-base-titles.combo_multiplier')"
        unit="%"
      />
    </section>
    <section>
      <h3 class="paper-title mb-1">
        {{ t('character-simulator.character-damage.target-options-title')
        }}<span class="paper-rule" />
      </h3>
      <PaperNumberField
        v-for="[key, label, unit] in targetFields"
        :key="key"
        v-model:value="store.targetProperties[key]"
        :title="t('damage-calculation.item-base-titles.' + label)"
        :unit="unit"
      />
    </section>
    <section>
      <h3 class="paper-title mb-2">
        {{ t('character-simulator.character-damage.range-damage-title')
        }}<span class="paper-rule" />
      </h3>
      <div class="paper-tabs grid grid-cols-2">
        <button
          v-for="[value, label] in rangeOptions"
          :key="value"
          class="paper-action"
          :class="{ active: store.targetProperties.rangeDamage === value }"
          @click="store.targetProperties.rangeDamage = value"
        >
          <cy-icon v-if="store.targetProperties.rangeDamage === value" icon="lucide:check" small />
          {{ t('damage-calculation.item-base-titles.' + label) }}
        </button>
      </div>
    </section>
    <section>
      <h3 class="paper-title mb-2">
        {{ t('character-simulator.enemy-elements.title') }}<span class="paper-rule" />
      </h3>
      <div class="paper-tabs grid grid-cols-2 gap-1">
        <button
          v-for="element in elements"
          :key="element ?? 'none'"
          class="paper-action"
          :class="{ active: store.targetProperties.element === element }"
          @click="store.targetProperties.element = element"
        >
          <cy-icon v-if="store.targetProperties.element === element" icon="lucide:check" small />
          {{
            element === null
              ? t('character-simulator.character-damage.element-none')
              : t('character-simulator.enemy-elements.' + element)
          }}
        </button>
      </div>
    </section>
  </div>
</template>
