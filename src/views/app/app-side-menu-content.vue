<script lang="ts" setup>
import { computed, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute } from 'vue-router'

import { useMainStore } from '@/stores/app/main'

import { ROUTE_LINK_GROUPS } from '@/shared/consts/route'
import { LocalStorageService } from '@/shared/services/Storage'

import { AppRouteNames } from '@/router/enums'

import PaperCorner from '@/components/ui/paper-corner.vue'

import AppNightModeToggle from '@/components/app-layout/app-night-mode-toggle.vue'
import AppRouterLink from './app-router-link.vue'

import { type HomeRouteData } from './setup'

const groupKeys = {
  main: 'app.side-menu.groups.main',
  search: 'app.side-menu.groups.search',
  other: 'app.side-menu.groups.other',
} as const satisfies {
  [K in (typeof ROUTE_LINK_GROUPS)[number]['id']]: `app.side-menu.groups.${K}`
}

interface Props {
  collapsed?: boolean
}
interface Emits {
  (evt: 'navigate'): void
  (evt: 'open-settings'): void
  (evt: 'expand'): void
}

const props = withDefaults(defineProps<Props>(), { collapsed: false })
const emit = defineEmits<Emits>()

const { t } = useI18n()
const route = useRoute()
const mainStore = useMainStore()
const storageAvailable = LocalStorageService.isAvailable()

const homeRouteData: HomeRouteData = {
  icon: 'lucide:house',
  pathName: AppRouteNames.Home,
}

const aboutRouteData: HomeRouteData = {
  icon: 'lucide:star',
  pathName: AppRouteNames.About,
}

const activeGroup = computed(() =>
  ROUTE_LINK_GROUPS.find(group =>
    group.links.some(link => route.matched.some(record => record.name === link.pathName))
  )
)
const expandedGroupId = ref<string>()

watch(
  () => route.name,
  () => {
    expandedGroupId.value = activeGroup.value?.id
  },
  { immediate: true }
)

const toggleGroup = (id: string) => {
  if (props.collapsed) {
    expandedGroupId.value = id
    emit('expand')
    return
  }

  expandedGroupId.value = expandedGroupId.value === id ? undefined : id
}

const openSettings = () => {
  emit('open-settings')
  mainStore.toggleSetting(true)
}
</script>

<template>
  <div class="flex min-h-0 flex-col" :class="{ 'menu-collapsed': collapsed }">
    <PaperCorner class="menu-corner top-2.25 right-2.5 w-10 -scale-x-100" />
    <PaperCorner class="menu-corner right-2.5 bottom-2.25 w-10 rotate-180" />
    <nav
      class="min-h-0 grow overflow-y-auto overscroll-contain py-1 pr-3 pl-(--menu-inset,0.375rem)"
    >
      <AppRouterLink
        v-if="route.name !== AppRouteNames.Home"
        :data="homeRouteData"
        @navigate="emit('navigate')"
      />
      <div v-for="group in ROUTE_LINK_GROUPS" :key="group.id">
        <button
          type="button"
          class="app-router-link cursor-pointer text-left"
          :class="{
            'current-group': group.id === activeGroup?.id,
            'selected': group.id === activeGroup?.id && expandedGroupId !== group.id,
          }"
          :title="t(groupKeys[group.id])"
          @click="toggleGroup(group.id)"
        >
          <cy-icon :icon="group.icon" />
          <span class="min-w-0 grow">{{ t(groupKeys[group.id]) }}</span>
          <cy-icon
            :icon="expandedGroupId === group.id ? 'lucide:chevron-up' : 'lucide:chevron-down'"
            class="text-muted shrink-0"
            width="1rem"
          />
        </button>
        <div
          v-if="expandedGroupId === group.id"
          class="app-side-menu-group-links border-line my-1 ml-5.5 border-l pl-2"
        >
          <AppRouterLink
            v-for="link in group.links"
            :key="link.pathName"
            :data="link"
            @navigate="emit('navigate')"
          />
        </div>
      </div>
    </nav>
    <div class="border-line shrink-0 border-t py-2 pr-3 pl-(--menu-inset,0.375rem)">
      <AppRouterLink :data="aboutRouteData" @navigate="emit('navigate')" />
      <AppNightModeToggle v-if="storageAvailable" />
      <button
        v-if="storageAvailable"
        type="button"
        class="app-router-link cursor-pointer text-left"
        :title="t('app.settings.title')"
        @click="openSettings"
      >
        <cy-icon icon="lucide:settings" />
        <span class="pr-8">{{ t('app.settings.title') }}</span>
      </button>
    </div>
  </div>
</template>

<style>
@supports not (container-type: inline-size) {
  .menu-collapsed {
    .menu-corner,
    .app-side-menu-group-links,
    .app-router-link > :not(:first-child),
    .app-night-mode span {
      display: none;
    }

    .app-router-link,
    .app-night-mode {
      justify-content: center;
      padding-inline: 0;
      width: var(--menu-item-width);
    }

    .app-router-link.selected::after {
      top: 0.5rem;
      right: 0.4375rem;
    }
  }
}

.app-menu-paper {
  background: var(--app-paper);

  &::before,
  &::after {
    position: absolute;
    pointer-events: none;
    content: '';
  }

  &::before {
    mask-image: linear-gradient(to left, black 12px, transparent);
    inset: 6px 6px 6px auto;
    border: 1px solid var(--app-rule);
    border-left: none;
    border-radius: 0 10px 10px 0;
    width: 88px;
  }

  &::after {
    inset: 0 0 0 auto;
    background: linear-gradient(var(--app-gold), var(--app-rule) 50%, var(--app-gold));
    width: 2px;
  }
}
</style>
