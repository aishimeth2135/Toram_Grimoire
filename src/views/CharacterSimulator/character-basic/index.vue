<script lang="ts" setup>
import { storeToRefs } from 'pinia'
import { h, shallowRef } from 'vue'
import { useI18n } from 'vue-i18n'

import { useCharacterStore } from '@/stores/views/character'

import { useNotify } from '@/shared/composables/Notify'

import { Character, type CharacterBaseStatTypes } from '@/lib/Character/Character'

import CommonBuildPage from '../common/common-build-page.vue'
import CommonPropNumberInput from '../common/common-prop-number-input.vue'

defineOptions({
  name: 'CharacterBasic',
})

const characterStore = useCharacterStore()
const { characters, currentCharacter } = storeToRefs(characterStore)

const { t } = useI18n()
const notify = useNotify()

const baseStatRange = [1, 900]
const optionalBaseStatRange = [0, 255]

const characterOptionalBaseStatOptions = Character.optionalBaseStatTypeList

const selectedCharacter = shallowRef<Character>(currentCharacter.value)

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
        if (!characterStore.appendCharacter(from)) {
          return false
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

const addCharacater = () => {
  const character = characterStore.createCharacter(false)
  if (character) {
    selectedCharacter.value = character
  }
}

const RenderContentTitie = (attrs: { title: string }) => {
  return h(
    'div',
    {
      class: 'mt-6 flex w-full max-w-lg items-center',
    },
    [
      h('div', { class: 'flex shrink-0 items-center text-sm text-gray-40' }, attrs.title),
      h('div', { class: 'ml-2 w-full border-b border-gray-20' }),
    ]
  )
}
</script>

<template>
  <CommonBuildPage
    v-if="currentCharacter"
    v-model:selected-build="selectedCharacter"
    v-model:builds="characters"
    :current-build="currentCharacter"
    @select-build="characterStore.setCurrentCharacter"
    @add-build="addCharacater"
    @copy-build="copySelectedCharacter"
    @remove-build="removeSelectedCharacter"
  >
    <template #header>
      <div class="pb-4">
        <div class="gap-icon text-primary-50 inline-flex items-start text-sm">
          <cy-icon icon="lucide:info" small class="icon-first-line text-primary-30" />
          {{ t('character-simulator.character-basic.character-builds-tip') }}
        </div>
      </div>
    </template>
    <template #content>
      <div class="px-2">
        <RenderContentTitie :title="t('character-simulator.character-basic.character-level')" />
        <div class="mt-2">
          <CommonPropNumberInput
            v-model:value="selectedCharacter.level"
            :title="t('character-simulator.character-basic.character-level')"
            :range="[0, 350]"
          />
        </div>
        <RenderContentTitie
          :title="t('character-simulator.character-basic.character-stat-points')"
        />
        <div class="mt-2 space-y-2">
          <div v-for="baseStat in selectedCharacter.normalBaseStats" :key="baseStat.name">
            <CommonPropNumberInput
              v-model:value="baseStat.value"
              :range="baseStatRange"
              :title="baseStat.name"
            />
          </div>
          <cy-transition>
            <div>
              <CommonPropNumberInput
                v-if="selectedCharacter.optionalBaseStat"
                :key="selectedCharacter.optionalBaseStat.name"
                v-model:value="selectedCharacter.optionalBaseStat.value"
                :range="optionalBaseStatRange"
                :title="selectedCharacter.optionalBaseStat.name"
              />
            </div>
          </cy-transition>
        </div>
        <RenderContentTitie
          :title="t('character-simulator.character-basic.character-optional-base-stat')"
        />
        <div class="mt-3">
          <cy-button-radio-group
            :value="selectedCharacter.optionalBaseStat?.name ?? null"
            :options="[
              { value: null, text: t('global.none') },
              ...characterOptionalBaseStatOptions.map(value => ({ value, text: value })),
            ]"
            class="items-center"
            @update:value="changeOptionalBaseStat"
          />
        </div>
      </div>
    </template>
  </CommonBuildPage>
</template>
