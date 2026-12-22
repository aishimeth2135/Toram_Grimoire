<template>
  <div class="space-y-3">
    <template v-for="row in tag.rows" :key="row.type + row.value.join(',')">
      <RenderText v-if="row.type === 'caption'" :text="row.value[0]" />
      <div v-else-if="row.type === 'list'" class="pl-2">
        <div v-for="rowValue in row.value" :key="rowValue" class="relative py-0.5 pl-5">
          <span class="absolute top-2 left-0 size-1.5 rotate-45 bg-(--sim-rule)" />
          <RenderText :text="rowValue" />
        </div>
      </div>
    </template>
  </div>
</template>

<script lang="ts" setup>
import { h } from 'vue'
import { type VNode } from 'vue'

import { GlossaryTag } from '@/lib/Glossary/GlossaryTag'
import {
  TextResultContainerPartTypes,
  type TextResultContainerPartValue,
} from '@/lib/common/ResultContainer'
import { handleParseText } from '@/lib/common/ResultContainer'

import { getTextParseItems } from './setup'

interface Props {
  tag: GlossaryTag
}

defineProps<Props>()

const textParseItems = getTextParseItems()

const RenderParts = (parts: TextResultContainerPartValue[]): (VNode | string)[] => {
  return parts.map(part => {
    if (typeof part === 'string') {
      return h('span', part)
    }
    if (part.type === TextResultContainerPartTypes.BreakLine) {
      return h('br')
    }
    if (part.type === TextResultContainerPartTypes.Separate) {
      return h('span', { class: 'cy--text-separate text-primary-80' }, RenderParts(part.parts))
    } else if (part.type === TextResultContainerPartTypes.GlossaryTag) {
      return h(
        'span',
        {
          class: 'text-orange-80',
        },
        part.metadata.get('display-name') ?? part.value
      )
    } else if (part.type === TextResultContainerPartTypes.Other) {
      if (part.subType === 'mark') {
        return h('span', { class: 'text-primary-80' }, part.value)
      } else if (part.subType === 'underline') {
        return h('span', { class: 'text-primary-80 underline' }, part.value)
      }
    }
    return part.value
  })
}

const RenderText = ({ text }: { text: string }) => {
  const { parts } = handleParseText(text, textParseItems)
  return h('span', { key: text }, RenderParts(parts))
}
</script>
