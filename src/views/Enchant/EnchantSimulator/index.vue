<template>
  <AppLayoutMain class="paper-theme enchant-page">
    <div v-if="currentBuild" class="@container mx-auto w-full max-w-6xl grow px-2 pt-3 sm:px-4">
      <div
        class="flex min-h-full flex-col gap-3 @min-[53.75rem]:grid @min-[53.75rem]:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)] @min-[53.75rem]:items-start @min-[53.75rem]:gap-4"
      >
        <div class="min-w-0 space-y-3 pb-3">
          <section class="paper-surface p-3 sm:p-4">
            <div class="flex items-center gap-1">
              <PaperSelect
                class="flex-1"
                icon="lucide:layers"
                by="id"
                :items="buildOptions"
                :model-value="buildOptions[enchantBuilds.indexOf(currentBuild)] ?? null"
                menu-class="min-w-[min(24rem,100vw-1.5rem)]"
                @update:model-value="$event && store.setCurrentBuild($event.id)"
              />
              <button
                class="paper-action"
                :title="t('enchant-simulator.append-build')"
                @click="createBuild"
              >
                <cy-icon icon="lucide:plus" /><span class="hidden @min-[33.75rem]:inline">{{
                  t('enchant-simulator.append-build')
                }}</span>
              </button>
              <button
                class="paper-action"
                :class="{ active: manageVisible }"
                :title="t('enchant-simulator.manage-build')"
                @click="manageVisible = !manageVisible"
              >
                <cy-icon icon="lucide:ellipsis" />
              </button>
            </div>
            <div v-if="manageVisible" class="border-line mt-3 space-y-2 border-y py-3">
              <label class="paper-field">
                <cy-icon icon="lucide:pencil" />
                <input
                  v-model="currentBuild.name"
                  maxlength="64"
                  :placeholder="t('enchant-simulator.build-name')"
                />
              </label>
              <div class="flex flex-wrap items-center">
                <button class="paper-action" @click="copyBuild">
                  <cy-icon icon="lucide:copy" />{{ t('global.copy') }}
                </button>
                <button class="paper-action" @click="exportBuild">
                  <cy-icon icon="lucide:upload" />{{ t('global.export') }}
                </button>
                <button class="paper-action" @click="importBuild">
                  <cy-icon icon="lucide:download" />{{ t('global.import') }}
                </button>
                <button class="paper-action text-loss! ml-auto" @click="removeBuild">
                  <cy-icon icon="lucide:trash-2" />{{ t('global.delete') }}
                </button>
              </div>
            </div>
            <div class="mt-3 flex flex-wrap items-center">
              <PaperRadio
                v-for="option in equipmentTypeOptions"
                :key="option.value"
                :selected="currentEquipmentType === option.value"
                @click="currentEquipmentType = option.value"
              >
                {{ option.text }}
              </PaperRadio>
            </div>
            <PaperNumberField
              v-model:value="currentEquipment.originalPotential"
              :title="t('enchant-simulator.equipment-original-potential')"
              unit="pt"
            />
            <button
              class="paper-action w-full justify-start!"
              @click="extraOptionsVisible = !extraOptionsVisible"
            >
              <cy-icon icon="lucide:sliders-horizontal" />{{
                t('enchant-simulator.advanced-options')
              }}
              <cy-icon
                class="ml-auto"
                :icon="extraOptionsVisible ? 'lucide:chevron-up' : 'lucide:chevron-down'"
              />
            </button>
            <div v-if="extraOptionsVisible">
              <PaperNumberField
                v-model:value="currentEquipment.basePotential"
                :title="t('enchant-simulator.equipment-base-potential')"
                unit="pt"
              />
              <EnchantCommonSetting class="mt-3" />
            </div>
          </section>
          <div class="flex flex-wrap items-center gap-2 px-1">
            <h2 class="paper-title min-w-max">
              {{ t('enchant-simulator.enchant-step') }}<span class="paper-rule" />
            </h2>
            <div class="paper-tabs flex" :title="t('enchant-simulator.stat-display-mode.title')">
              <button
                v-for="(label, index) in [
                  t('enchant-simulator.stat-display-mode.potential-cost'),
                  t('enchant-simulator.stat-display-mode.material-point'),
                ]"
                :key="index"
                class="paper-action px-3!"
                :class="{ active: state.statDisplayMode === index }"
                @click="state.statDisplayMode = index"
              >
                {{ label }}
              </button>
            </div>
          </div>
          <EnchantStepView
            v-for="step in currentEquipment.allSteps"
            :key="step.index"
            :step="step"
          />
          <div
            class="paper-surface flex flex-col items-center gap-3 p-3"
            :class="{ 'py-8': !currentEquipment.allSteps.length }"
          >
            <p v-if="!currentEquipment.allSteps.length" class="text-muted text-center">
              {{ t('enchant-simulator.empty-steps') }}
            </p>
            <button class="paper-action paper-action-primary" @click="appendStep">
              <cy-icon icon="lucide:plus" />{{ t('enchant-simulator.append-enchant-step') }}
            </button>
          </div>
        </div>
        <aside
          class="sticky bottom-0 z-10 mt-auto min-w-0 pb-[calc(0.5rem+env(safe-area-inset-bottom))] @min-[53.75rem]:top-3 @min-[53.75rem]:bottom-auto @min-[53.75rem]:mt-0"
        >
          <div class="paper-surface overflow-hidden">
            <button
              class="paper-action w-full flex-wrap justify-between! @min-[53.75rem]:hidden!"
              @click="resultVisible = !resultVisible"
            >
              <span class="flex items-center gap-2"
                ><cy-icon icon="lucide:scroll-text" />{{
                  resultVisible ? t('global.collapse') : t('enchant-simulator.result.stats')
                }}</span
              >
              <span v-if="currentEquipment.validSteps.length" class="text-muted text-sm"
                >{{ t('enchant-simulator.success-rate') }}
                <span class="text-ink text-base tabular-nums">{{ successRate }}</span></span
              >
              <cy-icon :icon="resultVisible ? 'lucide:chevron-down' : 'lucide:chevron-up'" />
            </button>
            <div
              class="max-h-[55dvh] overflow-y-auto overscroll-contain px-3 pb-3 @min-[53.75rem]:block @min-[53.75rem]:max-h-[calc(100dvh-6rem)] @min-[53.75rem]:p-4"
              :class="{ hidden: !resultVisible }"
            >
              <EnchantResult :equipment="currentEquipment" />
            </div>
          </div>
        </aside>
      </div>
      <EnchantSelectItem
        :visible="selectItemVisible"
        :once="selectItemTarget.once"
        :is-weapon="isWeapon"
        :selected-items="selectedItems"
        @close="toggleSelectItemVisible(false)"
        @select-item="selectItem"
      />
    </div>
    <div v-else class="p-4 text-center">
      <p class="mb-3">{{ t('common.tips.view-unknown-error-tips') }}</p>
      <button class="paper-action paper-action-primary" @click="createBuild">
        {{ t('enchant-simulator.append-build') }}
      </button>
    </div>
  </AppLayoutMain>
</template>

<script lang="ts">
export default {
  name: 'EnchantSimulator',
}
</script>

<script lang="ts" setup>
import { storeToRefs } from 'pinia'
import { type Ref, computed, onMounted, provide, reactive, ref } from 'vue'
import { useI18n } from 'vue-i18n'

import { useEnchantStore } from '@/stores/views/enchant'

import {
  EnchantBuild,
  EnchantStep,
  type EnchantBuildSaveData,
  EnchantEquipmentTypes,
} from '@/lib/Enchant/Enchant'

import { useAutoSave } from '@/shared/composables/AutoSave'
import { useConfirm } from '@/shared/composables/Confirm'
import { useExportBuild } from '@/shared/composables/ExportBuild'
import { useNotify } from '@/shared/composables/Notify'

import PaperSelect from '@/components/ui/form/paper-select.vue'
import PaperRadio from '@/components/ui/form/paper-radio.vue'
import PaperNumberField from '@/components/ui/form/paper-number-field.vue'
import AppLayoutMain from '@/components/app-layout/app-layout-main.vue'

import EnchantResult from '@/components/views/enchant/enchant-result.vue'
import EnchantSelectItem from '@/components/views/enchant/enchant-select-item.vue'
import EnchantStepView from './enchant-step/index.vue'

import { EnchantSimulatorInjectionKey } from './injection-keys'
import { type EnchantStatOptionBase } from '@/components/views/enchant/setup'
import EnchantCommonSetting from '@/components/views/enchant/enchant-common-setting.vue'
import { useToggle } from '@/shared/composables/State'

const selectItemVisible = ref(false)
const toggleSelectItemVisible = useToggle(selectItemVisible)

const manageVisible = ref(false)
const extraOptionsVisible = ref(false)
const resultVisible = ref(false)

const store = useEnchantStore()
const { t } = useI18n()
const notify = useNotify()
const { confirm } = useConfirm()

const { enchantBuilds, currentBuild } = (() => {
  const { enchantBuilds: _enchantBuilds, currentBuild: _currentBuild } = storeToRefs(store)
  return {
    enchantBuilds: _enchantBuilds as Ref<EnchantBuild[]>,
    currentBuild: _currentBuild as Ref<EnchantBuild | null>,
  }
})()

const state = reactive({
  statDisplayMode: 0,
})

const selectItemTarget = reactive({
  target: null,
  type: 'step',
  once: false,
}) as {
  target: EnchantStep | null
  type: 'step'
  once: boolean
}

const equipmentTypeOptions = [
  {
    value: 0,
    text: t('enchant-simulator.equipment-types.main-weapon'),
    type: EnchantEquipmentTypes.MainWeapon,
    isOriginalElement: false,
  },
  {
    value: 1,
    text: t('enchant-simulator.equipment-types.body-armor'),
    type: EnchantEquipmentTypes.BodyArmor,
    isOriginalElement: false,
  },
  {
    value: 2,
    text: t('enchant-simulator.equipment-types.main-weapon_original-element'),
    type: EnchantEquipmentTypes.MainWeapon,
    isOriginalElement: true,
  },
]

useAutoSave({
  save: () => store.save(),
  loadFirst: () => store.init(),
})

const buildOptions = computed<{ id: number; name: string }[]>(() => {
  return enchantBuilds.value.map((build, idx) => ({
    name: build.name || t('enchant-simulator.build') + ' ' + (idx + 1),
    id: idx,
  }))
})

const currentEquipment = computed(() => currentBuild.value!.equipment)

const successRate = computed(() => {
  const rate = currentEquipment.value.successRate
  return rate === -1 ? t('enchant-simulator.success-rate-unlimited') : Math.floor(rate) + '%'
})

const selectedItems = computed(() => {
  return (selectItemTarget.target?.stats ?? []).map(stat => ({
    id: stat.statId,
    origin: stat.itemBase,
    type: stat.type,
  }))
})

const currentEquipmentType = computed<number>({
  get() {
    const eq = currentEquipment.value
    if (eq?.fieldType === EnchantEquipmentTypes.MainWeapon) {
      return eq.isOriginalElement ? 2 : 0
    }
    return 1
  },
  set(value) {
    const item = equipmentTypeOptions[value]
    currentEquipment.value.fieldType = item.type
    currentEquipment.value.isOriginalElement = item.isOriginalElement
  },
})

const isWeapon = computed(() => {
  return currentEquipmentType.value !== 1
})

const createBuild = () => {
  const prefix = t('enchant-simulator.build') + ' '
  const names = new Set(buildOptions.value.map(item => item.name))
  let index = 1
  while (names.has(prefix + index)) {
    index += 1
  }

  store.appendBuild(EnchantBuild.create(prefix + index))
}

const removeBuild = async () => {
  if (enchantBuilds.value.length === 1) {
    notify.warning(t('enchant-simulator.tips.keep-at-least-one-build'))
    return
  }

  const build = currentBuild.value
  if (!build) {
    return
  }

  const accepted = await confirm({
    title: t('enchant-simulator.tips.remove-build-title'),
    message: t('enchant-simulator.tips.remove-build-confirm', {
      name: buildOptions.value[enchantBuilds.value.indexOf(build)].name,
    }),
    confirmText: t('global.remove'),
    variant: 'danger',
  })
  if (accepted && currentBuild.value === build && enchantBuilds.value.length > 1) {
    store.removeBuild(build)
  }
}

const copyBuild = () => {
  store.copyBuild(currentBuild.value!)
  notify.success(t('enchant-simulator.tips.copy-build-success'))
}

const { exportBuild, importBuild } = useExportBuild({
  save(handler) {
    const build = currentBuild.value!
    const data = build.save()
    handler(build.name + '.txt', JSON.stringify(data))
  },
  loaded(res) {
    const saveData = JSON.parse(res) as EnchantBuildSaveData
    const build = EnchantBuild.load(saveData)
    store.appendBuild(build)
  },
})

const appendStep = () => {
  currentEquipment.value.appendStep()
}

const openSelectItem = (type: 'step', target: EnchantStep, once = false) => {
  selectItemTarget.type = type
  selectItemTarget.target = target
  selectItemTarget.once = once
  toggleSelectItemVisible(true)
}

const selectItem = (item: EnchantStatOptionBase) => {
  const { type, target } = selectItemTarget
  if (type === 'step' && target instanceof EnchantStep) {
    const matchedStat = target.stat(item.origin, item.type)
    if (matchedStat) {
      matchedStat.remove()
      return
    }
    const stat = target.appendStat(item.origin, item.type, 0)
    if (!stat) {
      notify.warning(t('enchant-simulator.tips.stats-reached-upper-limit'))
      return
    }
    const eq = stat.belongEquipment
    const { min } = stat.limit
    const pot = stat.itemBase.getPotential(stat.type, eq)
    stat.value =
      pot > stat.originalPotential
        ? min - Math.min(eq.stat(stat.itemBase, stat.type, eq.lastStep?.index).value, 0)
        : 0
  }
}

onMounted(() => {
  if (store.enchantBuilds.length === 0) {
    createBuild()
  }
})

provide(EnchantSimulatorInjectionKey, {
  openSelectItem,
  rootState: state,
})
</script>
