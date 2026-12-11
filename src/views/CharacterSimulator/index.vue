<!-- eslint-disable vue/multi-word-component-names -->
<template>
  <AppLayoutMain>
    <div class="flex w-full grow flex-col overflow-x-auto">
      <CharacterStats
        :visible="characterStatsVisible"
        @close="toggleCharacterStatsVisible(false)"
      />
      <CharacterDamage :visible="damageVisible" @close="toggleDamageVisible(false)" />
      <div class="flex grow flex-col">
        <AppLayoutTopSticky>
          <cy-tabs
            :model-value="String(route.name ?? '')"
            class="mx-2 mt-2 mb-4 rounded-sm border bg-white"
            @update:model-value="navigateToTab"
          >
            <cy-tab v-for="tab in tabDatas" :key="tab.path" :value="tab.path">
              {{ tab.text }}
            </cy-tab>
          </cy-tabs>
        </AppLayoutTopSticky>
        <router-view />
      </div>
    </div>
    <AppLayoutBottom>
      <template v-if="route.name === CharacterSimulatorRouteNames.Skill" #main-custom>
        <CharacterSkillBottomMenu />
      </template>
      <template #side-buttons>
        <cy-button-circle
          icon="lucide:arrow-up-to-line"
          color="blue"
          float
          @click="scrollToPageTop"
        />
        <cy-button-circle
          :selected="damageVisible"
          icon="lucide:calculator"
          :aria-label="t('character-simulator.character-damage.title')"
          color="orange"
          float
          toggle
          @click="toggleMainContents(false).and(toggleDamageVisible)"
        />
        <cy-button-circle
          :selected="characterStatsVisible"
          icon="lucide:contact-round"
          color="bright"
          float
          toggle
          @click="toggleMainContents(false).and(toggleCharacterStatsVisible)"
        />
        <!-- <cy-button-circle
          v-if="mainStore.devMode"
          :selected="mainContents.combo"
          icon="mdi-selection-ellipse-arrow-inside"
          color="emerald"
          float
          toggle
          @click="toggle('mainContents/combo', null, false)"
        /> -->
      </template>
    </AppLayoutBottom>
    <CharacterEquipmentDetailsFloat
      v-model:equipment="editedCurrentEquipment"
      :init-mode="editedEquipmentEditMode"
      @close="editedCurrentEquipment = null"
    />
    <!-- <CharacterComboSelectSkill
      :visible="!!currentComboSkillState.current"
      :is-lead="currentComboSkillState.current?.index === 0"
      @submit="setComboSkill"
      @close="currentComboSkillState.current = null"
    /> -->
  </AppLayoutMain>
</template>

<script lang="ts" setup>
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute, useRouter } from 'vue-router'

import { useCharacterStore } from '@/stores/views/character'

import { useAppPageActions } from '@/shared/composables/App'
import { useAutoSave } from '@/shared/composables/AutoSave'
import { registViewStatesCleaning, useToggle, useToggleGroup } from '@/shared/composables/State'
import { ViewNames } from '@/shared/consts/view'

import AppLayoutBottom from '@/components/app-layout/app-layout-bottom.vue'
import AppLayoutMain from '@/components/app-layout/app-layout-main.vue'
import AppLayoutTopSticky from '@/components/app-layout/app-layout-top-sticky.vue'
import { CharacterSimulatorRouteNames } from '@/router/Character/enums'

import CharacterDamage from './character-damage/index.vue'
import CharacterEquipmentDetailsFloat from './character-equipment-details/character-equipment-details-float.vue'
import CharacterSkillBottomMenu from './character-skill/character-skill-bottom-menu.vue'
import CharacterStats from './character-stats/index.vue'

import { useCharacterSimulatorState } from './setup'

defineOptions({
  name: 'CharacterSimulator',
})

const { t } = useI18n()

const characterStatsVisible = ref(false)
const toggleCharacterStatsVisible = useToggle(characterStatsVisible)
const damageVisible = ref(false)
const toggleDamageVisible = useToggle(damageVisible)
// const comboVisible = ref(false)

const toggleMainContents = useToggleGroup([toggleCharacterStatsVisible, toggleDamageVisible])

const { scrollToPageTop } = useAppPageActions()

const characterStore = useCharacterStore()
const route = useRoute()
const router = useRouter()

const navigateToTab = (name: string) => {
  if (route.name !== name) {
    void router.push({ name })
  }
}

const { editedCurrentEquipment, editedEquipmentEditMode } = useCharacterSimulatorState()

const tabDatas = computed(() => {
  const options = []

  options.push(
    {
      path: CharacterSimulatorRouteNames.Basic,
      icon: 'lucide:user-round',
      text: t('character-simulator.character-basic.title'),
    },
    {
      path: CharacterSimulatorRouteNames.Dashboard,
      icon: 'lucide:user-round',
      text: t('character-simulator.character-dashboard.title'),
    },
    {
      path: CharacterSimulatorRouteNames.Equipment,
      icon: 'lucide:square',
      text: t('character-simulator.equipment-info.equipment'),
    },
    {
      path: CharacterSimulatorRouteNames.Skill,
      icon: 'lucide:layers',
      text: t('character-simulator.skill-build.title'),
    },
    {
      path: CharacterSimulatorRouteNames.Food,
      icon: 'lucide:apple',
      text: t('character-simulator.food-build.title'),
    },
    {
      path: CharacterSimulatorRouteNames.Registlet,
      icon: 'game-icons:beveled-star',
      text: t('character-simulator.registlet-build.title'),
    },
    {
      path: CharacterSimulatorRouteNames.Consumable,
      icon: 'lucide:flask-round',
      text: t('character-simulator.consumable-build.title'),
    },
    {
      path: CharacterSimulatorRouteNames.Save,
      icon: 'lucide:ghost',
      text: t('character-simulator.save-load-control.title'),
    }
  )

  return options
})

// const setComboSkill = (skill: Skill) => {
//   if (!currentComboSkillState.current) {
//     return
//   }
//   currentComboSkillState.current.setSkill(skill)
//   currentComboSkillState.current = null
// }

useAutoSave({
  save: () => {
    if (!characterStore.autoSaveDisabled) {
      characterStore.saveCharacterSimulator()
    }
  },
  loadFirst: () => characterStore.loadCharacterSimulator(),
})

registViewStatesCleaning(ViewNames.CharacterSimulator)
</script>
