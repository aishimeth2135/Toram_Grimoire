<script lang="ts" setup>
import { storeToRefs } from 'pinia'
import { watch, shallowRef } from 'vue'
import { useI18n } from 'vue-i18n'

import { useCharacterStore } from '@/stores/views/character'

import { useNotify } from '@/shared/composables/Notify'

import { Character, type CharacterBaseStatTypes } from '@/lib/Character/Character'

import { CHARACTER_COMPARISON_CHARACTER_LIMIT } from '@/lib/Character/CharacterComparisonTable'

import CommonBuildPage from '../common/common-build-page.vue'
import SimulatorCounter from '../common/simulator-counter.vue'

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
    notify(t('character-simulator.character-basic.at-least-one-character'))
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
        notify(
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
      <div class="flex items-center justify-between gap-2 border-b border-(--sim-line) pb-3">
        <h2 class="sim-title">
          {{ t('character-simulator.character-basic.character-level') }}<span class="sim-rule" />
        </h2>
        <SimulatorCounter
          v-model:value="selectedCharacter.level"
          :min="0"
          :max="350"
          :title="t('character-simulator.character-basic.character-level')"
        />
      </div>
      <h3 class="sim-title my-3">
        {{ t('character-simulator.character-basic.character-stat-points') }}
        <span class="sim-rule" />
      </h3>
      <div
        v-for="stat in selectedCharacter.normalBaseStats"
        :key="stat.name"
        class="flex items-center justify-between border-b border-(--sim-line) py-2"
      >
        <span class="pl-2 text-lg">{{ stat.name }}</span>
        <SimulatorCounter v-model:value="stat.value" :min="1" :max="900" />
      </div>
      <h3 class="sim-title my-3">
        {{ t('character-simulator.character-basic.character-optional-base-stat') }}
        <span class="sim-rule" />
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
      <div v-if="selectedCharacter.optionalBaseStat" class="mt-3 flex items-center justify-between">
        {{ selectedCharacter.optionalBaseStat.name }}
        <SimulatorCounter
          v-model:value="selectedCharacter.optionalBaseStat.value"
          :min="0"
          :max="255"
        />
      </div>
      <p class="mt-4 text-sm text-(--sim-muted)">
        {{ t('character-simulator.character-basic.character-builds-tip') }}
      </p>
    </template>
  </CommonBuildPage>
</template>
