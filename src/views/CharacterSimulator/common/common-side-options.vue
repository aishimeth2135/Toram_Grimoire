<script lang="ts" setup generic="Item extends CommonItem">
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import Draggable from 'vuedraggable'

import { type CommonItem } from '@/lib/common/Items'

interface Props {
  currentValue: Item
  addable?: boolean
  movable?: boolean
}
interface Emits {
  (evt: 'add-item'): void
}

const innerValue = defineModel<Item>({ required: true })
const options = defineModel<Item[]>('options', { required: true })

withDefaults(defineProps<Props>(), {
  addable: false,
  movable: false,
})
const emit = defineEmits<Emits>()

const { t } = useI18n()

const moveMode = ref(false)
</script>

<template>
  <div class="wd-lg:block hidden w-72 shrink-0 space-y-0.5 pr-8">
    <div v-if="addable || movable" class="border-primary-10 mb-3 flex justify-end border-b py-1">
      <cy-button-icon
        v-if="movable"
        icon="lucide:arrow-up-down"
        :selected="moveMode"
        @click="moveMode = !moveMode"
      />
      <cy-button-icon icon="lucide:circle-plus" :disabled="moveMode" @click="emit('add-item')" />
    </div>
    <template v-if="!moveMode">
      <div
        v-for="option in options"
        :key="option.id"
        class="flex w-full cursor-pointer items-center rounded-r-md px-4 py-2.5"
        :class="option === innerValue ? 'bg-primary-5/75 text-primary-80' : 'text-gray-60'"
        @click="innerValue = option"
      >
        <cy-icon
          v-if="option === innerValue"
          icon="lucide:circle-check"
          :class="{ 'opacity-0': option !== innerValue }"
          class="mr-3"
        />
        <cy-icon v-else icon="lucide:circle" class="mr-3 opacity-30" />
        <slot name="item" :item="option" />
        <cy-icon v-if="option === currentValue" icon="lucide:navigation" class="ml-1.5" />
      </div>
    </template>
    <template v-else>
      <div class="text-primary-30 text-right text-sm">
        {{ t('character-simulator.build-common.move-tips') }}
      </div>
      <Draggable v-model="options" item-key="id">
        <template #item="{ element }">
          <div class="text-gray-60 flex cursor-move items-center px-4 py-3">
            <cy-icon icon="lucide:grip-vertical" class="mr-2" />
            {{ element.name }}
          </div>
        </template>
      </Draggable>
    </template>
  </div>
</template>
