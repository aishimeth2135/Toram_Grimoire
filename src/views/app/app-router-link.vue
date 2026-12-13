<template>
  <router-link v-slot="{ href, navigate }" :to="{ name: data.pathName }" custom>
    <a
      :href="href"
      :class="{ selected }"
      class="app-router-link"
      :title="t(PAGE_TITLE_KEYS[data.pathName])"
      @click="handleClick($event, navigate)"
    >
      <cy-icon :icon="data.icon" />
      <span class="min-w-0 whitespace-normal">{{ t(PAGE_TITLE_KEYS[data.pathName]) }}</span>
    </a>
  </router-link>
</template>

<script lang="ts" setup>
import { PAGE_TITLE_KEYS } from '@/router/pageTitles'
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import {
  type NavigationFailure,
  NavigationFailureType,
  isNavigationFailure,
  useRoute,
} from 'vue-router'

import { type HomeRouteData } from './setup'

interface Props {
  data: HomeRouteData
}

interface Emits {
  (evt: 'navigate'): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

const { t } = useI18n()
const route = useRoute()

const selected = computed(() => route.matched.some(record => record.name === props.data.pathName))

const handleClick = async (
  event: MouseEvent,
  navigate: (event: MouseEvent) => Promise<void | NavigationFailure>
) => {
  if (
    event.defaultPrevented ||
    event.button !== 0 ||
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey
  ) {
    return
  }

  const result = await navigate(event)
  if (!result || isNavigationFailure(result, NavigationFailureType.duplicated)) {
    emit('navigate')
  }
}
</script>

<style>
@reference "@/tailwind.css";

.app-router-link {
  display: flex;
  align-items: center;
  gap: --spacing(4);
  padding-inline: --spacing(4.5);
  padding-block: --spacing(2.5);
  width: 100%;
  color: var(--color-primary-90);

  & > :first-child {
    flex-shrink: 0;
  }

  &:hover {
    background-color: --alpha(var(--color-primary-5) / 50%);
  }

  &.selected {
    background-color: var(--color-primary-5);
    color: var(--color-primary-80);
  }
}
</style>
