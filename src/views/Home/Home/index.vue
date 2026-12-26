<script lang="ts" setup>
import { useI18n } from 'vue-i18n'

import { useMainStore } from '@/stores/app/main'

import { LocalStorageService } from '@/shared/services/Storage'

import { AppRouteNames } from '@/router/enums'
import AppNightModeToggle from '@/components/app-layout/app-night-mode-toggle.vue'

import CourtyardLayout from '../courtyard-layout.vue'
import HomeMainSection from './home-main-section.vue'
import { usePreviewDetect } from './usePreviewDetect'

defineOptions({
  name: 'AppHome',
})

const { t } = useI18n()
const mainStore = useMainStore()
const storageAvailable = LocalStorageService.isAvailable()

if (storageAvailable) {
  usePreviewDetect()
}
</script>

<template>
  <CourtyardLayout>
    <HomeMainSection />
    <footer class="paper-surface text-muted flex items-center justify-self-center px-1.5 text-sm">
      <router-link class="paper-action" :to="{ name: AppRouteNames.About }">
        <cy-icon icon="lucide:star" width="1.18em" class="text-(--home-icon)" />
        {{ t('app.home.about') }}
      </router-link>
      <template v-if="storageAvailable">
        <span class="bg-rule h-[1.1em] w-px" />
        <button type="button" class="paper-action" @click="mainStore.toggleSetting(true)">
          <cy-icon icon="lucide:settings" width="1.18em" class="text-(--home-icon)" />
          {{ t('app.settings.title') }}
        </button>
        <span class="bg-rule h-[1.1em] w-px" />
        <AppNightModeToggle compact />
      </template>
    </footer>
  </CourtyardLayout>
</template>

<style scoped>
@supports (color: color-mix(in srgb, red, blue)) {
  footer.paper-surface {
    border-color: color-mix(in srgb, var(--app-paper) 60%, var(--app-line));
  }
}

footer.paper-surface,
.paper-action {
  border-radius: 999px;
}

.paper-action {
  padding-inline: 0.875rem;
  color: var(--app-muted);
}
</style>
