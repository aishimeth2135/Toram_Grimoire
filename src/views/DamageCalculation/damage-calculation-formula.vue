<script lang="ts" setup>
import { useI18n } from 'vue-i18n'

import type { CalculationContainerIds } from '@/lib/Damage/DamageCalculation'

import type { FormulaTerm } from './setup'

interface Props {
  title: string
  terms: FormulaTerm[]
  outside: FormulaTerm[]
  selected: CalculationContainerIds | null
}

interface Emits {
  (evt: 'select', id: CalculationContainerIds): void
}

defineProps<Props>()
const emit = defineEmits<Emits>()

const { t } = useI18n()
</script>

<template>
  <div class="sim-paper px-2 pb-3 sm:px-4">
    <div
      class="mb-2 flex flex-wrap items-center justify-between gap-x-3 border-b border-(--sim-line) py-1"
    >
      <h2 class="sim-title min-h-11 shrink-0 whitespace-nowrap">
        {{ title }}<span class="sim-rule" />
      </h2>
      <div class="flex flex-wrap items-center gap-x-1 text-sm text-(--sim-muted)">
        {{ t('damage-calculation.outside-formula') }}
        <button
          v-for="term in outside"
          :key="term.id"
          :data-term="term.id"
          class="sim-action flex-wrap border px-2! text-sm"
          :class="selected === term.id ? 'active border-primary-60' : 'border-transparent'"
          @click="emit('select', term.id)"
        >
          <cy-icon v-if="term.inactive" icon="lucide:circle-off" small />
          {{ term.title }}
          <span class="tabular-nums">{{ term.value }}</span>
        </button>
      </div>
    </div>
    <div class="flex flex-wrap items-center gap-x-1 gap-y-2">
      <div v-for="term in terms" :key="term.id" class="flex max-w-full min-w-0 items-center gap-1">
        <span v-if="term.operator" class="text-primary-80 shrink-0 text-lg">{{
          term.operator
        }}</span>
        <span v-if="term.open" class="shrink-0 text-2xl text-(--sim-gold)">{{ term.open }}</span>
        <button
          :data-term="term.id"
          class="hover:border-primary-40 flex min-h-11 min-w-0 cursor-pointer flex-col items-center justify-center rounded-lg border px-2 py-1"
          :class="[
            selected === term.id
              ? 'border-primary-70 bg-primary-10 text-primary-80 ring-primary-70 ring-1'
              : 'border-(--sim-line) bg-(--sim-haze)',
            { 'border-dashed text-(--sim-muted)': term.inactive },
          ]"
          @click="emit('select', term.id)"
        >
          <span class="flex items-center gap-1 text-sm">
            <cy-icon
              v-if="term.inactive"
              icon="lucide:circle-off"
              small
              class="text-(--sim-muted)!"
            />
            {{ term.title }}
          </span>
          <span class="tabular-nums" :class="{ 'text-primary-80': !term.inactive }">{{
            term.value
          }}</span>
        </button>
        <span v-if="term.close" class="shrink-0 text-2xl text-(--sim-gold)">{{ term.close }}</span>
      </div>
    </div>
  </div>
</template>
