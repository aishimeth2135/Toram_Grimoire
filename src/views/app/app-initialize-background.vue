<template>
  <div class="bg-haze absolute inset-0">
    <div class="sky h-1/2" />
  </div>
</template>

<style scoped>
.sky {
  background:
    radial-gradient(ellipse at top left, var(--app-blue-10), transparent 70%),
    radial-gradient(ellipse at top right, var(--app-primary-10), transparent 75%);
}
</style>
