<script lang="ts" setup>
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'

import { useCharacterStore } from '@/stores/views/character'

import type { Character } from '@/lib/Character/Character'
import {
  CHARACTER_COMPARISON_BUILD_TABLE_LIMIT,
  CHARACTER_COMPARISON_CHARACTER_LIMIT,
  CHARACTER_COMPARISON_TABLE_LIMIT,
  type CharacterComparisonTableBuild,
} from '@/lib/Character/CharacterComparisonTable'

import CharacterDashboardSection from '../character-dashboard/character-dashboard-section.vue'
import SimulatorChoice from '../common/simulator-choice.vue'
import SimulatorPanel from '../common/simulator-panel.vue'
import CharacterComparisonTableEditor from './character-comparison-table-editor.vue'
import CharacterComparisonTable from './character-comparison-table.vue'

import { useCharacterComparisonColumns } from './setup'

const { t } = useI18n()
const characterStore = useCharacterStore()
const currentTab = ref<'overview' | 'select'>('overview')
const build = computed<CharacterComparisonTableBuild>(
  () => characterStore.currentCharacter.comparisonTableBuild
)
const otherCharacters = computed<Character[]>(() =>
  characterStore.characters.filter(character => character.id !== characterStore.currentCharacter.id)
)
const comparedCharacters = computed<Character[]>(() =>
  build.value.comparedCharacters.filter(character =>
    otherCharacters.value.some(item => item.id === character.id)
  )
)
const columns = useCharacterComparisonColumns(comparedCharacters)
const isCompared = (character: Character) =>
  comparedCharacters.value.some(item => item.id === character.id)
const choosingCharacters = ref(false)
</script>

<template>
  <CharacterDashboardSection :title="t('character-simulator.character-comparison.title')">
    <div class="space-y-3 p-3 @min-[30rem]:p-4">
      <div class="sim-tabs grid grid-cols-2">
        <button
          type="button"
          class="sim-action"
          :class="{ active: currentTab === 'overview' }"
          @click="currentTab = 'overview'"
        >
          {{ t('character-simulator.character-comparison.overview') }}
        </button>
        <button
          type="button"
          class="sim-action"
          :class="{ active: currentTab === 'select' }"
          @click="currentTab = 'select'"
        >
          {{ t('character-simulator.character-comparison.select-tables') }}
        </button>
      </div>
      <template v-if="currentTab === 'overview'">
        <div class="flex flex-wrap items-center justify-between gap-x-3">
          <span class="flex min-w-0 items-center gap-2 text-(--sim-positive)">
            <cy-icon icon="lucide:circle-check" class="shrink-0" />{{
              characterStore.currentCharacter.name
            }}
          </span>
          <button type="button" class="sim-action text-sm" @click="choosingCharacters = true">
            <cy-icon icon="lucide:users" />{{
              t('character-simulator.character-comparison.choose-characters')
            }}
            <span class="tabular-nums"
              >{{ comparedCharacters.length }} / {{ CHARACTER_COMPARISON_CHARACTER_LIMIT }}</span
            >
          </button>
        </div>
        <div v-if="comparedCharacters.length" class="flex flex-wrap gap-x-2">
          <button
            v-for="character in comparedCharacters"
            :key="character.id"
            type="button"
            class="sim-action text-sm"
            @click="build.toggleCharacter(character)"
          >
            {{ character.name }}<cy-icon icon="lucide:x" small />
          </button>
        </div>
        <template v-if="build.tables.length">
          <CharacterComparisonTable
            v-for="table in build.tables"
            :key="table.id"
            :table="table"
            :columns="columns"
          />
        </template>
        <div v-else class="space-y-3 py-3 text-center">
          <p class="text-sm text-(--sim-muted)">
            {{ t('character-simulator.character-comparison.no-tables') }}
          </p>
          <button type="button" class="sim-action sim-primary" @click="currentTab = 'select'">
            <cy-icon icon="lucide:table" />{{
              t('character-simulator.character-comparison.select-tables')
            }}
          </button>
        </div>
        <SimulatorPanel
          v-if="choosingCharacters"
          :title="t('character-simulator.character-comparison.choose-characters')"
          @close="choosingCharacters = false"
        >
          <p class="mb-2 text-sm text-(--sim-muted)">
            {{
              t('character-simulator.character-comparison.compare-characters', {
                num: CHARACTER_COMPARISON_CHARACTER_LIMIT,
              })
            }}
          </p>
          <div class="flex min-h-11 items-center gap-2 px-2 text-(--sim-positive)">
            <cy-icon icon="lucide:circle-check" class="shrink-0" />{{
              characterStore.currentCharacter.name
            }}
          </div>
          <div class="divide-y divide-(--sim-line)">
            <SimulatorChoice
              v-for="character in otherCharacters"
              :key="character.id"
              class="w-full"
              :selected="isCompared(character)"
              :disabled="
                !isCompared(character) &&
                comparedCharacters.length >= CHARACTER_COMPARISON_CHARACTER_LIMIT
              "
              @click="build.toggleCharacter(character)"
            >
              {{ character.name
              }}<span class="ml-auto shrink-0 text-sm text-(--sim-muted) tabular-nums"
                >Lv. {{ character.level }}</span
              >
            </SimulatorChoice>
          </div>
          <template #actions>
            <span class="mr-auto self-center text-sm text-(--sim-muted) tabular-nums"
              >{{ t('character-simulator.workbench.selection') }} {{ comparedCharacters.length }} /
              {{ CHARACTER_COMPARISON_CHARACTER_LIMIT }}</span
            >
            <button type="button" class="sim-action" @click="choosingCharacters = false">
              {{ t('global.close') }}
            </button>
          </template>
        </SimulatorPanel>
      </template>
      <template v-else>
        <div class="flex flex-wrap items-center justify-between gap-x-2">
          <p class="text-sm text-(--sim-muted) tabular-nums">
            {{
              t('character-simulator.character-comparison.table-limits', {
                selected: build.tables.length,
                selectionLimit: CHARACTER_COMPARISON_BUILD_TABLE_LIMIT,
                total: characterStore.comparisonTables.length,
                totalLimit: CHARACTER_COMPARISON_TABLE_LIMIT,
              })
            }}
          </p>
          <button
            type="button"
            class="sim-action"
            :disabled="characterStore.comparisonTables.length >= CHARACTER_COMPARISON_TABLE_LIMIT"
            @click="characterStore.appendComparisonTable()"
          >
            <cy-icon icon="lucide:plus" />{{ t('global.create') }}
          </button>
        </div>
        <p class="text-sm text-(--sim-muted)">
          {{ t('character-simulator.character-comparison.shared-tables-tips') }}
        </p>
        <div class="divide-y divide-(--sim-line) border-t border-(--sim-line)">
          <CharacterComparisonTableEditor
            v-for="table in characterStore.comparisonTables"
            :key="table.id"
            :table="table"
            @update:name="table.name = $event"
          />
        </div>
      </template>
    </div>
  </CharacterDashboardSection>
</template>
