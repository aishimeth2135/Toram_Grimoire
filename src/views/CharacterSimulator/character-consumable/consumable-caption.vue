<script lang="ts" setup>
import type { BagConsumable } from '@/lib/Items/BagItem'

import ShowStat from '@/components/views/stat/show-stat.vue'

interface Props {
  consumable: BagConsumable
}

defineProps<Props>()
</script>

<template>
  <div>
    <ShowStat v-for="stat in consumable.stats" :key="stat.statId" :stat="stat" />
  </div>
</template>
