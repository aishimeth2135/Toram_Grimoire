<script lang="ts">
interface CommonBuild extends CommonItem {
  name: string
}
</script>

<script lang="ts" setup generic="Build extends CommonBuild">
import { computed, ref, type VNodeChild } from 'vue'
import Draggable from 'vuedraggable'
import { type CommonItem } from '@/lib/common/Items'
import { useI18n } from 'vue-i18n'

import PaperSelect from '@/components/ui/form/paper-select.vue'

interface Props {
  icon?: string
  currentBuild: Build
  buildsReadonly?: boolean
}
interface Emits {
  (evt: 'select-build', value: Build): void
  (evt: 'add-build'): void
  (evt: 'copy-build'): void
  (evt: 'remove-build'): void
}

interface Slots {
  header?(): VNodeChild
  content(): VNodeChild
  modals?(): VNodeChild
}

const selectedBuild = defineModel<Build>('selectedBuild', {
  required: true,
})
const builds = defineModel<Build[]>('builds', { required: true })

const props = withDefaults(defineProps<Props>(), {
  icon: 'lucide:layers',
  buildsReadonly: false,
})
const emit = defineEmits<Emits>()

defineSlots<Slots>()

const { t } = useI18n()

const active = computed(() => props.currentBuild.id === selectedBuild.value.id)
const managing = ref(false)

const buildName = computed<string>({
  get() {
    return selectedBuild.value?.name || ''
  },
  set(value) {
    if (selectedBuild.value) {
      selectedBuild.value.name = value
    }
  },
})
</script>

<template>
  <div class="min-w-0">
    <section class="paper-surface mb-3 p-3">
      <div class="flex items-center gap-2">
        <PaperSelect
          v-model="selectedBuild"
          :icon="icon"
          :items="builds"
          by="id"
          menu-class="min-w-[min(24rem,calc(100vw-1.5rem))]"
          class="flex-1"
        >
          <template #badge="{ item }">
            <span v-if="item.id === currentBuild.id" class="text-positive shrink-0 text-sm">
              {{ t('character-simulator.workbench.using') }}
            </span>
          </template>
        </PaperSelect>
        <span v-if="active" class="text-positive flex shrink-0 items-center gap-1 text-sm"
          ><cy-icon icon="lucide:check" />{{ t('character-simulator.workbench.using') }}</span
        >
        <button
          v-else
          class="paper-action paper-action-primary shrink-0"
          @click="emit('select-build', selectedBuild)"
        >
          {{ t('global.apply') }}
        </button>
        <button
          class="paper-action shrink-0"
          :class="{ active: managing }"
          :title="t('character-simulator.workbench.manage')"
          @click="managing = !managing"
        >
          <cy-icon icon="lucide:ellipsis" width="1.25rem" />
        </button>
      </div>
      <p v-if="!active" class="text-muted mt-2 text-sm">
        {{ t('character-simulator.workbench.preview') }} ·
        {{ t('character-simulator.workbench.bound', { name: currentBuild.name }) }}
      </p>
      <div v-if="managing" class="border-line mt-3 border-t pt-3">
        <cy-title-input v-model:value="buildName" icon="lucide:file-pen-line" />
        <div class="flex flex-wrap items-center gap-2">
          <button v-if="!buildsReadonly" class="paper-action" @click="emit('add-build')">
            <cy-icon icon="lucide:plus" />{{ t('global.create') }}
          </button>
          <button class="paper-action" @click="emit('copy-build')">
            <cy-icon icon="lucide:copy" />{{ t('global.copy') }}
          </button>
          <button
            class="paper-action ml-auto"
            :disabled="builds.length < 2"
            @click="emit('remove-build')"
          >
            <cy-icon icon="lucide:trash" />{{ t('global.delete') }}
          </button>
        </div>
        <template v-if="!buildsReadonly && builds.length > 1">
          <p class="text-muted py-2 text-sm">
            {{ t('character-simulator.build-common.move-tips') }}
          </p>
          <Draggable
            v-model="builds"
            item-key="id"
            handle=".build-grip"
            class="max-h-60 overflow-y-auto pr-2"
          >
            <template #item="{ element }"
              ><div class="border-line flex min-h-11 items-center gap-2 border-b">
                <span class="build-grip cursor-move touch-none p-2"
                  ><cy-icon icon="lucide:grip-vertical" /></span
                >{{ element.name }}
              </div></template
            >
          </Draggable>
        </template>
      </div>
    </section>
    <section class="paper-surface p-3 sm:p-4">
      <slot name="header" />
      <slot name="content" />
    </section>
    <slot name="modals" />
  </div>
</template>
