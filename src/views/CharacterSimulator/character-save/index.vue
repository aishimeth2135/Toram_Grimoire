<script lang="ts" setup>
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'

import { type CharacterSimulatorSaveData, useCharacterStore } from '@/stores/views/character'

import { useNotify } from '@/shared/composables/Notify'
import { LocalStorageService } from '@/shared/services/Storage'
import Cyteria from '@/shared/utils/Cyteria'

import CharacterSaveExport from './character-save-export.vue'
import CharacterSaveRow from './character-save-row.vue'

import SimulatorNumberField from '../common/simulator-number-field.vue'

defineOptions({
  name: 'CharacterSave',
})

const deleteCounter = ref(0)

const { t } = useI18n()
const notify = useNotify()
const store = useCharacterStore()

const exportSaveDataVisible = ref(false)

const deleteSavedData = () => {
  store.deleteAllSavedData()
  deleteCounter.value = 0
  notify(t('character-simulator.save-load-control.deleta-all-data-success-tips'))
}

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

<template>
  <div v-if="storageAvailable" class="space-y-3">
    <CharacterSaveRow :title="t('character-simulator.save-load-control.transfer')">
      <p>{{ t('character-simulator.save-load-control.export-save-data-caption') }}</p>
      <div class="flex flex-wrap gap-2">
        <button type="button" class="sim-action sim-primary" @click="exportSaveDataVisible = true">
          <cy-icon icon="lucide:upload" />{{ t('global.export') }}
        </button>
        <button type="button" class="sim-action" @click="importSaveData">
          <cy-icon icon="lucide:download" />{{ t('global.import') }}
        </button>
      </div>
      <p class="flex items-start gap-2 text-sm text-(--sim-muted)">
        <cy-icon icon="lucide:info" class="icon-first-line shrink-0" />
        {{ t('character-simulator.save-load-control.export-save-data-tips[0]') }}
      </p>
    </CharacterSaveRow>
    <CharacterSaveRow :title="t('character-simulator.save-load-control.local')">
      <p v-if="store.autoSaveDisabled" class="flex items-start gap-2 text-(--sim-loss)">
        <cy-icon icon="lucide:triangle-alert" class="icon-first-line shrink-0" />
        {{ t('character-simulator.save-load-control.deleta-all-data-caption.2') }}
      </p>
      <p v-else>{{ t('character-simulator.save-load-control.auto-save-caption') }}</p>
      <div class="flex flex-wrap gap-2">
        <button type="button" class="sim-action" @click="store.saveCharacterSimulator()">
          <cy-icon icon="lucide:save" />{{
            t('character-simulator.save-load-control.manual-save-button-title')
          }}
        </button>
        <button type="button" class="sim-action" @click="store.loadCharacterSimulator()">
          <cy-icon icon="lucide:folder-open" />{{
            t('character-simulator.save-load-control.manual-load-button-title')
          }}
        </button>
      </div>
      <p class="text-sm text-(--sim-muted)">
        {{ t('character-simulator.save-load-control.manual-save-load-caption') }}
      </p>
    </CharacterSaveRow>
    <details class="sim-paper group" @toggle="deleteCounter = 0">
      <summary
        class="flex min-h-11 cursor-pointer list-none items-center gap-2 p-4 text-(--sim-loss)"
      >
        <cy-icon icon="lucide:trash-2" class="shrink-0" />
        {{ t('character-simulator.save-load-control.deleta-all-data-title') }}
        <cy-icon icon="lucide:chevron-down" class="ml-auto shrink-0 group-open:rotate-180" />
      </summary>
      <div class="mx-4 space-y-3 border-t border-(--sim-line) py-4">
        <p>{{ t('character-simulator.save-load-control.deleta-all-data-caption.0') }}</p>
        <p class="text-sm text-(--sim-muted)">
          {{ t('character-simulator.save-load-control.deleta-all-data-caption.1') }}
        </p>
        <SimulatorNumberField
          v-model:value="deleteCounter"
          :title="t('character-simulator.save-load-control.deleta-all-data-counter-title')"
        />
        <button
          v-if="deleteCounter === 10"
          type="button"
          class="flex min-h-11 items-center gap-2 rounded-xl border border-current px-3 text-(--sim-loss) hover:bg-(--sim-loss)/10"
          @click="deleteSavedData"
        >
          <cy-icon icon="lucide:trash-2" />
          {{ t('character-simulator.save-load-control.deleta-all-data-title') }}
        </button>
      </div>
    </details>
    <CharacterSaveExport :visible="exportSaveDataVisible" @close="exportSaveDataVisible = false" />
  </div>
  <div v-else class="sim-paper flex items-start gap-2 p-4 text-(--sim-loss)">
    <cy-icon icon="lucide:triangle-alert" class="icon-first-line shrink-0" />
    {{ t('app.features.localStorage-inavailable-tips') }}
  </div>
</template>
