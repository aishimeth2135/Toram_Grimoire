<script lang="ts" setup>
import AppLayoutMain from '@/components/app-layout/app-layout-main.vue'

import ChromaticTransMain from './chromatic-trans-main.vue'

defineOptions({ name: 'ChromaticTransSimulator' })
</script>

<template>
  <AppLayoutMain class="paper-theme chromatic-trans-page">
    <ChromaticTransMain />
  </AppLayoutMain>
</template>

<style src="@/assets/css/component/paper.css"></style>

<style>
.chromatic-trans-page {
  background:
    linear-gradient(165deg, var(--app-blue-10), transparent 22rem),
    linear-gradient(205deg, var(--app-primary-10), transparent 26rem), var(--sim-haze);
}

.chromatic-trans-page .app-layout-main--container {
  padding-bottom: 0;
}

.chromatic-trans-page .sim-action > svg {
  color: inherit;
}

@media (width >= 880px) {
  #app-root
    .app-left-menu--wrapper.wrapper-pinned
    ~ .chromatic-trans-page
    .app-layout-main--container {
    padding-left: max(
      var(--app-side-menu-minimize-width),
      var(--app-side-menu-width) - max(0px, (100% - var(--app-screen-max-width)) / 2)
    );
  }
}
</style>
