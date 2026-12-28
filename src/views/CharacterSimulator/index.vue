<script lang="ts" setup>
import { computed, nextTick, ref, useTemplateRef, watch, watchEffect } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute, useRouter } from 'vue-router'

import { useCharacterStore } from '@/stores/views/character'
import { useCharacterSkillBuildStore } from '@/stores/views/character/skill-build'

import { useAppPageActions } from '@/shared/composables/App'
import { useAutoSave } from '@/shared/composables/AutoSave'
import { useElementWidthInRem } from '@/shared/composables/ElementObserver'
import { registViewStatesCleaning } from '@/shared/composables/State'
import { REGISTLET_ICON, SKILL_ICON } from '@/shared/consts/route'
import { ViewNames } from '@/shared/consts/view'

import type { Character } from '@/lib/Character/Character'

import AppLayoutMain from '@/components/app-layout/app-layout-main.vue'
import { CharacterSimulatorRouteNames as Pages } from '@/router/Character/enums'

import CharacterDamage from './character-damage/index.vue'
import CharacterEquipmentDetailsFloat from './character-equipment-details/character-equipment-details-float.vue'
import CharacterStats from './character-stats/index.vue'
import CharacterWeaponIcons from './character-weapon-icons.vue'
import PaperPanel from '@/components/ui/overlay/paper-panel.vue'

import { useSkillMenuState } from './character-skill/setup'
import { useCharacterSimulatorState } from './setup'

defineOptions({ name: 'CharacterSimulator' })

const { t } = useI18n()
const characterStore = useCharacterStore()
const route = useRoute()
const router = useRouter()
const { scrollToPageTop } = useAppPageActions()
const skillStore = useCharacterSkillBuildStore()
const skillMenu = useSkillMenuState()

watch(() => skillStore.currentSkillBuild, skillMenu.reset, { immediate: true })

const { editedCurrentEquipment, editedEquipmentEditMode, panel, characterSimulatorOptions } =
  useCharacterSimulatorState()
const book = useTemplateRef('book')
const bookWidth = useElementWidthInRem(book)
const wide = computed(() => bookWidth.value >= 62.5)
const showTopHint = ref(false)

watchEffect(onCleanup => {
  const root = document.getElementById('app-root')
  if (wide.value || !root) {
    showTopHint.value = false
    return
  }

  const updateHint = () => {
    showTopHint.value =
      root.scrollTop > 0 &&
      (root.scrollTop >= root.clientHeight / 2 ||
        root.scrollTop + root.clientHeight >= root.scrollHeight - 1)
  }
  updateHint()
  root.addEventListener('scroll', updateHint, { passive: true })
  onCleanup(() => root.removeEventListener('scroll', updateHint))
})

watch(wide, () => {
  if (panel.value === 'stats' || panel.value === 'more') {
    panel.value = null
  }
})

const navigate = async (name: string) => {
  panel.value = null
  await nextTick()
  if (route.name !== name) {
    await router.push({ name })
  } else {
    scrollToPageTop()
  }
}

const openSkillBuild = () => {
  // Return to the active builds even when another configuration was being previewed.
  characterStore.setCurrentCharacter(characterStore.currentCharacter)
  void navigate(Pages.Skill)
}

const selectCharacter = (character: Character) => {
  characterStore.setCurrentCharacter(character)
  panel.value = null
}

interface PlayerOption {
  character: Character
  builds: typeof characterStore.currentCharacterState
}

const players = computed<PlayerOption[]>(() =>
  characterStore.characters.map(character => ({
    character,
    builds: characterStore.getCharacterState(character),
  }))
)
const bindings = computed<typeof characterStore.currentCharacterState>(
  () => characterStore.currentCharacterState
)

const tabDatas = computed<{ path: Pages; icon: string; text: string }[]>(() => {
  return [
    {
      path: Pages.Basic,
      icon: 'lucide:user-round',
      text: t('character-simulator.workbench.nav.character'),
    },
    {
      path: Pages.Dashboard,
      icon: 'lucide:layout-dashboard',
      text: t('character-simulator.character-dashboard.title'),
    },
    {
      path: Pages.Equipment,
      icon: 'lucide:swords',
      text: t('character-simulator.workbench.nav.equipment'),
    },
    {
      path: Pages.Skill,
      icon: SKILL_ICON,
      text: t('character-simulator.skill-build.title'),
    },
    {
      path: Pages.Food,
      icon: 'lucide:apple',
      text: t('character-simulator.food-build.title'),
    },
    {
      path: Pages.Registlet,
      icon: REGISTLET_ICON,
      text: t('character-simulator.registlet-build.title'),
    },
    {
      path: Pages.Consumable,
      icon: 'lucide:flask-round',
      text: t('character-simulator.workbench.nav.consumables'),
    },
    {
      path: Pages.Save,
      icon: 'lucide:save',
      text: t('character-simulator.save-load-control.title'),
    },
  ]
})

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

<template>
  <AppLayoutMain class="paper-theme sim-theme">
    <div ref="book" class="sim-book grow" :class="{ 'sim-wide': wide }">
      <header class="sim-header paper-surface rounded-[0.1875rem]! shadow-none!">
        <button class="paper-action min-w-0" @click="panel = 'players'">
          <span class="sim-avatar"><cy-icon icon="lucide:user-round" width="1.25rem" /></span>
          <span class="text-ink truncate text-lg">
            {{ characterStore.currentCharacter.name }}
          </span>
          <span class="shrink-0 text-sm">Lv. {{ characterStore.currentCharacter.level }}</span>
          <cy-icon icon="lucide:chevron-down" />
        </button>
        <template v-if="wide">
          <button class="paper-action" @click="navigate(Pages.Equipment)">
            <CharacterWeaponIcons :character="characterStore.currentCharacter" />
          </button>
          <button class="paper-action max-w-52 min-w-0 text-sm" @click="openSkillBuild">
            <cy-icon :icon="SKILL_ICON" />
            <span class="truncate">{{ bindings.skillBuild.name }}</span>
          </button>
        </template>
        <div class="sim-tools ml-auto flex shrink-0 gap-1">
          <button v-if="!wide" class="paper-action" @click="panel = 'stats'">
            <cy-icon icon="lucide:contact-round" />{{ t('character-simulator.workbench.stats') }}
          </button>
          <button class="paper-action" @click="panel = 'damage'">
            <cy-icon icon="lucide:calculator" />{{
              wide
                ? t('character-simulator.character-damage.title')
                : t('character-simulator.workbench.damage')
            }}
          </button>
        </div>
      </header>
      <div class="sim-workspace">
        <nav class="sim-nav paper-surface">
          <button
            v-for="tab in tabDatas.slice(0, wide ? 8 : 4)"
            :key="tab.path"
            :class="{ active: route.name === tab.path }"
            @click="navigate(tab.path)"
          >
            <cy-icon
              :icon="showTopHint && route.name === tab.path ? 'lucide:arrow-up-to-line' : tab.icon"
              width="1.3rem"
            />{{ tab.text }}
          </button>
          <button
            v-if="!wide"
            :class="{ active: tabDatas.slice(4).some(tab => tab.path === route.name) }"
            @click="panel = 'more'"
          >
            <cy-icon icon="lucide:layout-grid" width="1.3rem" />{{
              t('character-simulator.workbench.more')
            }}
          </button>
        </nav>
        <section class="min-w-0 wrap-anywhere">
          <router-view />
        </section>
        <aside
          v-if="wide"
          class="paper-surface sticky top-17 max-h-[calc(100dvh-5rem)] overflow-auto overscroll-contain p-4"
        >
          <div class="mb-1 flex flex-wrap items-center gap-x-1">
            <h2 class="paper-title whitespace-nowrap">
              {{ t('character-simulator.character-stats') }}<span class="paper-rule" />
            </h2>
            <cy-button-toggle
              v-model:selected="characterSimulatorOptions.characterStatsDetailPreviewVisible"
              class="min-h-11 text-sm"
              :title="t('character-simulator.character-stat-detail.show-detail-preview')"
            >
              {{ t('character-simulator.character-stat-detail.short-preview') }}
            </cy-button-toggle>
          </div>
          <CharacterStats />
        </aside>
      </div>
      <PaperPanel
        v-if="panel === 'players'"
        :title="t('character-simulator.workbench.switch')"
        @close="panel = null"
      >
        <button
          v-for="{ character, builds } in players"
          :key="character.id"
          class="hover:bg-primary-tint flex min-h-16 w-full cursor-pointer flex-col items-start gap-1 rounded-xl p-3 text-left wrap-anywhere"
          :class="{ 'bg-primary-selected': character === characterStore.currentCharacter }"
          @click="selectCharacter(character)"
        >
          <span class="flex items-center gap-2"
            ><cy-icon v-if="character === characterStore.currentCharacter" icon="lucide:check" />{{
              character.name
            }}　Lv. {{ character.level }}</span
          >
          <span class="text-muted flex items-center gap-2 text-sm">
            <CharacterWeaponIcons :character="character" />
            <span>{{ builds.skillBuild.name }}</span>
          </span>
        </button>
        <template #actions
          ><button class="paper-action" @click="navigate(Pages.Basic)">
            <cy-icon icon="lucide:settings-2" />{{ t('character-simulator.character-basic.title') }}
          </button></template
        >
      </PaperPanel>
      <PaperPanel
        v-if="panel === 'more'"
        :title="t('character-simulator.workbench.more')"
        @close="panel = null"
      >
        <div class="grid grid-cols-2 gap-2">
          <button
            v-for="tab in tabDatas.slice(4)"
            :key="tab.path"
            class="paper-action"
            :class="{ active: route.name === tab.path }"
            @click="navigate(tab.path)"
          >
            <cy-icon
              :icon="showTopHint && route.name === tab.path ? 'lucide:arrow-up-to-line' : tab.icon"
            />{{ tab.text }}
          </button>
        </div>
      </PaperPanel>
      <PaperPanel
        v-if="panel === 'stats'"
        :title="t('character-simulator.character-stats')"
        @close="panel = null"
        ><CharacterStats show-preview-toggle
      /></PaperPanel>
      <PaperPanel
        v-if="panel === 'damage'"
        wide
        :title="t('character-simulator.character-damage.title')"
        @close="panel = null"
        ><CharacterDamage @skills="navigate(Pages.Skill)"
      /></PaperPanel>
      <CharacterEquipmentDetailsFloat
        v-model:equipment="editedCurrentEquipment"
        :init-mode="editedEquipmentEditMode"
        @close="editedCurrentEquipment = null"
      />
    </div>
  </AppLayoutMain>
</template>

<style src="./simulator.css"></style>
