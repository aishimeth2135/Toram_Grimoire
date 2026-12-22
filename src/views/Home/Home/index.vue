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
    <footer
      class="sim-paper flex items-center justify-self-center px-1.5 text-sm text-(--sim-muted)"
    >
      <router-link class="sim-action" :to="{ name: AppRouteNames.About }">
        <cy-icon icon="lucide:star" width="1.18em" class="text-(--home-icon)" />
        {{ t('app.home.about') }}
      </router-link>
      <template v-if="storageAvailable">
        <span class="h-[1.1em] w-px bg-(--sim-rule)" />
        <button type="button" class="sim-action" @click="mainStore.toggleSetting(true)">
          <cy-icon icon="lucide:settings" width="1.18em" class="text-(--home-icon)" />
          {{ t('app.settings.title') }}
        </button>
        <span class="h-[1.1em] w-px bg-(--sim-rule)" />
        <AppNightModeToggle compact />
      </template>
    </footer>
  </CourtyardLayout>
</template>

<style scoped>
footer.sim-paper {
  border-color: color-mix(in srgb, var(--sim-paper) 60%, var(--sim-line));
}

footer.sim-paper,
.sim-action {
  border-radius: 999px;
}

.sim-action {
  padding-inline: 14px;
  color: var(--sim-muted);
}
</style>
