<script lang="ts" setup>
import { useI18n } from 'vue-i18n'

import AppLayoutTopSticky from '@/components/app-layout/app-layout-top-sticky.vue'
import { AppRouteNames } from '@/router/enums'
import { PAGE_TITLE_KEYS } from '@/router/pageTitles'

const { t } = useI18n()

const links = [AppRouteNames.BookView, AppRouteNames.BookPreview] as const
</script>

<template>
  <AppLayoutTopSticky>
    <nav class="border-primary-10 flex flex-wrap gap-2 border-b bg-white px-3 py-2">
      <router-link
        v-for="link in links"
        :key="link"
        :to="{ name: link }"
        class="hover:bg-primary-5 text-primary-90 rounded-sm px-3 py-2"
        exact-active-class="bg-primary-10 font-semibold"
      >
        {{ t(PAGE_TITLE_KEYS[link]) }}
      </router-link>
    </nav>
  </AppLayoutTopSticky>
  <router-view />
</template>
