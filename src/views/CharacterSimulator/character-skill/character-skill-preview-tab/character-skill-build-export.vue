<script lang="ts" setup>
import { computed, ref, useTemplateRef, watch } from 'vue'
import { useI18n } from 'vue-i18n'

import { useNotify } from '@/shared/composables/Notify'
import Cyteria from '@/shared/utils/Cyteria'

import {
  type SkillBuild,
  getSkillBuildImageDataURL,
  getSkillBuildText,
} from '@/lib/Character/SkillBuild'

import SimulatorPanel from '../../common/simulator-panel.vue'

interface Props {
  skillBuild: SkillBuild
}

const props = defineProps<Props>()
const { t } = useI18n()
const notify = useNotify()

const visible = ref(false)

const ExportMode = {
  Text: 0,
  Image: 1,
} as const
export type ExportMode = (typeof ExportMode)[keyof typeof ExportMode]

const currentExportMode = ref<ExportMode>(ExportMode.Text)
const exportedTextContent = useTemplateRef('exportedTextContent')

const exportedText = computed(() => getSkillBuildText(props.skillBuild))

const exportedImage = ref<string | null>(null)
const generating = ref(false)
const zoomed = ref(false)

watch([visible, currentExportMode], async ([open, mode], _previous, onCleanup) => {
  if (!open) {
    exportedImage.value = null
    zoomed.value = false
    return
  }

  if (mode !== ExportMode.Image || exportedImage.value) {
    return
  }

  let cancelled = false
  onCleanup(() => {
    cancelled = true
    generating.value = false
  })
  generating.value = true
  const image = await getSkillBuildImageDataURL(props.skillBuild)
  if (!cancelled) {
    exportedImage.value = image
    generating.value = false
  }
})

const copyText = () => {
  if (exportedTextContent.value && Cyteria.copyToClipboard(exportedTextContent.value.innerText)) {
    notify(t('app.features.copy-to-clipboard-success-tips'))
  }
}

const downloadImage = () => {
  if (!exportedImage.value) {
    return
  }

  Cyteria.file.save({
    dataUrl: exportedImage.value,
    fileName: props.skillBuild.name + '.png',
  })
}
</script>

<template>
  <button class="sim-action" @click="visible = true">
    <cy-icon icon="lucide:share" />{{ t('global.export') }}
  </button>
  <SimulatorPanel
    v-if="visible"
    wide
    :title="t('character-simulator.skill-build.export-buile-title')"
    @close="visible = false"
  >
    <div class="sticky -top-4 z-1 bg-(--sim-paper) pb-3">
      <div class="sim-tabs grid grid-cols-2">
        <button
          v-for="mode in [ExportMode.Text, ExportMode.Image]"
          :key="mode"
          class="sim-action"
          :class="{ active: currentExportMode === mode }"
          @click="currentExportMode = mode"
        >
          {{
            mode === ExportMode.Text
              ? t('character-simulator.skill-build.export-text')
              : t('character-simulator.skill-build.export-image')
          }}
        </button>
      </div>
    </div>
    <h3 class="sim-title mb-2">{{ skillBuild.name }}<span class="sim-rule" /></h3>
    <div v-if="currentExportMode === ExportMode.Text">
      <p class="mb-3 text-sm text-(--sim-muted)">
        {{ t('character-simulator.skill-build.export-text-caption') }}
      </p>
      <div ref="exportedTextContent" class="tabular-nums select-text" v-html="exportedText" />
    </div>
    <div v-else>
      <p v-if="generating" class="flex items-center gap-2 py-4 text-(--sim-muted)">
        <cy-icon icon="lucide:loader-circle" class="animate-spin" />
        {{ t('character-simulator.skill-build.generating-image') }}
      </p>
      <p v-else-if="!exportedImage" class="py-4 text-(--sim-loss)">
        {{ t('character-simulator.skill-build.image-failed') }}
      </p>
      <template v-else>
        <details class="mb-3 text-sm text-(--sim-muted)">
          <summary class="min-h-11 cursor-pointer py-2">
            {{ t('character-simulator.skill-build.export-image-caption.0') }}
          </summary>
          <p>{{ t('character-simulator.skill-build.export-image-caption.1') }}</p>
          <p>{{ t('character-simulator.skill-build.export-image-caption.2') }}</p>
        </details>
        <div class="overflow-x-auto">
          <img
            :src="exportedImage"
            :alt="skillBuild.name"
            :title="
              t(
                zoomed ? 'character-simulator.workbench.full' : 'character-simulator.workbench.zoom'
              )
            "
            class="mx-auto"
            :class="zoomed ? 'max-w-none cursor-zoom-out' : 'max-w-full cursor-zoom-in'"
            @click="zoomed = !zoomed"
          />
        </div>
      </template>
    </div>
    <template #actions>
      <button
        v-if="currentExportMode === ExportMode.Text"
        class="sim-action sim-primary"
        @click="copyText"
      >
        <cy-icon icon="lucide:copy" />{{ t('global.copy') }}
      </button>
      <button
        v-else
        class="sim-action sim-primary"
        :disabled="!exportedImage"
        @click="downloadImage"
      >
        <cy-icon icon="lucide:download" />{{ t('global.download') }}
      </button>
    </template>
  </SimulatorPanel>
</template>
