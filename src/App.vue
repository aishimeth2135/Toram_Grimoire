<template>
  <div class="flex h-full flex-col" :inert="mobileMenuVisible">
    <div
      id="app-root"
      ref="appElement"
      class="min-h-0 grow scrollbar-gutter-stable"
      :class="{
        'overflow-y-auto': !mobileMenuVisible,
        'overflow-y-hidden': mobileMenuVisible,
        'overscroll-none': mainStore.routerGuiding || mobileMenuVisible,
        'page-wide': layout.wide && !device.isMobile,
        'page-has-aside': device.hasAside,
        'flex flex-col': layout.fillHeight,
      }"
    >
      <template v-if="languageStore.i18nMessageLoaded">
        <AppSideMenu v-if="showSideMenu" />
        <div id="app-top" />
        <AppSideFloatMenu
          v-if="showSideMenu"
          v-model:visible="mobileMenuVisible"
          :bar-visible="topControlsVisible"
        />
        <div
          id="app-top-sticky"
          ref="appSticky"
          class="app-layout-container-root shrink-0 motion-safe:transition-[top] min-[880px]:sticky min-[880px]:top-(--app-sticky-top) min-[880px]:z-10"
          :style="{ '--app-sticky-top': topControlsVisible ? '0px' : `-${appStickyHeight}px` }"
        />
        <router-view />
        <AppSetting />
        <AppInitialize />
        <AppConfirm />
        <AppNotify />
        <AppLoading />
      </template>
      <div
        v-else
        class="fixed top-0 left-0 z-100 flex size-full items-center justify-center bg-white"
      >
        <div class="flex flex-wrap justify-center">
          <AppInitializeLogo :status="InitializeStatus.ViewLoading" />
          <div class="text-primary-muted mt-4 w-full text-center text-xl">Initializing...</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { computed, onMounted, ref, useTemplateRef, watch } from 'vue'
import { useRouter } from 'vue-router'

import { InitializeStatus } from '@/stores/app/initialize/enums'
import { useLocaleStore } from '@/stores/app/locale'
import { useMainStore } from '@/stores/app/main'

import { debounce } from '@/shared/utils/function'

import { AppRouteNames } from '@/router/enums'
import AppConfirm from '@/views/app/app-confirm.vue'
import AppInitializeLogo from '@/views/app/app-initialize-logo.vue'
import AppInitialize from '@/views/app/app-initialize.vue'
import AppLoading from '@/views/app/app-loading.vue'
import AppNotify from '@/views/app/app-notify.vue'
import AppSetting from '@/views/app/app-settings/app-settings.vue'
import AppSideFloatMenu from '@/views/app/app-side-float-menu.vue'
import AppSideMenu from '@/views/app/app-side-menu.vue'

import { useDevice } from './shared/composables/Device'
import { useResizeObserver } from './shared/composables/ElementObserver'
import { usePageLayout } from './shared/composables/Layout'

defineOptions({
  name: 'App',
})

const { layout } = usePageLayout()

const { device } = useDevice()

const { currentRoute } = useRouter()
const showSideMenu = computed(() => {
  const { name } = currentRoute.value
  return !!name && name !== AppRouteNames.Home && name !== AppRouteNames.About
})
const mobileMenuVisible = ref(false)
const topControlsVisible = ref(true)
const appElement = useTemplateRef('appElement')

const startDetectScroll = (el: HTMLElement) => {
  let lastTop = 0
  let lastHeight = 0
  const handler = () => {
    const { scrollTop: top, scrollHeight: height } = el
    const lastTopFix = lastTop + (top < height / 2 ? lastHeight - height : height - lastHeight)

    topControlsVisible.value = top <= 0 || top < lastTopFix
    lastTop = top
    lastHeight = height
  }
  handler()
  el.addEventListener('scroll', debounce(handler, 100), { passive: true })
}

watch(
  () => currentRoute.value.fullPath,
  () => {
    mobileMenuVisible.value = false
  }
)

watch(appElement, value => {
  if (value) {
    startDetectScroll(value)
  }
})

const appSticky = useTemplateRef('appSticky')
const appStickyHeight = ref(0)
useResizeObserver(appSticky, () => {
  appStickyHeight.value = Math.ceil(appSticky.value?.getBoundingClientRect().height ?? 0)
})

onMounted(() => {
  const el = document.getElementById('app--error')
  if (el) {
    el.parentElement!.removeChild(el)
  }
})

const languageStore = useLocaleStore()

const mainStore = useMainStore()

languageStore.updateLocaleGlobalMessages().then(() => mainStore.updateTitle())
</script>
