<script lang="ts" setup>
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'

import { useDevice } from '@/shared/composables/Device'
import { usePageLayout } from '@/shared/composables/Layout'

import AppSideMenuContent from './app-side-menu-content.vue'

const { t } = useI18n()
const { device } = useDevice()
const { layout } = usePageLayout()
const minimize = computed(() => layout.twoColumns || layout.wide)
const pinned = ref(false)

const canHover = window.matchMedia('(hover: hover)')
</script>

<template>
  <aside
    class="app-left-menu--wrapper paper-theme app-menu-paper"
    :class="{ 'wrapper-minimize': minimize, 'wrapper-pinned': pinned }"
  >
    <div class="content-container flex h-full flex-col">
      <div class="flex min-h-14 shrink-0 items-center gap-2 py-1 pr-12 pl-(--menu-inset)">
        <button
          type="button"
          class="app-left-menu-toggle paper-action h-11 w-(--menu-item-width) shrink-0"
          :class="{ active: pinned }"
          :title="pinned ? t('app.side-menu.unpin') : t('app.side-menu.pin')"
          @click="pinned = !pinned"
        >
          <cy-icon
            :icon="pinned ? 'lucide:panel-left-close' : 'lucide:panel-left-open'"
            class="text-current"
            width="1.25rem"
          />
        </button>
        <h2 class="paper-title">{{ t('app.side-menu.title') }}<span class="paper-rule" /></h2>
      </div>
      <AppSideMenuContent
        class="grow"
        :collapsed="!pinned && (minimize || !device.hasAside) && !canHover.matches"
        @expand="pinned = true"
      />
    </div>
  </aside>
</template>

<style>
@reference "@/tailwind.css";

.app-left-menu--wrapper {
  display: none;
}

@media (width >= 880px) {
  .app-left-menu--wrapper {
    --aside-inset: 0px;
    --aside-width: var(--app-side-menu-minimize-width);
    --menu-inset: max(0.25rem, (var(--app-side-menu-minimize-width) - 2.75rem) / 2);
    --menu-item-width: calc(var(--app-side-menu-minimize-width) - 2 * var(--menu-inset));
    display: block;
    position: fixed;
    z-index: 50;
    transition: width 200ms;
    container: side-menu / inline-size;
    inset: 0 auto 0 0;
    padding-left: var(--aside-inset);
    width: calc(var(--aside-inset) + var(--aside-width));
    overflow: hidden;

    > .content-container {
      width: var(--app-side-menu-width);
    }

    &.wrapper-pinned {
      --aside-width: var(--app-side-menu-width);
    }
  }
}

@media (width >= 880px) and (hover: hover) {
  .app-left-menu--wrapper:hover {
    --aside-width: var(--app-side-menu-width);
    box-shadow: var(--app-paper-shadow);
  }
}

@media (width >= 1376px) {
  .app-left-menu--wrapper:not(.wrapper-minimize) {
    --aside-inset: calc((100% - var(--app-screen-max-width)) / 2);
    --aside-width: var(--app-side-menu-width);
    padding-top: --spacing(3);

    html:not(.theme--night-mode) & {
      background-image: linear-gradient(
        to right,
        color-mix(in srgb, var(--app-blue-10) 60%, transparent),
        transparent calc(100% - var(--aside-width))
      );
    }

    .app-left-menu-toggle {
      display: none;
    }

    .paper-title {
      margin-left: --spacing(3);
    }
  }
}

@container side-menu (width <= 56px) {
  .content-container {
    .paper-title,
    .menu-corner,
    .app-side-menu-group-links,
    .app-router-link > :not(:first-child) {
      display: none;
    }

    .app-router-link.current-group {
      background: var(--app-primary-10);

      &::after {
        display: block;
        top: 0.5rem;
        right: 0.4375rem;
      }
    }

    .app-router-link {
      justify-content: center;
      padding-inline: 0;
      width: var(--menu-item-width);
    }
  }
}

@media (prefers-reduced-motion: reduce) {
  .app-left-menu--wrapper {
    transition: none;
  }
}
</style>
