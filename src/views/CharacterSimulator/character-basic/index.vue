<script lang="ts" setup>
import { storeToRefs } from 'pinia'
import { watch, shallowRef } from 'vue'
import { useI18n } from 'vue-i18n'

import { useCharacterStore } from '@/stores/views/character'

import { useNotify } from '@/shared/composables/Notify'

import { Character, type CharacterBaseStatTypes } from '@/lib/Character/Character'

import { CHARACTER_COMPARISON_CHARACTER_LIMIT } from '@/lib/Character/CharacterComparisonTable'

import CommonBuildPage from '../common/common-build-page.vue'
import PaperCounter from '@/components/ui/form/paper-counter.vue'

defineOptions({
  name: 'CharacterBasic',
})

const characterStore = useCharacterStore()
const { characters, currentCharacter } = storeToRefs(characterStore)

const { t } = useI18n()
const notify = useNotify()

const characterOptionalBaseStatOptions = Character.optionalBaseStatTypeList

const selectedCharacter = shallowRef<Character>(currentCharacter.value)

watch(currentCharacter, value => {
  selectedCharacter.value = value
})

const changeOptionalBaseStat = (value: CharacterBaseStatTypes | null) => {
  if (value === null) {
    selectedCharacter.value.clearOptinalBaseStat()
  } else {
    selectedCharacter.value.setOptionalBaseStat(value)
  }
}

const copySelectedCharacter = () => {
  characterStore.cloneCharacter(selectedCharacter.value)
}

const removeSelectedCharacter = () => {
  if (characters.value.length <= 1) {
    notify.warning(t('character-simulator.character-basic.at-least-one-character'))
    return
  }
  const from = selectedCharacter.value
  const bindings = { ...characterStore.getCharacterState(from) }
  const wasCurrent = from === currentCharacter.value
  const originalIndex = characters.value.indexOf(from)
  const comparisons = characters.value
    .map(character => ({
      character,
      index: character.comparisonTableBuild.comparedCharacters.indexOf(from),
    }))
    .filter(item => item.index !== -1)

  const nextIdx = characterStore.removeCharacter(from)
  selectedCharacter.value = characterStore.characters[nextIdx]
  notify.undo(
    t('character-simulator.character-basic.remove-character-success', {
      name: from.name,
    }),
    {
      icon: 'lucide:trash',
      label: t('global.recovery'),
      onUndo: () => {
        if (!characterStore.appendCharacter(from, { updateIndex: false })) {
          return false
        }

        Object.assign(characterStore.getCharacterState(from), bindings)
        const ordered = characters.value.filter(item => item !== from)
        ordered.splice(originalIndex, 0, from)
        characters.value = ordered
        for (const { character, index } of comparisons) {
          if (
            characters.value.includes(character) &&
            character.comparisonTableBuild.comparedCharacters.length <
              CHARACTER_COMPARISON_CHARACTER_LIMIT
          ) {
            character.comparisonTableBuild.comparedCharacters.splice(index, 0, from)
          }
        }

        if (wasCurrent) {
          characterStore.setCurrentCharacter(from)
        } else {
          selectedCharacter.value = from
        }
        notify.success(
          t('character-simulator.character-basic.restore-character-success', {
            name: from.name,
          })
        )
      },
    }
  )
}

const addCharacter = () => {
  const character = characterStore.createCharacter(false)
  if (character) {
    selectedCharacter.value = character
  }
}
</script>

<template>
  <CommonBuildPage
    v-if="currentCharacter"
    v-model:selected-build="selectedCharacter"
    v-model:builds="characters"
    icon="lucide:user-round"
    :current-build="currentCharacter"
    @select-build="characterStore.setCurrentCharacter"
    @add-build="addCharacter"
    @copy-build="copySelectedCharacter"
    @remove-build="removeSelectedCharacter"
  >
    <template #content>
      <div class="border-line flex items-center justify-between gap-2 border-b pb-3">
        <h2 class="paper-title">
          {{ t('character-simulator.character-basic.character-level') }}<span class="paper-rule" />
        </h2>
        <PaperCounter
          v-model:value="selectedCharacter.level"
          :min="0"
          :max="350"
          :title="t('character-simulator.character-basic.character-level')"
        />
      </div>
      <h3 class="paper-title my-3">
        {{ t('character-simulator.character-basic.character-stat-points') }}
        <span class="paper-rule" />
      </h3>
      <div
        v-for="stat in selectedCharacter.normalBaseStats"
        :key="stat.name"
        class="border-line flex flex-wrap items-center justify-between gap-1 border-b py-2"
      >
        <span class="text-lg">{{ stat.name }}</span>
        <cy-input-counter
          v-model:value="stat.value"
          inline
          :range="[1, 510]"
          min-button
          max-button
        />
      </div>
      <h3 class="paper-title my-3">
        {{ t('character-simulator.character-basic.character-optional-base-stat') }}
        <span class="paper-rule" />
      </h3>
      <cy-button-radio-group
        :value="selectedCharacter.optionalBaseStat?.name ?? null"
        :options="[
          { value: null, text: t('global.none') },
          ...characterOptionalBaseStatOptions.map(value => ({ value, text: value })),
        ]"
        class="items-center"
        @update:value="changeOptionalBaseStat"
      />
      <div
        v-if="selectedCharacter.optionalBaseStat"
        class="mt-3 flex flex-wrap items-center justify-between gap-1"
      >
        {{ selectedCharacter.optionalBaseStat.name }}
        <cy-input-counter
          v-model:value="selectedCharacter.optionalBaseStat.value"
          inline
          :range="[0, 255]"
          min-button
          max-button
        />
      </div>
      <p class="text-muted mt-4 text-sm">
        {{ t('character-simulator.character-basic.character-builds-tip') }}
      </p>
    </template>
  </CommonBuildPage>
</template>
