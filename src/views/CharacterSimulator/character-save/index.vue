<template>
  <div v-if="storageAvailable" class="space-y-3">
    <CharacterSaveRow icon="lucide:upload">
      <div>
        {{ t('character-simulator.save-load-control.export-save-data-caption') }}
      </div>
      <div class="py-2">
        <div class="gap-icon text-primary-50 inline-flex items-center text-sm">
          <cy-icon icon="lucide:info" small class="text-primary-30" />
          {{ t('character-simulator.save-load-control.export-save-data-tips[0]') }}
        </div>
      </div>
      <div class="flex flex-wrap items-center gap-2 py-2">
        <cy-button-action icon="lucide:upload" @click="toggleExportSaveDataVisible(true)">
          {{ t('character-simulator.save-load-control.export-save-data-title') }}
        </cy-button-action>
        <cy-button-action icon="lucide:download" @click="importSaveData">
          {{ t('global.import') }}
        </cy-button-action>
      </div>
    </CharacterSaveRow>
    <CharacterSaveRow icon="lucide:message-square-more">
      <div>
        {{ t('character-simulator.save-load-control.manual-save-load-caption') }}
      </div>
      <div class="flex flex-wrap gap-2 pt-4 pb-2">
        <cy-button-action icon="lucide:save" @click="store.saveCharacterSimulator()">
          {{ t('character-simulator.save-load-control.manual-save-button-title') }}
        </cy-button-action>
        <cy-button-action icon="lucide:archive-arrow-up" @click="store.loadCharacterSimulator()">
          {{ t('character-simulator.save-load-control.manual-load-button-title') }}
        </cy-button-action>
      </div>
    </CharacterSaveRow>
    <details class="sim-paper" @toggle="deleteCounter = 0">
      <summary class="cursor-pointer p-4 text-(--sim-loss)">
        {{ t('character-simulator.save-load-control.deleta-all-data-title') }}
      </summary>
      <CharacterSaveRow icon="lucide:trash">
        <div>
          {{ t('character-simulator.save-load-control.deleta-all-data-caption.0') }}
        </div>
        <div class="py-2">
          <div class="gap-icon text-primary-50 mt-2 inline-flex items-center text-sm">
            <cy-icon icon="lucide:info" small class="text-primary-30" />
            {{ t('character-simulator.save-load-control.deleta-all-data-caption.1') }}
          </div>
          <div class="gap-icon text-primary-50 mt-2 inline-flex items-center text-sm">
            <cy-icon icon="lucide:info" small class="text-primary-30" />
            {{ t('character-simulator.save-load-control.deleta-all-data-caption.2') }}
          </div>
        </div>
        <div class="py-2">
          <cy-input-counter v-model:value="deleteCounter">
            <template #title>
              <div class="gap-icon text-primary-90 inline-flex items-center">
                <cy-icon icon="lucide:trash" class="text-primary-30" />
                {{ t('character-simulator.save-load-control.deleta-all-data-counter-title') }}
              </div>
            </template>
          </cy-input-counter>
          <div class="mt-2">
            <cy-button-action
              v-if="deleteCounter === 10"
              icon="lucide:trash"
              @click="
                (store.deleteAllSavedData(),
                notify(t('character-simulator.save-load-control.deleta-all-data-success-tips')))
              "
            >
              {{ t('character-simulator.save-load-control.deleta-all-data-title') }}
            </cy-button-action>
          </div>
        </div>
      </CharacterSaveRow>
    </details>
    <p v-if="store.autoSaveDisabled" class="text-(--sim-loss)">
      {{ t('character-simulator.save-load-control.deleta-all-data-caption.2') }}
    </p>
    <CharacterSaveExport :visible="exportSaveDataVisible" @close="toggleExportSaveDataVisible" />
  </div>
  <cy-default-tips v-else icon="lucide:ghost">
    {{ t('app.features.localStorage-inavailable-tips') }}
  </cy-default-tips>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'

import { type CharacterSimulatorSaveData, useCharacterStore } from '@/stores/views/character'

import { useNotify } from '@/shared/composables/Notify'
import { useToggle } from '@/shared/composables/State'
import { LocalStorageService } from '@/shared/services/Storage'
import Cyteria from '@/shared/utils/Cyteria'

import CharacterSaveExport from './character-save-export.vue'
import CharacterSaveRow from './character-save-row.vue'

import { useSimulatorBack } from '../setup'

defineOptions({
  name: 'CharacterSave',
})

const deleteCounter = ref(0)

const { t } = useI18n()
const notify = useNotify()
const store = useCharacterStore()

const exportSaveDataVisible = ref(false)
const toggleExportSaveDataVisible = useToggle(exportSaveDataVisible)

useSimulatorBack(
  () => exportSaveDataVisible.value,
  () => toggleExportSaveDataVisible(false)
)

const storageAvailable = LocalStorageService.isAvailable()

const importSaveData = () => {
  Cyteria.file.load({
    succeed: res => {
      try {
        const data = JSON.parse(res) as CharacterSimulatorSaveData
        store.loadCharacterSimulatorSaveData(data)
        notify(t('common.export-build.load-success-tips'))
      } catch (_error) {
        notify(t('common.export-build.load-failed-tips'))
      }
    },
    error: () => notify(t('common.export-build.load-unknown-error-tips')),
    checkFileType: fileType => {
      if (fileType !== 'txt') {
        notify(t('common.export-build.load-wrong-file-type-tips'))
        return false
      }
      return true
    },
  })
}
</script>
