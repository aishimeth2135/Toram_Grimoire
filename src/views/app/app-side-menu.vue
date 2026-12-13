<script lang="ts" setup>
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'

import { usePageLayout } from '@/shared/composables/Layout'

import AppSideMenuContent from './app-side-menu-content.vue'

const { t } = useI18n()
const { layout } = usePageLayout()
const minimize = computed(() => layout.twoColumns || layout.wide)
const pinned = ref(false)
</script>

<template>
  <aside
    class="app-left-menu--wrapper"
    :class="{ 'wrapper-minimize': minimize, 'wrapper-pinned': pinned }"
  >
    <div class="content-container flex flex-col">
      <button
        type="button"
        class="app-left-menu-toggle text-primary-70 hover:bg-primary-5 flex h-14 shrink-0 cursor-pointer items-center justify-center"
        :title="pinned ? t('app.side-menu.unpin') : t('app.side-menu.pin')"
        @click="pinned = !pinned"
      >
        <cy-icon :icon="pinned ? 'lucide:panel-left-close' : 'lucide:panel-left-open'" />
      </button>
      <AppSideMenuContent class="grow" />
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
    display: block;
    position: fixed;
    z-index: 50;
    transition: width 300ms;
    inset: 0 auto 0 0;
    box-shadow: inset -1px 0 var(--color-primary-10);
    background-color: var(--app-body-bg-color);
    padding-left: var(--aside-inset);
    width: calc(var(--aside-inset) + var(--aside-width));
    overflow: hidden;

    > .content-container {
      width: var(--app-side-menu-width);
      height: 100%;
    }

    .app-left-menu-toggle {
      width: var(--app-side-menu-minimize-width);
    }

    &:not(.wrapper-pinned) .app-side-menu-group-links {
      display: none;
    }

    &:not(.wrapper-pinned) .app-router-link > :not(:first-child) {
      visibility: hidden;
    }

    &.wrapper-pinned {
      --aside-width: var(--app-side-menu-width);
    }
  }
}

@media (width >= 880px) and (hover: hover) {
  .app-left-menu--wrapper:hover {
    --aside-width: var(--app-side-menu-width);

    .app-side-menu-group-links {
      display: block;
    }

    .app-router-link > :not(:first-child) {
      visibility: visible;
    }
  }
}

@media (width >= 1376px) {
  .app-left-menu--wrapper:not(.wrapper-minimize) {
    --aside-inset: calc((100% - var(--app-screen-max-width)) / 2);
    --aside-width: var(--app-side-menu-width);
    padding-top: --spacing(6);

    .app-left-menu-toggle {
      display: none;
    }

    .app-side-menu-group-links {
      display: block;
    }

    .app-router-link > :not(:first-child) {
      visibility: visible;
    }
  }
}
</style>
