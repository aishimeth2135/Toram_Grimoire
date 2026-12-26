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
  position: relative;
  align-items: center;
  gap: --spacing(2);
  border-radius: 0.75rem;
  padding: --spacing(1.5) 0.75rem;
  width: 100%;
  min-height: 2.75rem;
  color: var(--app-ink);

  & > :first-child {
    flex: none;
    width: 1.25rem;
    height: 1.25rem;
    color: var(--app-muted);
  }

  &:hover {
    background: var(--app-primary-5);
  }

  &.current-group,
  &.selected {
    color: var(--app-primary-ink);

    &::after {
      display: none;
      position: absolute;
      top: calc(50% - 3px);
      right: 0.75rem;
      transform: rotate(45deg);
      border-radius: 1px;
      background: var(--app-primary-70);
      width: 6px;
      height: 6px;
      content: '';
    }

    > :first-child {
      color: inherit;
    }
  }

  &.selected {
    background: var(--app-primary-10);
    padding-right: 1.75rem;

    &::after {
      display: block;
    }
  }
}
</style>
