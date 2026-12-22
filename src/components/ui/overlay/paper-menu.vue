<script lang="ts" setup>
import type { VNodeChild } from 'vue'
import { useI18n } from 'vue-i18n'

interface Props {
  title: string
}

interface Slots {
  trigger(props: { shown: boolean }): VNodeChild
  default(props: { hide: () => void }): VNodeChild
  actions?(): VNodeChild
}

defineProps<Props>()
const slots = defineSlots<Slots>()

const { t } = useI18n()
</script>

<template>
  <cy-popover
    custom
    placement="bottom-end"
    popper-content-class="paper-theme rounded-[14px] border border-line bg-paper shadow-lg"
  >
    <template #default="{ shown }"><slot name="trigger" :shown="shown" /></template>
    <template #popper="{ hide }">
      <div
        class="flex max-h-[min(70dvh,var(--cy-popper-available-height))] w-[min(24rem,calc(100vw-20px))] max-w-full flex-col"
      >
        <div class="border-line flex items-center gap-2 border-b pl-3">
          <h3 class="paper-title">{{ title }}<span class="paper-rule" /></h3>
          <button type="button" class="paper-action w-11" :title="t('global.close')" @click="hide">
            <cy-icon icon="lucide:x" />
          </button>
        </div>
        <div class="min-h-0 overflow-y-auto overscroll-contain p-2"><slot :hide="hide" /></div>
        <div
          v-if="slots.actions"
          class="border-line flex items-center justify-between border-t px-2"
        >
          <slot name="actions" />
        </div>
      </div>
    </template>
  </cy-popover>
</template>
