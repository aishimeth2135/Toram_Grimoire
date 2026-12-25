<script lang="ts" setup>
import { storeToRefs } from 'pinia'
import { computed, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'

import { useInitializeStore } from '@/stores/app/initialize'
import { InitItemStatus, InitializeStatus } from '@/stores/app/initialize/enums'
import { useLocaleStore } from '@/stores/app/locale'
import { useMainStore } from '@/stores/app/main'

import { AppRouteNames } from '@/router/enums'

import PaperCorner from '@/components/ui/paper-corner.vue'

import AppInitializeBackground from './app-initialize-background.vue'
import AppInitializeLogo from './app-initialize-logo.vue'

const { t } = useI18n()
const router = useRouter()
const initializeStore = useInitializeStore()
const { initItems, status, isDeferred, retrying, canCancel } = storeToRefs(initializeStore)
const { i18nMessageLoaded } = storeToRefs(useLocaleStore())
const { destinationTitle, routerGuiding } = storeToRefs(useMainStore())

const expanded = ref(false)
const showPanel = ref(true)
const slow = ref(false)
const failed = computed(() => status.value === InitializeStatus.Error)
const visible = computed(
  () => !i18nMessageLoaded.value || status.value !== InitializeStatus.Finished
)
const compact = computed(() => isDeferred.value || failed.value)
const title = computed(() => {
  if (retrying.value && !failed.value) {
    return t('app.loading-message.retrying')
  }

  if (!destinationTitle.value && !failed.value) {
    return t('app.loading-message.init')
  }

  const page = t(destinationTitle.value || 'app.page-title.base')
  if (failed.value) {
    return t('app.loading-message.failed-page', { page })
  }

  return t('app.loading-message.preparing', { page })
})

const completed = computed(
  () => initItems.value.filter(item => item.status === InitItemStatus.Success).length
)
const total = computed(() => initItems.value.length)
const pending = computed<typeof initItems.value>(() =>
  initItems.value.filter(item => item.status !== InitItemStatus.Success)
)
const rows = computed<typeof initItems.value>(() => {
  if (failed.value) {
    return pending.value
  }
  if (expanded.value) {
    return initItems.value
  }

  return pending.value.slice(0, isDeferred.value ? 1 : 4)
})

watch([status, routerGuiding], ([state, routing]) => {
  if (state === InitializeStatus.BeforeFinished && !routing) {
    initializeStore.emitInitFinished()
  }
})

watch(initItems, (items, _previous, onCleanup) => {
  expanded.value = false
  slow.value = false
  if (!items.length) {
    return
  }

  showPanel.value = !isDeferred.value || retrying.value
  if (isDeferred.value) {
    const delay = window.setTimeout(() => (showPanel.value = true), 250)
    onCleanup(() => window.clearTimeout(delay))
  } else {
    const hint = window.setTimeout(() => (slow.value = true), 3000)
    onCleanup(() => window.clearTimeout(hint))
  }
})

const leaveSkillPage = () => {
  initializeStore.cancelInit()
  void router.push({ name: AppRouteNames.Home })
}
</script>

<template>
  <Transition
    leave-active-class="pointer-events-none! motion-safe:transition-opacity motion-safe:duration-150"
    leave-to-class="opacity-0"
  >
    <div
      v-if="visible"
      class="paper-theme pointer-events-auto fixed inset-0 z-140 flex h-dvh items-center justify-center overscroll-contain pt-[max(1rem,env(safe-area-inset-top))] pr-[max(1rem,env(safe-area-inset-right))] pb-[max(1rem,env(safe-area-inset-bottom))] pl-[max(1rem,env(safe-area-inset-left))]"
    >
      <template v-if="showPanel || failed">
        <div v-if="isDeferred" class="bg-scrim absolute inset-0" />
        <AppInitializeBackground v-else />
        <div
          class="paper-surface relative flex max-h-full w-full flex-col overflow-hidden"
          :class="compact ? 'max-w-sm p-4' : 'max-w-md px-5 pt-6 pb-4 sm:px-7'"
        >
          <div v-if="!compact" class="[@media(max-height:27rem)]:hidden">
            <PaperCorner class="top-2 left-2 w-12" />
            <PaperCorner class="top-2 right-2 w-12 -scale-x-100" />
          </div>
          <div class="flex shrink-0 items-center gap-3" :class="{ 'flex-col': !compact }">
            <div
              v-if="failed"
              class="bg-primary-tint text-loss flex size-11 shrink-0 items-center justify-center rounded-full"
            >
              <cy-icon icon="lucide:circle-alert" width="1.5rem" />
            </div>
            <AppInitializeLogo
              v-else
              :class="compact ? 'size-11' : 'size-16 [@media(max-height:27rem)]:hidden'"
            />
            <div class="w-full min-w-0" :class="{ 'text-center': !compact }">
              <h2 v-if="i18nMessageLoaded" class="text-lg" :class="{ 'text-loss': failed }">
                {{ title }}
              </h2>
              <div v-if="failed && i18nMessageLoaded" class="text-muted text-sm">
                {{ t('app.loading-message.load-failed') }}
              </div>
              <div v-else-if="total" class="mt-2 flex items-center gap-3">
                <div class="bg-tabs h-1.5 grow overflow-hidden rounded-full">
                  <div
                    class="bg-primary-solid h-full rounded-full motion-safe:transition-[width]"
                    :style="{ width: (completed / total) * 100 + '%' }"
                  />
                </div>
                <span class="text-muted text-sm tabular-nums"> {{ completed }} / {{ total }} </span>
              </div>
              <cy-icon
                v-else
                icon="lucide:loader-circle"
                class="text-primary-ink mx-auto block motion-safe:animate-spin"
              />
            </div>
          </div>
          <template v-if="i18nMessageLoaded">
            <div
              v-if="rows.length"
              :key="failed ? 'errors' : 'progress'"
              class="mt-3 min-h-0 overflow-y-auto overscroll-contain"
              :class="{ 'ml-14': isDeferred && !failed }"
            >
              <div
                v-for="item in rows"
                :key="item.id"
                class="flex items-center gap-2 py-1.5 text-sm"
              >
                <cy-icon
                  v-if="item.status === InitItemStatus.Error"
                  icon="lucide:circle-x"
                  class="text-loss shrink-0"
                />
                <cy-icon
                  v-else-if="item.status === InitItemStatus.Success"
                  icon="lucide:circle-check"
                  class="text-positive shrink-0"
                />
                <cy-icon
                  v-else
                  icon="lucide:loader-circle"
                  class="text-primary-ink shrink-0 motion-safe:animate-spin"
                />
                <span :class="{ 'text-muted': item.status === InitItemStatus.Success }">
                  {{ t(item.messageKey) }}
                </span>
              </div>
            </div>
            <div
              v-if="failed"
              class="border-line mt-3 flex shrink-0 flex-wrap justify-end gap-2 border-t pt-3"
            >
              <button
                v-if="canCancel"
                type="button"
                class="paper-action grow"
                :disabled="retrying"
                @click="leaveSkillPage"
              >
                <cy-icon icon="lucide:arrow-left" />
                {{ t('app.skill-dataset.home') }}
              </button>
              <button
                type="button"
                class="paper-action paper-action-primary grow"
                :disabled="retrying"
                @click="initializeStore.retryInit()"
              >
                <cy-icon icon="lucide:refresh-cw" />
                {{ t('app.loading-message.retry') }}
              </button>
            </div>
            <template v-else-if="!isDeferred">
              <button
                v-if="expanded || (rows.length && total > rows.length)"
                type="button"
                class="paper-action mt-2 shrink-0 text-sm"
                @click="expanded = !expanded"
              >
                {{ expanded ? t('global.collapse') : t('app.loading-message.show-all') }}
                <cy-icon :icon="expanded ? 'lucide:chevron-up' : 'lucide:chevron-down'" />
              </button>
              <p
                v-if="slow"
                class="text-muted mt-2 text-center text-sm [@media(max-height:22rem)]:hidden"
              >
                {{ t('app.loading-message.wait') }}
              </p>
            </template>
          </template>
        </div>
      </template>
    </div>
  </Transition>
</template>
