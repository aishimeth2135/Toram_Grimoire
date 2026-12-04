<script lang="ts" setup>
import { type PopoverContentEmits, PopoverAnchor, PopoverRoot } from 'reka-ui'
import { type HTMLAttributes, computed, ref, useTemplateRef, watch } from 'vue'

import CyPopper from './cy-popper.vue'

defineOptions({
  inheritAttrs: false,
})

interface Props {
  tag?: string
  autoSelect?: boolean
  placement?: string
  triggers?: string
  popperContentClass?: HTMLAttributes['class']
  custom?: boolean
  disabled?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  tag: 'div',
  placement: 'bottom-start',
  autoSelect: false,
  triggers: 'click',
  custom: false,
  disabled: false,
})

const anchor = useTemplateRef<HTMLElement>('anchor')
const shown = ref(false)
const pinned = ref(false)
const triggerModes = computed(() => props.triggers.split(/\s+/))

const setOpen = (open: boolean) => {
  shown.value = open
  if (!open) {
    pinned.value = false
  }
}

const hide = () => setOpen(false)

const onClick = () => {
  if (props.disabled || !triggerModes.value.includes('click')) {
    return
  }

  if (triggerModes.value.includes('hover')) {
    pinned.value = true
    setOpen(true)
    return
  }

  setOpen(!shown.value)
}

const onHover = (hovered: boolean) => {
  if (!props.disabled && !pinned.value && triggerModes.value.includes('hover')) {
    setOpen(hovered)
  }
}

const onInteractOutside = (event: PopoverContentEmits['interactOutside'][0]) => {
  if (event.target instanceof Node && anchor.value?.contains(event.target)) {
    event.preventDefault()
  }
}

watch(
  () => props.disabled,
  disabled => {
    if (disabled) {
      hide()
    }
  }
)
</script>

<template>
  <PopoverRoot v-if="$slots.default" :open="shown" @update:open="setOpen">
    <PopoverAnchor as-child>
      <component
        :is="tag"
        ref="anchor"
        class="cy--popover"
        v-bind="$attrs"
        @click.stop="onClick"
        @mouseenter="onHover(true)"
        @mouseleave="onHover(false)"
      >
        <slot :shown="shown" />
      </component>
    </PopoverAnchor>
    <CyPopper
      :placement="placement"
      :auto-select="autoSelect"
      :custom="custom"
      :content-class="popperContentClass"
      @interact-outside="onInteractOutside"
    >
      <slot name="popper" :hide="hide" />
    </CyPopper>
  </PopoverRoot>
</template>
