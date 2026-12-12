<template>
  <AppLayoutMain class="pb-6">
    <div
      class="mx-auto w-full max-w-2xl px-3 sm:px-5"
      :class="currentStep === StepIds.Equipment ? 'pt-10 sm:pt-20' : 'pt-5 sm:pt-8'"
    >
      <div ref="conversation" class="space-y-6">
        <EnchantDollStepEquipment />
        <EnchantDollStepPositiveStats v-if="currentStep >= StepIds.SelectPositiveStat" />
        <EnchantDollStepNegativeStats v-if="currentStep >= StepIds.SelectNegativeStat" />
        <EnchantDollStepResult v-if="currentStep === StepIds.Result" />
      </div>
      <div v-if="currentStep !== StepIds.Equipment" class="mt-4 flex justify-end">
        <cy-button-plain color="gray" icon="lucide:rotate-ccw" @click="reset">
          {{ t('global.reset') }}
        </cy-button-plain>
      </div>
    </div>
    <EnchantSelectItem
      :visible="selectItemVisible"
      :is-weapon="equipmentIsWeapon"
      :for-positive="currentStep === StepIds.SelectPositiveStat"
      :default-negative="currentStep === StepIds.SelectNegativeStat"
      :selected-items="selectedItems"
      :disabled-items="disabledItems"
      @select-item="selectItem"
      @close="toggleSelectItemVisible"
    />
  </AppLayoutMain>
</template>

<script lang="ts" setup>
import {
  type Ref,
  computed,
  nextTick,
  provide,
  reactive,
  readonly,
  ref,
  useTemplateRef,
  watch,
} from 'vue'
import { useI18n } from 'vue-i18n'

import { useEnchantStore } from '@/stores/views/enchant'

import { useAutoSave } from '@/shared/composables/AutoSave'
import { useConfirm } from '@/shared/composables/Confirm'
import { useLoading, useNotify } from '@/shared/composables/Notify'
import { useToggle } from '@/shared/composables/State'
import { CommonLogger } from '@/shared/services/Logger'

import { EnchantEquipment, EnchantEquipmentTypes, EnchantStat } from '@/lib/Enchant/Enchant'
import {
  type AutoFindNegaitveStatsResult,
  EnchantDoll,
  EnchantDollBaseTypes,
} from '@/lib/Enchant/EnchantDoll'

import AppLayoutMain from '@/components/app-layout/app-layout-main.vue'

import EnchantSelectItem from '../EnchantSimulator/enchant-select-item.vue'
import EnchantDollStepEquipment from './enchant-doll-step-equipment.vue'
import EnchantDollStepNegativeStats from './enchant-doll-step-negative-stats.vue'
import EnchantDollStepPositiveStats from './enchant-doll-step-positive-stats.vue'
import EnchantDollStepResult from './enchant-doll-step-result.vue'

import { type EnchantStatOptionBase } from '../EnchantSimulator/setup'
import { EnchantDollInjectionKey } from './injection-keys'
import { AUTO_FIND_POTENTIAL_MIMUMUM_UPPER_LIMIT, SelectItemModes, StepIds } from './setup'

defineOptions({
  name: 'EnchantDollView',
})

const conversation = useTemplateRef('conversation')

const selectItemVisible = ref(false)
const toggleSelectItemVisible = useToggle(selectItemVisible)
const store = useEnchantStore()
const { t } = useI18n()
const notify = useNotify()
const loading = useLoading()
const { confirm } = useConfirm()

useAutoSave({
  save: () => store.save(),
  loadFirst: () => store.init(),
})

const doll = ref(EnchantDoll.create()) as Ref<EnchantDoll>
const currentStep = ref<StepIds>(StepIds.Equipment)
const selectItemMode: Ref<SelectItemModes> = ref(SelectItemModes.None)
const autoNegativeStatsResult: Ref<AutoFindNegaitveStatsResult | null> = ref(null)
const resultEquipment: Ref<EnchantEquipment | null> = ref(null)

const equipmentState = reactive({
  autoFindPotentialMinimum: false,
})

const positiveStatsState = reactive({
  autoFill: true,
})

const negativeStatsState = reactive({
  auto: false,
  manually: [],
}) as {
  auto: boolean
  manually: EnchantStat[]
}

const currentEquipment = computed(() => doll.value.build.equipment)

const equipmentIsWeapon = computed(
  () => currentEquipment.value.fieldType === EnchantEquipmentTypes.MainWeapon
)

const autoNegativeStats = computed<EnchantStat[]>(() =>
  autoNegativeStatsResult.value ? autoNegativeStatsResult.value.stats : []
)

const negativeStats = computed<EnchantStat[]>(() => {
  const manual = negativeStatsState.manually
  if (!negativeStatsState.auto) {
    return manual
  }

  const auto = autoNegativeStats.value
  const remaining = doll.value.numNegativeStats - auto.length
  if (remaining <= 0) {
    return auto
  }

  const extras = manual.filter(stat => !auto.some(item => item.statId === stat.statId))
  return [...auto, ...extras.slice(0, remaining)]
})

const nextStepDisabled = computed(() => {
  if (currentStep.value === StepIds.SelectNegativeStat) {
    return negativeStats.value.length === 0
  }
  if (currentStep.value === StepIds.SelectPositiveStat) {
    return doll.value.numPositiveStats === 0 || doll.value.numNegativeStats === 0
  }
  return false
})

const toItem = (stat: EnchantStat) => ({
  origin: stat.itemBase,
  type: stat.type,
})

const selectedItems = computed(() => {
  const posItems = doll.value.positiveStats.map(toItem)
  const negItems = negativeStats.value.map(toItem)
  return [...posItems, ...negItems] as EnchantStatOptionBase[]
})

const disabledItems = computed(() => {
  if (currentStep.value === StepIds.SelectNegativeStat) {
    return [...doll.value.positiveStats, ...autoNegativeStats.value].map(toItem)
  }
  return []
})

const autoFindNegaitveStats = async (
  manuallyStats: EnchantStat[],
  originalPotentialUnknow = false
) => {
  autoNegativeStatsResult.value = null
  loading.show()
  await nextTick()
  setTimeout(() => {
    try {
      if (originalPotentialUnknow) {
        autoNegativeStatsResult.value = doll.value.autoFindNegaitveStats(manuallyStats, 100)
        // if (this.autoNegativeStatsData.realSuccessRate >= 100) {
        //   this.autoFindPotentialMinimumEquipment();
        //   this.autoNegativeStatsData = doll.value.autoFindNegaitveStats(manuallyStats);
        // }
      } else {
        autoNegativeStatsResult.value = doll.value.autoFindNegaitveStats(manuallyStats)
      }
    } catch (err) {
      CommonLogger.start('autoFindNegaitveStats', 'unknown error when auto find negative stats')
        .warn(err)
        .end()
      notify(t('enchant-doll.tips.unknown-error-when-calc'))
    } finally {
      nextTick(() => loading.hide())
    }
  }, 50)
}

const updateAutoFindNegativeStats = (value: boolean) => {
  if (value) {
    const manuallyStats = negativeStatsState.manually
    if (equipmentState.autoFindPotentialMinimum) {
      autoFindNegaitveStats(manuallyStats, true)
      return
    }
    autoFindNegaitveStats(manuallyStats)
  } else {
    autoNegativeStatsResult.value = null
  }
}

const autoFindPotentialMinimumEquipment = () => {
  // if (autoNegativeStatsResult.value?.equipment) {
  //   const result = autoNegativeStatsResult.value
  //   if (result.realSuccessRate >= 100) {
  //     currentEquipment.value.originalPotential =
  //       result.equipment!.originalPotential
  //     return result.equipment
  //   }
  // }

  let left = 1,
    right = AUTO_FIND_POTENTIAL_MIMUMUM_UPPER_LIMIT,
    mid = Math.floor((left + right) / 2)
  let cur = doll.value.calc(negativeStats.value, mid)!
  while (right - left > 1) {
    if (cur.realSuccessRate <= 100) {
      left = mid
    } else {
      right = mid
    }
    mid = Math.floor((left + right) / 2)
    cur = doll.value.calc(negativeStats.value, mid)!
  }

  if (cur.realSuccessRate < 100) {
    cur = doll.value.calc(negativeStats.value, right)!
  }

  currentEquipment.value.originalPotential = cur.originalPotential

  return cur
}

const reset = async () => {
  if (await confirm(t('enchant-doll.tips.reset-confirm'))) {
    doll.value = EnchantDoll.create()
    currentStep.value = StepIds.Equipment
    equipmentState.autoFindPotentialMinimum = false
    positiveStatsState.autoFill = true
    resultEquipment.value = null
    autoNegativeStatsResult.value = null
    negativeStatsState.manually = []
    negativeStatsState.auto = false
  }
}

const removeNegativeStat = (stat: EnchantStat) => {
  const manually = negativeStatsState.manually
  const index = manually.indexOf(stat)
  if (index !== -1) {
    manually.splice(index, 1)
  }
}

const nextStep = async () => {
  if (nextStepDisabled.value || currentStep.value === StepIds.Result) {
    return
  }

  if (currentStep.value === StepIds.SelectPositiveStat) {
    const physicals = ['atk', 'physical_pierce']
    const magic = ['matk', 'magic_pierce']
    let current: EnchantDollBaseTypes = EnchantDollBaseTypes.None
    if (doll.value.positiveStats.find(stat => physicals.includes(stat.baseId))) {
      current = EnchantDollBaseTypes.Physical
    }
    if (doll.value.positiveStats.find(stat => magic.includes(stat.baseId))) {
      current =
        current === EnchantDollBaseTypes.Physical
          ? EnchantDollBaseTypes.None
          : EnchantDollBaseTypes.Magic
    }
    doll.value.config.baseType = current
  } else if (currentStep.value === StepIds.SelectNegativeStat) {
    loading.show()
    await nextTick()
    setTimeout(async () => {
      try {
        if (equipmentState.autoFindPotentialMinimum) {
          resultEquipment.value = autoFindPotentialMinimumEquipment()
        } else {
          resultEquipment.value = doll.value.calc(negativeStats.value)
        }
        if (!resultEquipment.value) {
          notify(t('enchant-doll.tips.unknown-error-when-calc'))
          return
        }

        doll.value.optimizeResults()
        await nextTick()
        currentStep.value = StepIds.Result
      } catch (err) {
        CommonLogger.start('nextStep', 'some error when auto find potential minimum')
          .warn(err)
          .end()
        notify(t('enchant-doll.tips.unknown-error-when-calc'))
      } finally {
        await nextTick()
        loading.hide()
      }
    }, 50)
    return
  }
  currentStep.value += 1
}

watch(
  currentStep,
  () => {
    conversation.value?.lastElementChild?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  },
  { flush: 'post' }
)

const openSelectItem = (mode: SelectItemModes) => {
  selectItemMode.value = mode
  toggleSelectItemVisible(true)
}

const selectItem = (item: EnchantStatOptionBase) => {
  const mode = selectItemMode.value
  if (mode === SelectItemModes.Positive) {
    const findPosStat = doll.value.getPositiveStat(item.origin, item.type)
    if (findPosStat) {
      doll.value.removePositiveStat(findPosStat)
      return
    }
    const value = positiveStatsState.autoFill ? item.origin.getLimit(item.type).max : 1
    if (!doll.value.appendPositiveStat(item.origin, item.type, value)) {
      notify(t('enchant-doll.tips.stats-reached-upper-limit'))
    }
  } else {
    const nstats = negativeStats.value
    if (doll.value.hasPositiveStat(item.origin, item.type)) {
      notify(t('enchant-doll.tips.stat-repeated'))
      return
    }
    const findNegStat = nstats.find(
      stat => stat.itemBase === item.origin && stat.type === item.type
    )
    if (findNegStat) {
      removeNegativeStat(findNegStat)
      return
    }
    if (nstats.length >= doll.value.numNegativeStats) {
      notify(t('enchant-doll.tips.stats-reached-upper-limit'))
      return
    }
    negativeStatsState.manually.push(
      EnchantStat.create(item.origin, item.type, item.origin.getLimit(item.type).min)
    )
  }
}

const backToStep = (id: StepIds) => {
  currentStep.value = id
  resultEquipment.value = null

  if (id < StepIds.SelectNegativeStat) {
    negativeStatsState.auto = false
    negativeStatsState.manually = []
  }
}

watch(
  [
    () => negativeStatsState.auto,
    () => doll.value.config.containsNaturalMpRegenConstant,
    () => doll.value.config.baseType,
    () => doll.value.config.autoFindNegaitveStatsType,
  ],
  () => updateAutoFindNegativeStats(negativeStatsState.auto)
)

provide(EnchantDollInjectionKey, {
  currentStep: readonly(currentStep),
  doll,
  negativeStats,
  autoNegativeStats,
  resultEquipment,

  nextStep,
  nextStepDisabled,
  backToStep,
  openSelectItem,
  removeNegativeStat,

  equipmentState,
  positiveStatsState,
  negativeStatsState,
})
</script>
