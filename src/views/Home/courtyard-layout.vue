<script lang="ts" setup>
import type { VNodeChild } from 'vue'

import HomeTitle from './Home/home-title.vue'

interface Props {
  fixedBackground?: boolean
}

interface Slots {
  default(): VNodeChild
}

withDefaults(defineProps<Props>(), {
  fixedBackground: false,
})

defineSlots<Slots>()
</script>

<template>
  <main
    class="home-courtyard paper-theme fixed inset-0 overflow-y-auto"
    :class="{ 'home-fixed': fixedBackground }"
  >
    <div class="home-scene relative isolate flex min-h-full flex-col">
      <HomeTitle />
      <div class="home-content flex flex-col items-center">
        <div class="home-directory my-auto grid w-full shrink-0 gap-(--home-gap)">
          <slot />
        </div>
      </div>
    </div>
  </main>
</template>

<style>
.home-courtyard {
  container: home / size;
  --home-panorama: url('./Home/images/study.webp');
  --home-mobile: url('./Home/images/mobile.webp');
  --home-meadow: url('./Home/images/mobile-meadow.webp');
  --home-title: #503254;
  --home-subtitle: #91335b;
  --home-title-shadow: 0 0 5px #fffefa, 0 1px 2px #fffcf5;
  --home-icon: #bd3c71;
  --home-heading: #863557;
  --home-note-tint: #fff4ec;
  background-color: #d9edfe;
}

.theme--night-mode .home-courtyard {
  --home-panorama: url('./Home/images/study-night.webp');
  --home-mobile: url('./Home/images/mobile-night.webp');
  --home-meadow: url('./Home/images/mobile-meadow-night.webp');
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
  --home-cover: calc(100vw * 826 / 1536);
  --home-space: calc(100cqh - var(--home-cover));
  --home-gutter: clamp(6px, 3cqw, 24px);
  --home-gap: clamp(8px, var(--home-space) / 8 - 32px, 16px);
  /* 首屏為兩張紙箋的標題、邊框與內距各留 52px，另留最多 16px 卡距及 16px 上下空間。 */
  --home-link-height: clamp(54px, (var(--home-space) - 136px) / 3, 76px);

  /* 首頁容器佔滿視窗，舊版 Safari 可直接用視窗尺寸計算直式版面。 */
  @supports not (width: 1cqw) {
    --home-space: calc(100dvh - var(--home-cover));
    --home-gutter: clamp(6px, 3vw, 24px);
  }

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
    background: var(--home-meadow) center / 100% 100% no-repeat;
  }

  &::after {
    /* 3:2 書房圖只在桌緣下方的空白天空淡出。 */
    bottom: auto;
    mask-image: linear-gradient(black 82%, transparent);
    background: var(--home-mobile) center top / 100% auto no-repeat;
    aspect-ratio: 3 / 2;
  }
}

.home-content {
  padding: calc(var(--home-cover) + clamp(5px, var(--home-space) * 0.08 - 27px, 24px))
    var(--home-gutter) max(10px, env(safe-area-inset-bottom));
}

.home-directory {
  & .paper-surface {
    box-shadow:
      0 5px 15px #70485b16,
      0 1px 3px #6b384116;
  }
}

/* 長文只捲動內容層，讓直式封面與書房標題也留在原位。 */
.home-fixed .home-content {
  position: absolute;
  inset: 0;
  overflow-y: auto;
}

@supports (backdrop-filter: blur(6px)) {
  @media not (prefers-reduced-transparency: reduce) {
    .home-directory .paper-surface {
      --app-paper-alpha: 88%;
      backdrop-filter: blur(6px);
    }
  }
}

@container home (width >= 560px) and (aspect-ratio >= 1.15) {
  .home-scene {
    --home-link-height: max(66px, 8cqh);
    --home-gap: clamp(5px, 3cqh - 5px, 26px);
    /* 3:1 全景固定左側書房，依容器高度等比縮放，只裁右側迴廊。 */
    background: var(--home-panorama) left top / auto 100% no-repeat;
    height: 100%;

    &::before,
    &::after {
      background: none;
      content: none;
    }
  }

  .home-content {
    padding: 6px max(env(safe-area-inset-right), 4cqh) max(6px, env(safe-area-inset-bottom)) 86cqh;
    height: 100%;
    overflow-y: auto;

    /* 扣掉左右內距後不足 250px 時，讓紙箋從桌緣開始，避免只遮住半個月亮。 */
    @media (width < calc(90dvh + 250px)) {
      padding-left: 74cqh;
    }
  }

  .home-fixed .home-content {
    padding-block: clamp(18px, 5cqh, 64px) max(24px, env(safe-area-inset-bottom));
  }

  .home-directory {
    max-width: max(564px, 95cqh);
    font-size: clamp(1rem, 2.32cqh, 1.55rem);
  }
}
</style>
