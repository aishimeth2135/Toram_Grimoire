<template>
  <AppLayoutMain class="py-6">
    <div v-if="!hasQuery">
      <div class="border-primary-line border-2 bg-white px-4 py-3 shadow-xs">
        <textarea
          v-model="urlText"
          class="w-full resize-none border-0 bg-transparent outline-hidden"
          :placeholder="t('book-template.csv.url-placeholder')"
        />
      </div>
      <div class="bg-primary-tint relative mt-6 rounded-r-md px-4 py-3" style="min-height: 5rem">
        <cy-button-icon
          icon="lucide:copy"
          class="absolute top-2 right-2"
          @click="copyToClipboard(convertedUrl)"
        />
        {{ convertedUrl }}
      </div>
    </div>
    <cy-loading-content v-else :loading="loading">
      <div v-if="failed">{{ t('book-template.csv.load-failed') }}</div>
      <BookPages v-else-if="pages.length > 0" :pages="pages" />
      <div v-else-if="!loading">No Data</div>
    </cy-loading-content>
  </AppLayoutMain>
</template>

<script lang="ts" setup>
import Papa from 'papaparse'
import { computed, ref, shallowRef, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute, useRouter } from 'vue-router'

import { copyToClipboard } from '@/shared/utils/Cyteria'

import AppLayoutMain from '@/components/app-layout/app-layout-main.vue'
import { AppRouteNames } from '@/router/enums'

import BookPages from './book-pages/index.vue'

import { BookPage } from './setup/Book'
import { parseBook } from './setup/parseBook'

const router = useRouter()
const currentRoute = useRoute()
const { t } = useI18n()

const urlText = ref('')

function getCsvUrl(value: string) {
  try {
    const url = new URL(value)
    return url.protocol === 'https:' && !url.username && !url.password ? url : null
  } catch {
    return null
  }
}

const convertedUrl = computed(() => {
  const url = getCsvUrl(urlText.value)
  if (!url) {
    return ''
  }

  const href = router.resolve({
    name: AppRouteNames.BookView,
    query: { csv: url.href },
  }).href
  return new URL(href, location.origin).href
})

const hasQuery = computed(() => typeof currentRoute.query.csv === 'string')

const loading = ref(false)
const failed = ref(false)
const pages = shallowRef<BookPage[]>([])

watch(
  [() => currentRoute.query.csv, () => currentRoute.query.latest],
  async ([source, latest], _previous, onCleanup) => {
    pages.value = []
    failed.value = false
    loading.value = false
    if (typeof source !== 'string') {
      return
    }

    const controller = new AbortController()
    onCleanup(() => controller.abort())
    loading.value = true
    try {
      // Previously generated links encoded the URL before passing it to the router.
      const url = getCsvUrl(/^https%3a/i.test(source) ? decodeURIComponent(source) : source)
      if (!url) {
        throw new Error('Invalid CSV URL')
      }
      const response = await fetch(url, {
        cache: latest === '1' ? 'reload' : 'default',
        signal: controller.signal,
      })
      if (!response.ok || response.headers.get('content-type')?.startsWith('text/html')) {
        throw new Error('Could not load CSV')
      }
      const { data, errors } = Papa.parse<string[]>(await response.text(), {
        delimiter: ',',
        skipEmptyLines: true,
      })
      if (errors.length > 0) {
        throw new Error('Invalid CSV')
      }
      if (!controller.signal.aborted) {
        pages.value = parseBook(data)
      }
    } catch {
      if (!controller.signal.aborted) {
        failed.value = true
      }
    } finally {
      if (!controller.signal.aborted) {
        loading.value = false
      }
    }
  },
  { immediate: true }
)
</script>
