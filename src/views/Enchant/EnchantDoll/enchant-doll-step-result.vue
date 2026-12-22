<template>
  <EnchantDollStepWrapper
    v-if="resultEquipment"
    :step-id="StepIds.Result"
    :question="t('enchant-doll.result.title')"
    :caption="t('enchant-doll.result.caption')"
  >
    <div v-if="equipmentState.autoFindPotentialMinimum" class="flex items-center justify-center">
      <div class="gap-icon text-primary-90 mr-3 inline-flex items-center">
        <cy-icon icon="lucide:star" class="text-(--sim-gold)" />
        {{ t('enchant-doll.result.current-potential-is') }}
      </div>
      <span class="text-primary-80 tabular-nums"> {{ resultEquipment.originalPotential }} pt </span>
    </div>
    <div
      v-if="
        equipmentState.autoFindPotentialMinimum &&
        resultEquipment.originalPotential === AUTO_FIND_POTENTIAL_MIMUMUM_UPPER_LIMIT &&
        resultEquipment.realSuccessRate < 100
      "
      class="mt-2 flex justify-center"
    >
      <div class="gap-icon inline-flex items-center text-sm text-(--sim-loss)">
        <cy-icon icon="lucide:info" small class="text-(--sim-loss)" />
        {{
          t('enchant-doll.tips.cannot-auto-find-original-potential-minimum', {
            limit: AUTO_FIND_POTENTIAL_MIMUMUM_UPPER_LIMIT,
          })
        }}
      </div>
    </div>
    <div class="sim-paper rounded-tl-sm! p-3 sm:ml-15 sm:p-5">
      <EnchantResult :equipment="resultEquipment" />
    </div>
    <template v-if="doll.lastResults.length > 1">
      <div class="flex justify-end">
        <button
          class="sim-action"
          :class="{ active: selectOtherResults }"
          @click="selectOtherResults = !selectOtherResults"
        >
          {{ t('enchant-doll.result.select-other-result') }}
          <cy-icon :icon="selectOtherResults ? 'lucide:chevron-up' : 'lucide:chevron-down'" />
        </button>
      </div>
      <div v-if="selectOtherResults" class="sim-paper divide-y divide-(--sim-line) px-2 sm:ml-15">
        <EnchantDollResultItem
          v-for="(result, idx) in doll.lastResults"
          :key="idx"
          :result="result"
          :selected="idx === selectedResultIndex"
          @select="selectResult(idx)"
        />
      </div>
    </template>
    <div class="sim-paper ml-auto max-w-lg rounded-tr-sm! p-3 sm:p-4">
      <div class="gap-icon text-primary-70 flex items-center text-lg">
        <cy-icon icon="lucide:save" class="text-primary-50" />
        {{ t('enchant-doll.export-result.title') }}
      </div>
      <p class="mt-1 text-sm text-(--sim-muted)">{{ t('enchant-doll.export-result.caption') }}</p>
      <div class="mt-3 flex flex-wrap items-center justify-end gap-2">
        <template v-if="!exportState.hasExport">
          <label class="sim-search focus-within:border-primary-50! min-w-32 flex-1">
            <cy-icon icon="lucide:pencil" />
            <input
              v-model="exportState.name"
              maxlength="64"
              class="bg-transparent! text-(--sim-ink)"
              :placeholder="t('enchant-simulator.build-name')"
            />
          </label>
          <button class="sim-action sim-primary" @click="exportResult">
            <cy-icon icon="lucide:save" />{{ t('global.export') }}
          </button>
        </template>
        <button
          v-else
          class="sim-action sim-primary"
          @click="router.replace({ name: AppRouteNames.EnchantSimulator })"
        >
          <cy-icon icon="lucide:external-link" />
          {{ t('enchant-doll.export-result.redirect-to-enchant-simulator') }}
        </button>
      </div>
    </div>
  </EnchantDollStepWrapper>
</template>

<script lang="ts" setup>
import { computed, inject, reactive, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'

import { useEnchantStore } from '@/stores/views/enchant'

import Grimoire from '@/shared/Grimoire'

import { EnchantBuild } from '@/lib/Enchant/Enchant'

import { AppRouteNames } from '@/router/enums'

import EnchantResult from '@/components/views/enchant/enchant-result.vue'
import EnchantDollResultItem from './enchant-doll-result-item.vue'
import EnchantDollStepWrapper from './enchant-doll-step-wrapper.vue'

import { EnchantDollInjectionKey } from './injection-keys'
import { AUTO_FIND_POTENTIAL_MIMUMUM_UPPER_LIMIT, StepIds } from './setup'

const router = useRouter()
const store = useEnchantStore()
const selectOtherResults = ref(false)

const { doll, equipmentState, resultEquipment } = inject(EnchantDollInjectionKey)!
const { t } = useI18n()

const selectedResultIndex = computed(() => {
  const index = doll.value.lastResults.findIndex(result => result === resultEquipment.value)
  return index === -1 ? undefined : index
})

const exportState = reactive({
  hasExport: false,
  name: t('enchant-doll.export-result.build-default-name'),
})

const selectResult = (index: number) => {
  const result = doll.value.lastResults[index]
  if (result) {
    resultEquipment.value = result
    exportState.hasExport = false
  }
}

const exportResult = () => {
  if (!resultEquipment.value) {
    return
  }
  const build = EnchantBuild.create(
    exportState.name,
    resultEquipment.value.clone(Grimoire.Enchant.categorys)
  )
  store.exportDollBuild(build)
  exportState.hasExport = true
}
</script>
