<script lang="ts" setup>
import { useI18n } from 'vue-i18n'

import { useMainStore } from '@/stores/app/main'

import { LocalStorageService } from '@/shared/services/Storage'

import { AppRouteNames } from '@/router/enums'

import HomeMainSection from './home-main-section.vue'
import HomeTitle from './home-title.vue'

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
  <main class="home-courtyard paper-theme fixed inset-0 overflow-y-auto">
    <div class="home-scene relative isolate flex min-h-full flex-col">
      <HomeTitle />
      <div class="home-content flex flex-col items-center">
        <div class="home-directory my-auto grid w-full shrink-0 gap-(--home-gap)">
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
            </template>
          </footer>
        </div>
      </div>
    </div>
  </main>
</template>

<style>
@import '@/assets/css/component/paper.css';

.home-courtyard {
  container: home / size;
  --home-study: url('./images/study.webp');
  --home-arcade: url('./images/arcade.webp');
  --home-mobile: url('./images/mobile.webp');
  --home-title: #503254;
  --home-subtitle: #91335b;
  --home-title-shadow: 0 0 5px #fffefa, 0 1px 2px #fffcf5;
  --home-icon: #bd3c71;
  --home-heading: #863557;
  --home-note-tint: #fff4ec;
  background-color: #d9edfe;
}

.theme--night-mode .home-courtyard {
  --home-study: url('./images/study-night.webp');
  --home-arcade: url('./images/arcade-night.webp');
  --home-mobile: url('./images/mobile-night.webp');
  --home-title: #fff9ee;
  --home-subtitle: #ffebb4;
  --home-title-shadow: 0 0 5px #201642, 0 1px 2px #1c1038;
  --home-icon: #ffadcb;
  --home-heading: #ffbdd6;
  --home-note-tint: #3b2c48;
  background-color: #201d39;
}

.home-scene {
  /* 桌緣依滿版插畫計算，避免入口內的 cqw 改以紙箋寬度為準。 */
  --home-cover: calc(100vw * 511 / 941);
  --home-space: calc(100cqh - var(--home-cover));
  --home-gap: clamp(8px, var(--home-space) / 8 - 32px, 16px);
  /* 首屏為兩張紙箋的標題、邊框與內距各留 52px，另留最多 16px 卡距及 16px 上下空間。 */
  --home-link-height: clamp(54px, (var(--home-space) - 136px) / 3, 76px);

  &::before,
  &::after {
    position: absolute;
    z-index: -1;
    inset: 0;
    pointer-events: none;
    content: '';
  }

  /* 手機上方保留書房原比例，只讓下方的天空和草地配合內容高度。 */
  &::before {
    top: var(--home-cover);
    z-index: -2;
    background: var(--home-mobile) center bottom / 100% 145% no-repeat;
  }

  &::after {
    mask-image: linear-gradient(black 56cqw, transparent 75cqw);
    background: var(--home-mobile) center top / 100% auto no-repeat;
  }
}

.home-content {
  padding: calc(var(--home-cover) + clamp(5px, var(--home-space) * 0.08 - 27px, 24px))
    clamp(6px, 3cqw, 24px) max(10px, env(safe-area-inset-bottom));
}

.home-directory {
  & .sim-paper {
    box-shadow:
      0 5px 15px #70485b16,
      0 1px 3px #6b384116;
  }

  & footer.sim-paper {
    border-color: color-mix(in srgb, var(--sim-paper) 60%, var(--sim-line));
  }

  & footer.sim-paper,
  & .sim-action {
    border-radius: 999px;
  }

  & .sim-action {
    padding-inline: 14px;
    color: var(--sim-muted);
  }
}

@supports (backdrop-filter: blur(6px)) {
  @media not (prefers-reduced-transparency: reduce) {
    .home-directory .sim-paper {
      --sim-alpha: 88%;
      backdrop-filter: blur(6px);
    }
  }
}

@container home (width >= 560px) and (aspect-ratio >= 1.15) {
  .home-scene {
    /* 較窄時把書房連同標題稍向左移，讓第一個拱門的月亮露出來。 */
    --home-offset: clamp(0px, calc(85cqh + 294px - 100cqw), 8cqh);
    --home-link-height: max(66px, 8cqh);
    --home-gap: clamp(5px, 3cqh - 5px, 26px);
    height: 100%;

    &::before {
      inset: 0 0 0 calc(-1 * var(--home-offset));
      background: var(--home-study) left top / auto 100% no-repeat;
    }

    /* 屋瓦橫跨全寬，橫梁以下在原圖 x=969 漸接。遮罩向左延伸 110px，讓整根柱子取自迴廊。 */
    &::after {
      --home-join: calc(100cqh * 969 / 941 - var(--home-offset));
      mask:
        linear-gradient(black 6.9%, transparent 7.1%),
        linear-gradient(
          to right,
          transparent calc(var(--home-join) - 0.5cqh),
          black var(--home-join)
        ),
        url('./images/arcade-column-mask.svg') calc(var(--home-join) - 100cqh * 110 / 941) top /
          auto 100% no-repeat;
      background: var(--home-arcade) var(--home-join) top / auto 100% repeat-x;
    }
  }

  .home-content {
    padding: 6px max(env(safe-area-inset-right), 4cqh) max(6px, env(safe-area-inset-bottom))
      calc(81cqh - var(--home-offset));
    height: 100%;
    overflow-y: auto;
  }

  .home-directory {
    max-width: max(564px, 95cqh);
    font-size: clamp(1rem, 2.32cqh, 1.55rem);
  }
}
</style>
