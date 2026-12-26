<script lang="ts" setup>
interface Props {
  loading: boolean
}

defineProps<Props>()
</script>

<template>
  <div>
    <cy-transition>
      <div
        v-if="loading"
        class="bg-paper grid h-full min-h-60 place-items-center rounded-[0.875rem]"
      >
        <cy-icon
          class="text-primary-mark motion-safe:animate-spin"
          icon="lucide:loader-circle"
          width="2rem"
        />
      </div>
      <slot v-else />
    </cy-transition>
  </div>
</template>
