<template>
  <EnchantDollStepWrapper
    v-if="resultEquipment"
    :step-id="StepIds.Result"
    :question="t('enchant-doll.result.title')"
    :caption="t('enchant-doll.result.caption')"
  >
    <div
      v-if="equipmentState.autoFindPotentialMinimum"
      class="mt-6 flex items-center justify-center"
    >
      <div class="gap-icon text-primary-90 mr-3 inline-flex items-center">
        <cy-icon icon="lucide:star" class="text-primary-30" />
        {{ t('enchant-doll.result.current-potential-is') }}
      </div>
      <span class="text-fuchsia-60">
        {{ resultEquipment.originalPotential }}
      </span>
    </div>
    <div
      v-if="
        equipmentState.autoFindPotentialMinimum &&
        resultEquipment.originalPotential === AUTO_FIND_POTENTIAL_MIMUMUM_UPPER_LIMIT &&
        resultEquipment.realSuccessRate < 100
      "
      class="mt-2 flex justify-center"
    >
      <div class="gap-icon text-blue-60 inline-flex items-center text-sm">
        <cy-icon icon="lucide:info" small class="text-blue-30" />
        {{
          t('enchant-doll.tips.cannot-auto-find-original-potential-minimum', {
            limit: AUTO_FIND_POTENTIAL_MIMUMUM_UPPER_LIMIT,
          })
        }}
      </div>
    </div>
    <div
      class="border-violet-20 overflow-x-auto rounded-2xl rounded-tl-sm border bg-white p-3 sm:ml-15 sm:p-5"
    >
      <EnchantResult :equipment="resultEquipment" />
    </div>
    <template v-if="doll.lastResults.length > 1">
      <div class="flex justify-center">
        <cy-button-plain
          v-model:selected="selectOtherResults"
          :icon="selectOtherResults ? 'lucide:circle-chevron-up' : 'lucide:circle-chevron-down'"
          color="violet"
        >
          {{ t('enchant-doll.result.select-other-result') }}
        </cy-button-plain>
      </div>
      <cy-button-radio-group
        v-if="selectOtherResults"
        :value="selectedResultIndex"
        orientation="vertical"
        as-child
        @update:value="selectResult"
      >
        <CardRowsWrapper class="divide-primary-20 mt-3 divide-y px-0.5">
          <CardRows v-for="(result, idx) in doll.lastResults" :key="idx">
            <EnchantDollResultItem :result="result" :value="idx" />
          </CardRows>
        </CardRowsWrapper>
      </cy-button-radio-group>
    </template>
    <div class="border-primary-20 ml-auto max-w-lg rounded-2xl rounded-tr-sm border bg-white p-4">
      <div class="gap-icon text-primary-70 flex items-center text-lg">
        <cy-icon icon="lucide:save" class="text-primary-50" />
        {{ t('enchant-doll.export-result.title') }}
      </div>
      <p class="text-gray-60 mt-1 text-sm">{{ t('enchant-doll.export-result.caption') }}</p>
      <div class="mt-2 flex flex-wrap items-center justify-end">
        <template v-if="!exportState.hasExport">
          <cy-title-input
            v-model:value="exportState.name"
            class="min-w-32 flex-1"
            icon="lucide:pencil"
          />
          <cy-button-action icon="lucide:save" @click="exportResult">
            {{ t('global.export') }}
          </cy-button-action>
        </template>
        <cy-button-action
          v-else
          icon="lucide:external-link"
          color="cyan"
          @click="router.replace({ name: AppRouteNames.EnchantSimulator })"
        >
          {{ t('enchant-doll.export-result.redirect-to-enchant-simulator') }}
        </cy-button-action>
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

import CardRowsWrapper from '@/components/card/card-rows-wrapper.vue'
import CardRows from '@/components/card/card-rows.vue'
import { AppRouteNames } from '@/router/enums'

import EnchantResult from '../EnchantSimulator/enchant-result.vue'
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
