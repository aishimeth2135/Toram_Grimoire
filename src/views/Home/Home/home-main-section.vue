<template>
  <section class="flex flex-col">
    <div class="relative z-5 my-auto space-y-3 py-2">
      <HomeLinkGroup
        v-for="group in ROUTE_LINK_GROUPS"
        :key="group.id"
        :icon="group.icon"
        :color="group.color"
      >
        <HomeLinkButton v-for="data in group.links" :key="data.pathName" :data="data" />
      </HomeLinkGroup>
    </div>
  </section>
</template>

<script lang="ts" setup>
import { ROUTE_LINK_GROUPS } from '@/shared/consts/route'

import HomeLinkButton from './home-link-button.vue'
import HomeLinkGroup from './home-link-group.vue'
</script>
