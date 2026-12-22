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
        class="grid h-full min-h-60 place-items-center rounded-[14px] bg-(--sim-paper)"
      >
        <cy-icon
          class="text-primary-70 motion-safe:animate-spin"
          icon="lucide:loader-circle"
          width="2rem"
        />
      </div>
      <slot v-else />
    </cy-transition>
  </div>
</template>
