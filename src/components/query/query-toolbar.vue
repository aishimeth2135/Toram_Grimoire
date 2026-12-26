<script lang="ts" setup generic="Mode extends string">
import { type VNodeChild, computed, onMounted, onUnmounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { onBeforeRouteLeave } from 'vue-router'

interface ModeOption {
  id: Mode
  icon: string
  text: string
}

interface Props {
  modes?: ModeOption[]
  mode?: Mode
  panelTitle?: string
  countText?: string
}
interface Emits {
  (evt: 'select-mode', mode: Mode): void
  (evt: 'close'): void
}
interface Slots {
  default(): VNodeChild
  actions?(): VNodeChild
  search?(): VNodeChild
  panel?(): VNodeChild
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()
defineSlots<Slots>()

const { t } = useI18n()

const currentMode = computed<ModeOption | undefined>(
  () => props.modes?.find(option => option.id === props.mode) ?? props.modes?.[0]
)

function selectMode(id: Mode, hide: () => void) {
  hide()
  emit('select-mode', id)
}

function closeOnEscape(event: KeyboardEvent) {
  if (event.key === 'Escape' && props.panelTitle) {
    event.preventDefault()
    emit('close')
  }
}

// 手機鍵盤可能只縮小可視區域，清單仍以原本的視窗高度捲動。
const viewport = window.visualViewport
const bottomInset = ref(0)
const availableHeight = ref(window.innerHeight)

function updateViewport() {
  availableHeight.value = viewport?.height ?? window.innerHeight
  bottomInset.value = Math.max(
    0,
    window.innerHeight - availableHeight.value - (viewport?.offsetTop ?? 0)
  )
}

onMounted(() => {
  updateViewport()
  viewport?.addEventListener('resize', updateViewport)
  viewport?.addEventListener('scroll', updateViewport)
  window.addEventListener('keydown', closeOnEscape)
})

onUnmounted(() => {
  viewport?.removeEventListener('resize', updateViewport)
  viewport?.removeEventListener('scroll', updateViewport)
  window.removeEventListener('keydown', closeOnEscape)
})

onBeforeRouteLeave(() => {
  if (props.panelTitle) {
    emit('close')
    return false
  }
})
</script>

<template>
  <div
    class="sticky z-20 mt-auto pt-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))]"
    :style="{
      'bottom': bottomInset + 'px',
      'marginBottom': bottomInset + 'px',
      '--visible-height': availableHeight + 'px',
    }"
  >
    <div
      v-if="panelTitle"
      class="no-color-mix:opacity-15 fixed inset-0 bg-black/15"
      @click="emit('close')"
    />
    <div class="paper-surface relative p-1.5 shadow-lg!">
      <section
        v-if="panelTitle"
        class="paper-surface absolute inset-x-0 z-10 flex flex-col overflow-hidden shadow-lg!"
        :class="
          availableHeight < 360
            ? 'bottom-0 max-h-[calc(var(--visible-height)-4.5rem-env(safe-area-inset-bottom))]'
            : 'bottom-[calc(100%+0.5rem)] max-h-[min(36rem,calc(var(--visible-height)-8rem-env(safe-area-inset-bottom)))]'
        "
      >
        <header class="border-line flex shrink-0 items-center gap-1 border-b py-1 pr-1 pl-3">
          <h2 class="paper-title flex-wrap gap-y-0! py-1">
            {{ panelTitle }}
            <span class="text-sm">{{ countText }}</span>
            <span class="paper-rule hidden sm:block" />
          </h2>
          <slot name="actions" />
          <button class="paper-action w-11" :title="t('global.close')" @click="emit('close')">
            <cy-icon icon="lucide:x" />
          </button>
        </header>
        <slot name="search" />
        <div :key="panelTitle" class="min-h-0 overflow-y-auto overscroll-contain p-2">
          <slot name="panel" />
        </div>
      </section>
      <div class="flex items-center gap-1">
        <cy-popover
          v-if="currentMode"
          custom
          placement="top-start"
          class="shrink-0"
          popper-content-class="paper-theme paper-frame p-1 shadow-lg"
        >
          <template #default="{ shown }">
            <button
              type="button"
              class="paper-action bg-tabs min-w-11 gap-0.5! px-1! text-sm sm:gap-1.5! sm:px-2! sm:text-base"
              :title="currentMode.text"
              :class="{ active: shown }"
              @click="emit('close')"
            >
              <cy-icon :icon="currentMode.icon" class="text-primary-ink" />
              <span class="hidden sm:inline">{{ currentMode.text }}</span>
              <cy-icon icon="lucide:chevron-up" small :class="{ 'rotate-180': shown }" />
            </button>
          </template>
          <template #popper="{ hide }">
            <button
              v-for="mode in modes"
              :key="mode.id"
              type="button"
              class="paper-action w-full justify-start!"
              :class="{ active: currentMode.id === mode.id }"
              @click="selectMode(mode.id, hide)"
            >
              <cy-icon :icon="mode.icon" class="text-primary-ink" />
              {{ mode.text }}
              <cy-icon
                v-if="currentMode.id === mode.id"
                icon="lucide:check"
                class="text-primary-ink ml-auto"
              />
            </button>
          </template>
        </cy-popover>
        <slot />
      </div>
    </div>
  </div>
</template>
