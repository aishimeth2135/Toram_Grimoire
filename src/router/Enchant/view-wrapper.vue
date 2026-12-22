<template>
  <router-view v-slot="{ Component }">
    <keep-alive>
      <component :is="Component" />
    </keep-alive>
  </router-view>
</template>

<style src="@/assets/css/component/paper.css"></style>

<style>
.enchant-page {
  background:
    linear-gradient(165deg, var(--app-blue-10), transparent 22rem),
    linear-gradient(205deg, var(--app-primary-10), transparent 26rem), var(--sim-haze);
}

.enchant-page .app-layout-main--container {
  padding-bottom: 0;
}

.enchant-page .sim-action > svg {
  color: inherit;
}

.enchant-page .sim-search input::placeholder,
.enchant-stat-search input::placeholder {
  color: var(--sim-muted);
}

.enchant-page .sim-primary:enabled:hover {
  background: color-mix(in srgb, var(--sim-primary-solid) 82%, black);
}

body:has(#app-float-pages .enchant-stat-search) #app-root {
  overflow-y: hidden;
}

.enchant-page .enchant-counter {
  border: 1px solid var(--sim-line);
  border-radius: 12px;
  background: var(--sim-paper);

  &:focus-within {
    border-color: var(--app-primary-50);
  }

  & .cy--input-counter.inline {
    padding: 0;
    --input-counter-color: var(--app-primary-80);
  }

  & .cy-button-icon {
    justify-content: center;
    margin: 0;
    width: clamp(36px, 11vw, 44px);
    height: 44px;
  }

  & input {
    background: transparent;
    color: var(--sim-ink);
  }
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
