<script lang="ts" setup>
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'

import { useCharacterStore } from '@/stores/views/character'

import Grimoire from '@/shared/Grimoire'

import type { CharacterStat } from '@/lib/Character/Character'
import {
  CHARACTER_COMPARISON_BUILD_TABLE_LIMIT,
  CHARACTER_COMPARISON_TABLE_LIMIT,
  type CharacterComparisonTable,
  type CharacterComparisonTableBuild,
} from '@/lib/Character/CharacterComparisonTable'

import PaperChoice from '@/components/ui/form/paper-choice.vue'
import PaperPanel from '@/components/ui/overlay/paper-panel.vue'
import PaperSearch from '@/components/ui/form/paper-search.vue'

interface Props {
  table: CharacterComparisonTable
}
interface Emits {
  (evt: 'update:name', value: string): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()
const { t } = useI18n()
const characterStore = useCharacterStore()
const build = computed<CharacterComparisonTableBuild>(
  () => characterStore.currentCharacter.comparisonTableBuild
)
const selected = computed(() => build.value.tables.some(table => table.id === props.table.id))
const isEditing = ref(false)
const searchText = ref('')
const statOptions = computed<CharacterStat[]>(() => {
  const search = searchText.value.trim().toLocaleLowerCase()
  return Grimoire.Character.characterStatCategoryList
    .flatMap(category => category.stats)
    .filter(
      stat =>
        stat.options.hidden !== 0 &&
        (!search || stat.name.toLocaleLowerCase().includes(search) || stat.id.includes(search))
    )
})
const selectedStats = computed<CharacterStat[]>(() => {
  const available = Grimoire.Character.characterStatCategoryList.flatMap(category => category.stats)
  return props.table.characterStatIds
    .map(id => available.find(stat => stat.id === id && stat.options.hidden !== 0))
    .filter((stat): stat is CharacterStat => !!stat)
})
const confirmingDelete = ref(false)

const close = () => {
  isEditing.value = false
  confirmingDelete.value = false
}

const copyTable = () => {
  characterStore.appendComparisonTable(props.table.clone())
  close()
}
</script>

<template>
  <div class="py-2">
    <div class="flex items-center gap-2">
      <PaperChoice
        class="grow"
        :selected="selected"
        :disabled="!selected && build.tables.length >= CHARACTER_COMPARISON_BUILD_TABLE_LIMIT"
        @click="build.toggleTable(table)"
      >
        {{ table.name || t('character-simulator.character-comparison.new-table') }}
      </PaperChoice>
      <button type="button" class="paper-action shrink-0 text-sm" @click="isEditing = true">
        <cy-icon icon="lucide:square-pen" />{{ t('character-simulator.workbench.edit') }}
      </button>
    </div>
    <p class="text-muted pr-2 pb-1 pl-9 text-sm/relaxed">
      {{
        selectedStats.map(stat => stat.name).join(t('global.split-string')) ||
        t('character-simulator.character-comparison.no-selection')
      }}
    </p>
    <PaperPanel
      v-if="isEditing"
      :title="t('character-simulator.character-comparison.edit-table')"
      @close="close"
    >
      <p class="text-muted mb-3 text-sm">
        {{ t('character-simulator.character-comparison.shared-tables-tips') }}
      </p>
      <label class="paper-field">
        <span class="shrink-0 text-sm">{{
          t('character-simulator.character-comparison.table-name')
        }}</span>
        <input
          type="text"
          maxlength="64"
          :value="table.name"
          @input="emit('update:name', ($event.target as HTMLInputElement).value)"
        />
      </label>
      <div class="my-3">
        <div v-if="selectedStats.length" class="flex flex-wrap gap-1.5">
          <button
            v-for="stat in selectedStats"
            :key="stat.id"
            type="button"
            class="bg-primary-tint text-primary-ink hover:bg-primary-surface flex min-w-0 cursor-pointer items-center gap-1.5 rounded-lg px-2 py-1 text-sm"
            @click="table.toggleCharacterStatIds(stat.id)"
          >
            {{ stat.name }}<cy-icon icon="lucide:x" small class="shrink-0" />
          </button>
        </div>
        <p v-else class="text-muted text-sm">
          {{ t('character-simulator.character-comparison.no-selection') }}
        </p>
      </div>
      <div class="bg-paper sticky -top-4 z-10 pb-2">
        <h3 class="paper-title mb-2">
          {{ t('character-simulator.character-comparison.select-stats')
          }}<span class="paper-rule" />
        </h3>
        <PaperSearch
          v-model="searchText"
          :placeholder="t('character-simulator.workbench.search-stats')"
        />
      </div>
      <div v-if="statOptions.length" class="divide-line divide-y">
        <PaperChoice
          v-for="stat in statOptions"
          :key="stat.id"
          class="w-full"
          :selected="table.characterStatIds.includes(stat.id)"
          @click="table.toggleCharacterStatIds(stat.id)"
        >
          {{ stat.name }}
        </PaperChoice>
      </div>
      <p v-else class="text-muted py-3 text-sm">
        {{ t('character-simulator.character-comparison.no-match') }}
      </p>
      <template #actions>
        <div v-if="confirmingDelete" class="min-w-0 grow">
          <p class="text-loss mb-2 text-sm">
            {{ t('character-simulator.character-comparison.delete-table', { name: table.name }) }}
          </p>
          <div class="flex justify-end gap-2">
            <button type="button" class="paper-action" @click="confirmingDelete = false">
              {{ t('global.cancel') }}
            </button>
            <button
              type="button"
              class="paper-action text-loss!"
              @click="characterStore.removeComparisonTable(table)"
            >
              <cy-icon icon="lucide:trash-2" />{{ t('global.delete') }}
            </button>
          </div>
        </div>
        <template v-else>
          <button
            type="button"
            class="paper-action text-loss! mr-auto"
            @click="confirmingDelete = true"
          >
            <cy-icon icon="lucide:trash-2" />{{ t('global.delete') }}
          </button>
          <button
            type="button"
            class="paper-action"
            :disabled="characterStore.comparisonTables.length >= CHARACTER_COMPARISON_TABLE_LIMIT"
            @click="copyTable"
          >
            <cy-icon icon="lucide:copy" />{{ t('global.copy') }}
          </button>
          <button type="button" class="paper-action" @click="close">{{ t('global.close') }}</button>
        </template>
      </template>
    </PaperPanel>
  </div>
</template>
