<script lang="ts" setup>
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import Draggable from 'vuedraggable'

import { useCharacterStore } from '@/stores/views/character'

import type { Character } from '@/lib/Character/Character'
import {
  CHARACTER_COMPARISON_BUILD_TABLE_LIMIT,
  CHARACTER_COMPARISON_CHARACTER_LIMIT,
  CHARACTER_COMPARISON_TABLE_LIMIT,
  type CharacterComparisonTableBuild,
} from '@/lib/Character/CharacterComparisonTable'

import CharacterDashboardSection from '../character-dashboard/character-dashboard-section.vue'
import CharacterWeaponIcons from '../character-weapon-icons.vue'
import PaperChoice from '@/components/ui/form/paper-choice.vue'
import PaperPanel from '@/components/ui/overlay/paper-panel.vue'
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
const canReorder = computed(() => comparedCharacters.value.length > 1)
const columns = useCharacterComparisonColumns(comparedCharacters)
const isCompared = (character: Character) =>
  comparedCharacters.value.some(item => item.id === character.id)
const choosingCharacters = ref(false)
</script>

<template>
  <CharacterDashboardSection :title="t('character-simulator.character-comparison.title')">
    <div class="space-y-3 p-3 @min-[30rem]:p-4">
      <div class="paper-tabs grid grid-cols-2">
        <button
          type="button"
          class="paper-action"
          :class="{ active: currentTab === 'overview' }"
          @click="currentTab = 'overview'"
        >
          {{ t('character-simulator.character-comparison.overview') }}
        </button>
        <button
          type="button"
          class="paper-action"
          :class="{ active: currentTab === 'select' }"
          @click="currentTab = 'select'"
        >
          {{ t('character-simulator.character-comparison.select-tables') }}
        </button>
      </div>
      <template v-if="currentTab === 'overview'">
        <div>
          <div class="flex flex-wrap items-center justify-between gap-x-3">
            <span class="text-positive flex min-w-0 items-center gap-2">
              <cy-icon icon="lucide:circle-check" class="shrink-0" />{{
                characterStore.currentCharacter.name
              }}
            </span>
            <button type="button" class="paper-action text-sm" @click="choosingCharacters = true">
              <cy-icon icon="lucide:users" />{{
                t('character-simulator.character-comparison.choose-characters')
              }}
              <span class="tabular-nums"
                >{{ comparedCharacters.length }} / {{ CHARACTER_COMPARISON_CHARACTER_LIMIT }}</span
              >
            </button>
          </div>
          <Draggable
            v-if="comparedCharacters.length"
            :model-value="comparedCharacters"
            item-key="id"
            :disabled="!canReorder"
            :animation="150"
            ghost-class="opacity-40"
            class="flex flex-wrap gap-1.5"
            @update:model-value="build.comparedCharacters = $event"
          >
            <template #item="{ element: character }">
              <div
                class="bg-primary-tint text-primary-ink flex min-w-0 items-center gap-1.5 rounded-lg px-2 py-1 text-sm"
                :class="{ 'cursor-grab touch-none select-none active:cursor-grabbing': canReorder }"
                :title="canReorder ? t('character-simulator.build-common.move-tips') : undefined"
              >
                <CharacterWeaponIcons
                  :character="character"
                  main-only
                  width="1.125rem"
                  class="pointer-events-none"
                />
                {{ character.name }}
                <cy-icon v-if="canReorder" icon="lucide:grip-vertical" small class="shrink-0" />
              </div>
            </template>
          </Draggable>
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
          <p class="text-muted text-sm">
            {{ t('character-simulator.character-comparison.no-tables') }}
          </p>
          <button
            type="button"
            class="paper-action paper-action-primary"
            @click="currentTab = 'select'"
          >
            <cy-icon icon="lucide:table" />{{
              t('character-simulator.character-comparison.select-tables')
            }}
          </button>
        </div>
        <PaperPanel
          v-if="choosingCharacters"
          :title="t('character-simulator.character-comparison.choose-characters')"
          @close="choosingCharacters = false"
        >
          <p class="text-muted mb-2 text-sm">
            {{
              t('character-simulator.character-comparison.compare-characters', {
                num: CHARACTER_COMPARISON_CHARACTER_LIMIT,
              })
            }}
          </p>
          <div class="text-positive flex min-h-11 items-center gap-2 px-2">
            <cy-icon icon="lucide:circle-check" class="shrink-0" />{{
              characterStore.currentCharacter.name
            }}
          </div>
          <div class="divide-line divide-y">
            <PaperChoice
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
              }}<span class="text-muted ml-auto shrink-0 text-sm tabular-nums"
                >Lv. {{ character.level }}</span
              >
            </PaperChoice>
          </div>
          <template #actions>
            <span class="text-muted mr-auto self-center text-sm tabular-nums"
              >{{ t('character-simulator.workbench.selection') }} {{ comparedCharacters.length }} /
              {{ CHARACTER_COMPARISON_CHARACTER_LIMIT }}</span
            >
            <button type="button" class="paper-action" @click="choosingCharacters = false">
              {{ t('global.close') }}
            </button>
          </template>
        </PaperPanel>
      </template>
      <template v-else>
        <div class="flex flex-wrap items-center justify-between gap-x-2">
          <p class="text-muted text-sm tabular-nums">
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
            class="paper-action"
            :disabled="characterStore.comparisonTables.length >= CHARACTER_COMPARISON_TABLE_LIMIT"
            @click="characterStore.appendComparisonTable()"
          >
            <cy-icon icon="lucide:plus" />{{ t('global.create') }}
          </button>
        </div>
        <p class="text-muted text-sm">
          {{ t('character-simulator.character-comparison.shared-tables-tips') }}
        </p>
        <div class="divide-line border-line divide-y border-t">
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
