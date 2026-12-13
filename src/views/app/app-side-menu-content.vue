<script lang="ts" setup>
import { computed, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute } from 'vue-router'

import { useMainStore } from '@/stores/app/main'

import { ROUTE_LINK_GROUPS, ROUTE_LINK_GROUP_ICON_CLASSES } from '@/shared/consts/route'
import { LocalStorageService } from '@/shared/services/Storage'

import { AppRouteNames } from '@/router/enums'

import AppRouterLink from './app-router-link.vue'

import { type HomeRouteData } from './setup'

const groupKeys = {
  main: 'app.side-menu.groups.main',
  search: 'app.side-menu.groups.search',
  other: 'app.side-menu.groups.other',
} as const satisfies {
  [K in (typeof ROUTE_LINK_GROUPS)[number]['id']]: `app.side-menu.groups.${K}`
}

interface Emits {
  (evt: 'navigate'): void
  (evt: 'open-settings'): void
}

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
  expandedGroupId.value = expandedGroupId.value === id ? undefined : id
}

const openSettings = () => {
  emit('open-settings')
  mainStore.toggleSetting(true)
}
</script>

<template>
  <div class="flex min-h-0 flex-col">
    <nav class="min-h-0 grow overflow-y-auto overscroll-contain">
      <AppRouterLink
        v-if="route.name !== AppRouteNames.Home"
        :data="homeRouteData"
        @navigate="emit('navigate')"
      />
      <div v-for="group in ROUTE_LINK_GROUPS" :key="group.id">
        <button
          type="button"
          class="app-router-link cursor-pointer text-left"
          :class="{ selected: group.id === activeGroup?.id }"
          :title="t(groupKeys[group.id])"
          @click="toggleGroup(group.id)"
        >
          <cy-icon :icon="group.icon" :class="ROUTE_LINK_GROUP_ICON_CLASSES[group.color]" />
          <span class="grow whitespace-nowrap">{{ t(groupKeys[group.id]) }}</span>
          <cy-icon
            :icon="expandedGroupId === group.id ? 'lucide:chevron-up' : 'lucide:chevron-down'"
            class="text-primary-60"
            width="1rem"
          />
        </button>
        <div v-if="expandedGroupId === group.id" class="app-side-menu-group-links pl-5">
          <AppRouterLink
            v-for="link in group.links"
            :key="link.pathName"
            :data="link"
            @navigate="emit('navigate')"
          />
        </div>
      </div>
    </nav>
    <div class="border-primary-10 shrink-0 border-t py-2">
      <AppRouterLink :data="aboutRouteData" @navigate="emit('navigate')" />
      <button
        v-if="storageAvailable"
        type="button"
        class="app-router-link cursor-pointer text-left"
        :title="t('app.settings.title')"
        @click="openSettings"
      >
        <cy-icon icon="lucide:settings" />
        <span class="whitespace-nowrap">{{ t('app.settings.title') }}</span>
      </button>
    </div>
  </div>
</template>
