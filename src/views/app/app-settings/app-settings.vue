<template>
  <cy-modal
    v-model:visible="mainStore.settingVisible"
    :title="t('app.settings.title')"
    title-icon="lucide:settings"
    class="main--window"
    width="wide"
    footer
  >
    <template #title-end>
      <div class="text-gray-60 ml-auto px-2.5">
        {{ 'v' + mainStore.version }}
      </div>
    </template>
    <div v-if="mainStore.serviceWorker.hasUpdate" class="flex items-center justify-center p-4">
      <div class="text-fuchsia-60 flex items-center">
        <cy-icon icon="lucide:sparkles" class="text-fuchsia-40 mr-2" />
        {{ t('app.settings.update.new-version-detected') }}
      </div>
      <div class="pl-4">
        <cy-button-action icon="lucide:coffee" @click="swUpdate">
          {{ t('app.settings.update.force-update') }}
        </cy-button-action>
      </div>
    </div>
    <div class="mt-4 space-y-4">
      <AppSettingsRow :title="t('app.settings.switch-font.title')">
        <template #caption>
          {{ t('app.settings.switch-font.caption') }}
        </template>
        <template #actions>
          <cy-button-radio-group v-model:value="appFont" :options="appFontOptions" />
        </template>
      </AppSettingsRow>
      <AppSettingsRow :title="t('app.settings.night-mode.title')">
        <template #caption>
          {{ t('app.settings.night-mode.caption') }}
        </template>
        <template #actions>
          <cy-button-toggle v-model:selected="appNightMode">
            {{ t('app.settings.night-mode.title') }}
          </cy-button-toggle>
        </template>
      </AppSettingsRow>
      <AppSettingsRow :title="t('app.settings.set-rem.title')">
        <template #caption>
          {{ t('app.settings.set-rem.caption') }}
        </template>
        <template #caption-sub>
          <AppSettingsWarningText :text="t('app.settings.set-rem.tips-1')" />
        </template>
        <template #actions>
          <cy-button-radio-group v-model:value="appRem" :options="appRemOptions" />
        </template>
      </AppSettingsRow>
      <AppSettingsRow :title="t('app.settings.primary-language.title')">
        <template #caption>
          {{ t('app.settings.primary-language.caption') }}
        </template>
        <template #caption-sub>
          <AppSettingsWarningText :text="t('app.settings.primary-language.tips-1')" />
          <AppSettingsWarningText :text="t('app.settings.primary-language.tips-2')" />
        </template>
        <template #actions>
          <cy-button-radio-group
            v-model:value="primaryLanguage"
            :options="primaryLanguageOptions.map(getLanguageOption)"
          />
        </template>
        <template #extra-rows>
          <AppSettingsRow>
            <template #caption>
              {{ t('app.settings.secondary-language.caption') }}
            </template>
            <template #caption-sub>
              <AppSettingsWarningText :text="t('app.settings.secondary-language.tips-1')" />
              <AppSettingsWarningText :text="t('app.settings.secondary-language.tips-2')" />
            </template>
            <template #actions>
              <cy-button-radio-group
                v-model:value="fallbackLanguage"
                :options="fallbackLanguageOptions.map(getLanguageOption)"
              />
            </template>
          </AppSettingsRow>
        </template>
      </AppSettingsRow>
      <AppSettingsRow :title="t('app.settings.storage-backup.title')">
        <template #caption>
          {{ t('app.settings.storage-backup.caption') }}
        </template>
        <template #caption-sub>
          <AppSettingsWarningText :text="t('app.settings.storage-backup.tips-1')" />
          <AppSettingsWarningText :text="t('app.settings.storage-backup.tips-2')" />
        </template>
        <template #actions>
          <cy-default-tips v-if="currentRoute.name !== AppRouteNames.Home" icon="lucide:ghost">
            {{ t('app.settings.storage-backup.restriction-homepage') }}
          </cy-default-tips>
          <template v-else>
            <cy-button-action icon="lucide:save" @click="saveLocalStorage">
              {{ t('app.settings.storage-backup.save') }}
            </cy-button-action>
            <cy-button-action icon="lucide:archive-arrow-up" @click="loadLocalStorage">
              {{ t('app.settings.storage-backup.load') }}
            </cy-button-action>
          </template>
        </template>
      </AppSettingsRow>
    </div>
  </cy-modal>
</template>

<script lang="ts" setup>
import { type AppLocale } from '@/shared/services/Locale'
import { storeToRefs } from 'pinia'
import { computed, nextTick, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'

import { useMainStore } from '@/stores/app/main'
import { useSettingStore } from '@/stores/app/setting'

import { useLoading, useNotify } from '@/shared/composables/Notify'
import { AppStorageService } from '@/shared/services/AppStorageService'
import { LocalStorageService } from '@/shared/services/Storage'
import CY from '@/shared/utils/Cyteria'

import { AppRouteNames } from '@/router/enums'

import AppSettingsRow from './app-settings-row.vue'
import AppSettingsWarningText from './app-settings-warning-text.vue'

const languageKeys = {
  'auto': 'app.settings.primary-language.lang-title.auto',
  'en': 'app.settings.primary-language.lang-title.en',
  'zh-TW': 'app.settings.primary-language.lang-title.zh-TW',
  'ja': 'app.settings.primary-language.lang-title.ja',
  'zh-CN': 'app.settings.primary-language.lang-title.zh-CN',
} as const satisfies { [K in AppLocale | 'auto']: `app.settings.primary-language.lang-title.${K}` }

defineOptions({
  name: 'AppSettings',
})

const { t } = useI18n()
const { currentRoute } = useRouter()
const mainStore = useMainStore()

const appRemOptions = [120, 140, 160, 180, 200].map(value => ({
  text: value.toString(),
  value,
}))

const getBaseLanguageOptions = () => {
  return AppStorageService.LOCALE_LIST.map((item, idx) => ({
    value: idx,
    key: item,
  }))
}
const primaryLanguageOptions = [
  { value: AppStorageService.LOCALE_AUTO, key: 'auto' as const },
  ...getBaseLanguageOptions(),
]
const fallbackLanguageOptions = getBaseLanguageOptions()

const getLanguageOption = ({ key, value }: { key: AppLocale | 'auto'; value: number }) => ({
  text: t(languageKeys[key]),
  value,
})

const _primaryLanguage = ref(AppStorageService.getPrimaryLocale())
const primaryLanguage = computed<number>({
  get() {
    return _primaryLanguage.value
  },
  set(value) {
    _primaryLanguage.value = value
    AppStorageService.setPrimaryLocale(value)
  },
})

const _fallbackLanguage = ref(AppStorageService.getFallbackLocale())
const fallbackLanguage = computed<number>({
  get() {
    return _fallbackLanguage.value
  },
  set(value) {
    _fallbackLanguage.value = value
    AppStorageService.setFallbackLocale(value)
  },
})

const notify = useNotify()
const loading = useLoading()

const swUpdate = async () => {
  loading.show()
  await nextTick()
  mainStore.serviceWorker.update?.(true)
}

const getStorageBackupFileName = (): string => {
  const date = new Date()
  const year = date.getFullYear().toString()
  const month = (date.getMonth() + 1).toString().padStart(2, '0')
  const day = date.getDate().toString().padStart(2, '0')

  return `cy-grimoire_${year}${month}${day}.txt`
}

const saveLocalStorage = () => {
  const result = LocalStorageService.getDecompressedEntries(key => !key.startsWith('iconify'))
  if (!result.success) {
    notify(t('app.settings.storage-backup.save-failed-tips'))
    return
  }

  CY.file.save({
    data: JSON.stringify(result.value),
    fileType: 'text/plain',
    encoding: 'utf-8',
    fileName: getStorageBackupFileName(),
  })

  notify(t('app.settings.storage-backup.save-success-tips'))
}

const loadLocalStorage = () => {
  CY.file.load({
    encoding: 'utf-8',
    succeed: data => {
      try {
        const jsonData: unknown = JSON.parse(data)
        if (
          typeof jsonData !== 'object' ||
          jsonData === null ||
          Array.isArray(jsonData) ||
          !Object.values(jsonData).every(value => typeof value === 'string')
        ) {
          notify(t('app.settings.storage-backup.load-failed-tips'))
          return
        }

        const result = LocalStorageService.replaceEntries(
          jsonData as Record<string, string>,
          key => !key.startsWith('iconify')
        )
        notify(
          result.success
            ? t('app.settings.storage-backup.load-success-tips')
            : t('app.settings.storage-backup.load-failed-tips')
        )
      } catch (_error) {
        notify(t('app.settings.storage-backup.load-failed-tips'))
      }
    },
    error: () => {
      notify(t('app.settings.storage-backup.load-failed-tips'))
    },
    checkFileType: type => {
      if (type !== 'txt') {
        notify(t('app.settings.storage-backup.wrong-file-type-tips'))
        return false
      }
      return true
    },
  })
}

const settingStore = useSettingStore()
const { appFont, appRem, appNightMode } = storeToRefs(settingStore)

const appFontOptions = [
  {
    text: t('app.settings.switch-font.default-font'),
    value: 1,
  },
  {
    text: t('app.settings.switch-font.base-font'),
    value: 0,
  },
  {
    text: t('app.settings.switch-font.base-font') + '-2',
    value: 2,
  },
]
</script>
