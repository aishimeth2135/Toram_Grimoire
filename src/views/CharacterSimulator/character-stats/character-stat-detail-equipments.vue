<script lang="ts" setup>
import type { TextWithId } from '@/shared/utils/data/text'

interface Props {
  equipmentTexts: TextWithId[]
}

defineProps<Props>()
</script>

<template>
  <i18n-t
    keypath="character-simulator.character-stat-detail.equipped-with-text"
    tag="span"
    scope="global"
    class="text-(--sim-muted)"
  >
    <template #equip>
      <span class="text-primary-80 mx-1">
        <template v-for="text in equipmentTexts" :key="text.id">
          <cy-icon
            v-if="text.text === '+'"
            icon="lucide:plus"
            small
            class="mx-0.5 inline-block align-middle"
          />
          <cy-icon
            v-else-if="text.text === '/'"
            icon="lucide:slash"
            small
            class="mx-0.5 inline-block align-middle"
          />
          <span v-else>{{ text.text }}</span>
        </template>
      </span>
    </template>
  </i18n-t>
</template>
