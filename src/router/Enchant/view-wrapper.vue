<template>
  <router-view v-slot="{ Component }">
    <keep-alive>
      <component :is="Component" />
    </keep-alive>
  </router-view>
</template>

<style>
.enchant-page {
  background:
    linear-gradient(165deg, var(--app-blue-10), transparent 22rem),
    linear-gradient(205deg, var(--app-primary-10), transparent 26rem), var(--sim-haze);
}

.enchant-page .app-layout-main--container {
  padding-bottom: 0;
}

@media (width >= 880px) {
  #app-root .app-left-menu--wrapper.wrapper-pinned ~ .enchant-page .app-layout-main--container {
    padding-left: max(
      var(--app-side-menu-minimize-width),
      var(--app-side-menu-width) - max(0px, (100% - var(--app-screen-max-width)) / 2)
    );
  }
}
</style>
