<script lang="ts" setup>
import { useI18n } from 'vue-i18n'

import { useSettingStore } from '@/stores/app/setting'

interface Props {
  compact?: boolean
}

withDefaults(defineProps<Props>(), { compact: false })

const { t } = useI18n()
const settingStore = useSettingStore()
</script>

<template>
  <cy-button-toggle
    v-model:selected="settingStore.appNightMode"
    class="app-night-mode"
    :class="{ compact }"
    :title="t('app.settings.night-mode.title')"
  >
    <cy-icon
      :icon="settingStore.appNightMode ? 'lucide:moon' : 'lucide:sun'"
      width="20px"
      class="text-current"
    />
    <span class="ml-2">{{ t('app.settings.night-mode.title') }}</span>
  </cy-button-toggle>
</template>

<style>
.app-night-mode {
  --button-color-main-light: var(--sim-muted);
  display: flex;
  flex-direction: row-reverse;
  justify-content: space-between;
  border-radius: 12px;
  padding-inline: 12px;
  width: 100%;
  min-height: 44px;
  color: var(--sim-ink);
  text-align: left;

  > div {
    align-items: center;
    margin: 0;
  }

  &:hover {
    background: var(--app-primary-5);
  }

  &.compact {
    border-radius: 50%;
    color: var(--home-icon);
  }

  &.button-selected {
    color: var(--app-primary-80);
  }
}

.app-night-mode.compact {
  width: 44px;

  span {
    display: none;
  }
}

@container side-menu (width <= 56px) {
  .app-night-mode {
    width: 44px;

    span {
      display: none;
    }
  }
}
</style>
