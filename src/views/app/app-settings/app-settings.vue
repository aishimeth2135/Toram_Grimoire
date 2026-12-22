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
const { appFont, appRem } = storeToRefs(settingStore)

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

<template>
  <cy-modal
    v-model:visible="mainStore.settingVisible"
    class="app-settings paper-theme"
    width="wide"
  >
    <template #title>
      <div class="flex w-full items-center gap-2 pr-12">
        <cy-icon icon="lucide:settings" class="text-primary-80" />
        <h2 class="text-lg text-(--sim-ink)">{{ t('app.settings.title') }}</h2>
        <span class="ml-auto text-sm text-(--sim-muted) tabular-nums"
          >v{{ mainStore.version }}</span
        >
      </div>
    </template>
    <div class="flex flex-col gap-5">
      <div
        v-if="mainStore.serviceWorker.hasUpdate"
        class="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-(--sim-haze) p-3"
      >
        <span class="flex items-center gap-2">
          <cy-icon icon="lucide:sparkles" class="text-(--sim-gold)" />
          {{ t('app.settings.update.new-version-detected') }}
        </span>
        <button type="button" class="sim-action sim-primary" @click="swUpdate">
          <cy-icon icon="lucide:refresh-cw" class="text-current" />
          {{ t('app.settings.update.force-update') }}
        </button>
      </div>
      <AppSettingsRow :title="t('app.settings.switch-font.title')">
        <p class="settings-description">{{ t('app.settings.switch-font.caption') }}</p>
        <cy-button-radio-group v-model:value="appFont" :options="appFontOptions" />
      </AppSettingsRow>
      <AppSettingsRow :title="t('app.settings.set-rem.title')">
        <p class="settings-description">
          {{ t('app.settings.set-rem.caption') }}
          {{ t('app.settings.set-rem.tips-1') }}
        </p>
        <cy-button-radio-group
          v-model:value="appRem"
          :options="appRemOptions"
          class="tabular-nums"
        />
      </AppSettingsRow>
      <AppSettingsRow :title="t('app.settings.primary-language.title')">
        <AppSettingsWarningText :text="t('app.settings.primary-language.tips-1')" />
        <p class="settings-description">{{ t('app.settings.primary-language.caption') }}</p>
        <cy-button-radio-group
          v-model:value="primaryLanguage"
          :options="primaryLanguageOptions.map(getLanguageOption)"
        />
        <h4 class="mt-3 text-(--sim-title-text)">
          {{ t('app.settings.secondary-language.title') }}
        </h4>
        <p class="settings-description">
          {{ t('app.settings.secondary-language.caption') }}
          {{ t('app.settings.secondary-language.tips-2') }}
        </p>
        <cy-button-radio-group
          v-model:value="fallbackLanguage"
          :options="fallbackLanguageOptions.map(getLanguageOption)"
        />
      </AppSettingsRow>
      <AppSettingsRow :title="t('app.settings.storage-backup.title')">
        <p class="settings-description">{{ t('app.settings.storage-backup.caption') }}</p>
        <AppSettingsWarningText
          v-if="currentRoute.name !== AppRouteNames.Home"
          :text="t('app.settings.storage-backup.restriction-homepage')"
        />
        <template v-else>
          <button
            type="button"
            class="sim-action border border-(--sim-line)"
            @click="saveLocalStorage"
          >
            <cy-icon icon="lucide:download" class="text-current" />
            {{ t('app.settings.storage-backup.save') }}
          </button>
          <div class="mt-3 flex flex-wrap items-center gap-3 border-t border-(--sim-line) pt-3">
            <div class="min-w-0 grow basis-64 space-y-1">
              <AppSettingsWarningText :text="t('app.settings.storage-backup.tips-1')" danger />
              <p class="settings-description">
                {{ t('app.settings.storage-backup.tips-2') }}
              </p>
            </div>
            <button
              type="button"
              class="sim-action border border-(--sim-line)"
              @click="loadLocalStorage"
            >
              <cy-icon icon="lucide:upload" class="text-current" />
              {{ t('app.settings.storage-backup.load') }}
            </button>
          </div>
        </template>
      </AppSettingsRow>
    </div>
  </cy-modal>
</template>

<style src="@/assets/css/component/paper.css"></style>

<style>
.cy--modal.app-settings {
  --sim-title-text: var(--app-primary-90);

  .theme--night-mode & {
    --sim-title-text: var(--app-primary-40);
  }

  .sim-title {
    font-size: 1.125rem;
  }

  .settings-description {
    color: color-mix(in srgb, var(--sim-ink) 60%, var(--sim-muted));
    font-size: 0.9375rem;
    line-height: 1.5;
  }

  > .modal-wrapper {
    margin: 12px;
    width: min(38rem, 100%);
    height: auto;
    max-height: 94dvh;

    > .modal-container {
      border: 1px solid var(--sim-line);
      border-radius: 20px;
      background: var(--sim-paper);
      padding-top: 4px;
      max-height: 94dvh;
      overflow: hidden;

      > :first-child {
        flex: none;
        border-bottom: 1px solid var(--sim-line);
        padding-bottom: 4px;
        min-height: 49px;
      }

      > :last-child {
        padding-top: 12px;
        padding-bottom: max(1rem, env(safe-area-inset-bottom));
      }
    }
  }

  .cy--modal--close-btn {
    --button-color-icon: var(--app-primary-80);
    top: 5px;
    right: 4px;
    justify-content: center;
    margin: 0;
    border-radius: 12px;
    width: 44px;
    height: 44px;

    &:hover {
      background: var(--app-primary-10);
    }
  }

  .cy-button-radio {
    --button-color-icon: var(--sim-muted);
    --button-color-icon-hover: var(--app-primary-70);
    margin-block: 0;
    border-radius: 12px;
    max-width: 100%;
    min-height: 44px;
    color: var(--sim-ink);

    &:hover {
      background: var(--app-primary-5);
    }
  }

  .cy-button-radio.button-selected {
    background: var(--app-primary-10);
    color: var(--app-primary-80);
  }

  @media (width < 30rem) {
    align-items: flex-end;

    > .modal-wrapper {
      margin: 0;

      > .modal-container {
        border-radius: 20px 20px 0 0;
      }
    }
  }
}
</style>
