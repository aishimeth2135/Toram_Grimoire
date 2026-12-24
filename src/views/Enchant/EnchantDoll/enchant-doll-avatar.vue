<script lang="ts" setup>
import { useI18n } from 'vue-i18n'

import dollImage from './images/enchant-doll.webp'

interface Props {
  large?: boolean
}

withDefaults(defineProps<Props>(), {
  large: false,
})

const { t } = useI18n()
</script>

<template>
  <cy-popover
    tag="button"
    type="button"
    custom
    class="group relative shrink-0 cursor-zoom-in rounded-full"
    :class="large ? 'size-20 sm:size-32' : 'size-10 sm:size-12'"
    popper-content-class="flex justify-center"
  >
    <span
      class="group-hover:ring-primary-hint border-paper bg-paper ring-rule relative block size-full overflow-hidden rounded-full border-2 ring-2 transition-colors"
    >
      <img
        v-if="large"
        :src="dollImage"
        :alt="t('app.page-title.enchant-doll')"
        class="size-full"
      />
      <!-- media 跟隨 sm 斷點，扣掉兩側各 2px 邊框後以 36px 或 44px 原尺寸顯示。 -->
      <picture v-else>
        <source
          media="(min-width: 30rem)"
          srcset="
            ./images/avatar-44.webp  1x,
            ./images/avatar-88.webp  2x,
            ./images/avatar-132.webp 3x
          "
        />
        <img
          src="./images/avatar-36.webp"
          srcset="./images/avatar-72.webp 2x, ./images/avatar-108.webp 3x"
          :alt="t('app.page-title.enchant-doll')"
        />
      </picture>
    </span>
    <span
      v-if="large"
      class="bg-primary-surface border-paper absolute right-0 bottom-0 grid size-6 place-items-center rounded-full border-2 sm:size-8"
    >
      <cy-icon icon="lucide:zoom-in" small class="text-primary-mark" />
    </span>
    <template #popper="{ hide }">
      <button type="button" class="cursor-zoom-out" @click="hide">
        <img
          :src="dollImage"
          :alt="t('app.page-title.enchant-doll')"
          class="border-paper max-h-[min(24rem,var(--cy-popper-available-height))] rounded-2xl border-2"
        />
      </button>
    </template>
  </cy-popover>
</template>
