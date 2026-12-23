<script lang="ts" setup>
import { nextTick, onMounted, onUnmounted, useTemplateRef, watch } from 'vue'
import { useI18n } from 'vue-i18n'

import AppSideMenuContent from './app-side-menu-content.vue'

interface Props {
  barVisible: boolean
}

defineProps<Props>()
const visible = defineModel<boolean>('visible', { required: true })

const { t } = useI18n()
const trigger = useTemplateRef('trigger')
const closeButton = useTemplateRef('closeButton')
const mobileViewport = window.matchMedia('not all and (min-width: 880px)')

const closeMenu = () => {
  visible.value = false
}

const dismissMenu = async () => {
  closeMenu()
  await nextTick()
  trigger.value?.focus({ preventScroll: true })
}

const handleViewportChange = (event: MediaQueryListEvent) => {
  if (!event.matches) {
    closeMenu()
  }
}

onMounted(() => mobileViewport.addEventListener('change', handleViewportChange))
onUnmounted(() => mobileViewport.removeEventListener('change', handleViewportChange))

watch(
  visible,
  open => {
    if (open) {
      closeButton.value?.focus()
    }
  },
  { flush: 'post' }
)
</script>

<template>
  <div
    class="app-mobile-menu-space paper-theme sticky z-40 shrink-0 overflow-hidden motion-safe:transition-[top]"
    :class="{ 'bar-visible': barVisible }"
  >
    <div
      class="app-mobile-menu-bar border-line absolute inset-0 flex items-center border-b"
      :inert="!barVisible"
    >
      <button
        ref="trigger"
        type="button"
        class="paper-action size-[44px] shrink-0"
        :title="t('app.side-menu.title')"
        @click="visible = true"
      >
        <cy-icon icon="lucide:panel-left" class="text-current" width="1.25rem" />
      </button>
    </div>
  </div>
  <Teleport to="#app-float-pages">
    <Transition name="app-mobile-drawer">
      <div
        v-if="visible"
        class="app-mobile-drawer fixed inset-0 z-55"
        @click.self="dismissMenu"
        @keydown.esc.stop="dismissMenu"
      >
        <aside
          class="app-mobile-drawer-panel paper-theme app-menu-paper relative flex h-full flex-col shadow-xl"
        >
          <div class="flex min-h-14 shrink-0 items-center gap-2 py-1 pr-12 pl-[6px]">
            <button
              ref="closeButton"
              type="button"
              class="paper-action size-[44px] shrink-0"
              :title="t('global.close')"
              @click="dismissMenu"
            >
              <cy-icon icon="lucide:x" class="text-current" width="1.25rem" />
            </button>
            <h2 class="paper-title">{{ t('app.side-menu.title') }}<span class="paper-rule" /></h2>
          </div>
          <AppSideMenuContent class="grow" @navigate="closeMenu" @open-settings="closeMenu" />
        </aside>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
@reference "@/tailwind.css";

.app-mobile-menu-space {
  --mobile-menu-height: calc(env(safe-area-inset-top) + --spacing(12) + 1px);
  top: calc(-1 * var(--mobile-menu-height));
  height: var(--mobile-menu-height);

  &.bar-visible {
    top: 0;
  }
}

.app-mobile-menu-bar {
  background-color: var(--app-paper);
  padding: calc(env(safe-area-inset-top) + --spacing(1)) --spacing(3) --spacing(1)
    calc(env(safe-area-inset-left) + --spacing(3));
}

.app-mobile-drawer {
  background-color: rgb(0 0 0 / 40%);
}

.app-mobile-drawer-panel {
  padding: env(safe-area-inset-top) 0 env(safe-area-inset-bottom) env(safe-area-inset-left);
  width: min(19rem, calc(100% - 2rem));
}

.app-mobile-drawer-enter-active,
.app-mobile-drawer-leave-active {
  transition: opacity 200ms ease;

  .app-mobile-drawer-panel {
    transition: transform 200ms ease;
  }
}

.app-mobile-drawer-leave-active {
  pointer-events: none;
}

.app-mobile-drawer-enter-from,
.app-mobile-drawer-leave-to {
  opacity: 0;

  .app-mobile-drawer-panel {
    transform: translateX(-100%);
  }
}

@media (width >= 880px) {
  .app-mobile-menu-space,
  .app-mobile-drawer {
    display: none;
  }
}

@media (prefers-reduced-motion: reduce) {
  .app-mobile-drawer-enter-active,
  .app-mobile-drawer-leave-active {
    transition: none;

    .app-mobile-drawer-panel {
      transition: none;
    }
  }
}
</style>
