<template>
  <header class="home-title absolute grid w-max -translate-1/2 justify-items-center text-center">
    <div class="home-game tracking-[0.2em]">TORAM ONLINE</div>
    <h1 class="font-normal tracking-[0.035em]">布偶的魔法書</h1>
    <div class="home-brand flex items-center gap-[0.55em] tracking-[0.055em]">Cy’s Grimoire</div>
  </header>
</template>

<style scoped>
.home-title {
  top: 22.5cqw;
  left: 24.8%;
  color: var(--home-title);
  font-size: 6.38cqw;
  line-height: 1.6;
  text-shadow: var(--home-title-shadow);

  @supports not (width: 1cqw) {
    top: 22.5vw;
    font-size: 6.38vw;
  }
}

.home-game,
.home-brand {
  line-height: 1.3;
  font-family: Georgia, 'Times New Roman', serif;
}

.home-game {
  font-size: max(0.5625rem, 0.36em);
}

.home-brand {
  color: var(--home-subtitle);
  font-size: 0.62em;

  &::before,
  &::after {
    clip-path: polygon(0 46%, 82% 43%, 91% 0, 100% 50%, 91% 100%, 82% 57%, 0 54%);
    background: currentColor;
    width: 1.5em;
    height: 0.45em;
    content: '';
  }

  &::after {
    transform: rotate(180deg);
  }
}

@container home (width >= 560px) and (aspect-ratio >= 1.15) {
  .home-title {
    top: 19.8cqh;
    left: 42cqh;
    color: #fff9ee;
    font-size: 6.25cqh;
    line-height: 1.32;
    text-shadow:
      0 2px 1px #613b62a8,
      0 0 11px #45346569;
  }

  h1 {
    -webkit-text-stroke: 0.045em #684567;
    paint-order: stroke fill;
  }

  .home-game {
    font-size: max(0.625rem, 1.6cqh);
  }

  .home-brand {
    color: #fff2cc;
    font-size: 3.2cqh;

    &::before,
    &::after {
      width: 2.1em;
    }
  }
}
</style>
