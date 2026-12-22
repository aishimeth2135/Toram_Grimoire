<template>
  <cy-popover
    v-if="currentTag"
    tag="span"
    class="inline-block px-0.5"
    :class="{ 'max-w-full': popoverClass }"
    triggers="click hover"
    :custom="!!popoverClass"
    :popper-content-class="popoverClass"
  >
    <span class="text-orange-60 cursor-pointer underline">
      {{ displayName ?? name }}
    </span>
    <template #popper>
      <GlossaryTagContent :tag="currentTag" />
    </template>
  </cy-popover>
  <span v-else class="text-orange-60">
    {{ displayName ?? name }}
  </span>
</template>

<script lang="ts" setup>
import { computed, inject } from 'vue'

import Grimoire from '@/shared/Grimoire'

import { GlossaryPopoverClassKey } from './setup'

import GlossaryTagContent from './glossary-tag-content.vue'

interface Props {
  name: string
  displayName?: string
}

const props = defineProps<Props>()

const popoverClass = inject(GlossaryPopoverClassKey, undefined)

const currentTag = computed(() => Grimoire.Glossary.getTagByName(props.name))
</script>
