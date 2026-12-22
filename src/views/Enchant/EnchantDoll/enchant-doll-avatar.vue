<script lang="ts" setup>
import { useI18n } from 'vue-i18n'

import dollImage from '@/assets/images/enchant-doll.png'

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
      class="group-hover:ring-primary-40 relative block size-full overflow-hidden rounded-full border-2 border-(--sim-paper) bg-(--sim-paper) ring-2 ring-(--sim-rule) transition-colors"
    >
      <img
        :src="dollImage"
        :alt="t('app.page-title.enchant-doll')"
        class="absolute h-auto max-w-none"
        :class="large ? 'top-0 -left-[16%] w-[125%]' : '-top-[4%] -left-[38%] w-[160%]'"
      />
    </span>
    <span
      v-if="large"
      class="bg-primary-10 absolute right-0 bottom-0 grid size-6 place-items-center rounded-full border-2 border-(--sim-paper) sm:size-8"
    >
      <cy-icon icon="lucide:zoom-in" small class="text-primary-70" />
    </span>
    <template #popper="{ hide }">
      <button type="button" class="cursor-zoom-out" @click="hide">
        <img
          :src="dollImage"
          :alt="t('app.page-title.enchant-doll')"
          class="max-h-[min(24rem,var(--cy-popper-available-height))] rounded-2xl border-2 border-(--sim-paper)"
        />
      </button>
    </template>
  </cy-popover>
</template>
