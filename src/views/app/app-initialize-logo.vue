<template>
  <div
    class="border-rule/60 from-blue-tint to-primary-surface text-primary-accent flex shrink-0 items-center justify-center rounded-full border bg-linear-to-br"
  >
    <cy-icon icon="@grimoire-cat" class="book size-3/5" />
  </div>
</template>

<style scoped>
@media (prefers-reduced-motion: no-preference) {
  .book {
    animation: book-float 4s ease-in-out infinite;
  }
}

@keyframes book-float {
  50% {
    transform: translateY(-8%);
  }
}
</style>
