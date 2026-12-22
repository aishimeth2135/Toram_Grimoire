<template>
  <div
    v-if="store.confirmItems.length !== 0"
    class="paper-theme fixed top-0 left-0 z-100 size-full"
  >
    <div class="absolute -z-1 size-full bg-black opacity-30" />
    <div class="flex size-full items-center justify-center">
      <div
        class="app-confirm-slide-up paper-surface m-4 max-h-[94dvh] w-full max-w-sm overflow-y-auto p-4"
      >
        <div class="mb-4 flex items-center">
          <div>
            <cy-icon :icon="item.icon" width="2rem" class="mr-4 shrink-0" />
          </div>
          <div>
            {{ item.message }}
          </div>
        </div>
        <div class="flex flex-wrap items-center justify-end gap-2">
          <button type="button" class="paper-action paper-action-primary" @click="confirm">
            <cy-icon icon="lucide:check" />
            {{ t('global.confirm') }}
          </button>
          <button type="button" class="paper-action" @click="cancel">
            <cy-icon icon="lucide:x" />
            {{ t('global.cancel') }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'

import { type ConfirmItem, useConfirmStore } from '@/stores/app/confirm'

const store = useConfirmStore()

// if store.confirmItems.length is 0, this component will hide
const item = computed<ConfirmItem>(() => store.confirmItems[0])

const confirm = () => {
  item.value.confirm?.()
  store.nextItem()
}

const cancel = () => store.nextItem()

const { t } = useI18n()
</script>

<style scoped>
.app-confirm-slide-up {
  animation: app-confirm-slide-up 0.3s ease;
}

@keyframes app-confirm-slide-up {
  0% {
    transform: translateY(30%);
    opacity: 0;
  }
  100% {
    transform: translateY(0);
    opacity: 1;
  }
}
</style>
