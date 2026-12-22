<script lang="ts" setup>
import { useI18n } from 'vue-i18n'

import { ROUTE_LINK_GROUPS, type RouteLinkData } from '@/shared/consts/route'

import { AppRouteNames } from '@/router/enums'
import { PAGE_TITLE_KEYS } from '@/router/pageTitles'

const { t } = useI18n()

const homeIcons: Partial<Record<RouteLinkData['pathName'], string>> = {
  [AppRouteNames.CharacterSimulator]: 'lucide:user-round',
  [AppRouteNames.EnchantDoll]: 'lucide:sparkles',
  [AppRouteNames.MainQuestCalc]: 'lucide:scroll-text',
  [AppRouteNames.CrystalQuery]: 'lucide:gem',
  [AppRouteNames.EnchantSimulator]: 'lucide:hammer',
  [AppRouteNames.GlossaryQuery]: 'lucide:tags',
}
</script>

<template>
  <nav class="grid min-w-0 gap-(--home-gap)">
    <section
      v-for="group in ROUTE_LINK_GROUPS"
      :key="group.id"
      class="home-note sim-paper @container relative min-w-0"
    >
      <svg
        v-for="side in ['left', 'right']"
        :key="side"
        class="pointer-events-none absolute top-2 w-[35px] text-(--sim-gold) opacity-86 @min-[433px]:w-[47px]"
        :class="side === 'left' ? 'left-[9px]' : 'right-[9px] -scale-x-100'"
        viewBox="0 0 50 32"
        fill="currentColor"
      >
        <path
          d="M3 30Q5 8 43 4M9 18Q12 6 28 4"
          stroke="currentColor"
          stroke-width=".85"
          stroke-linecap="round"
          fill="none"
        />
        <path d="M9 18Q6 8 17 5Q16 13 9 18M14 16Q21 8 31 12Q21 17 14 16" />
        <path d="M6 0Q7 5 12 6Q7 7 6 12Q5 7 0 6Q5 5 6 0" />
        <circle cx="35" cy="9" r="1.35" />
        <circle cx="46" cy="4" r="1" />
      </svg>
      <h2
        class="flex min-h-[26px] items-center justify-center gap-2.5 text-[0.8125rem] font-normal tracking-[0.09em] @min-[433px]:min-h-[27px] @min-[433px]:text-sm"
      >
        <span class="home-rule" />
        {{ t(`app.home.groups.${group.id}`) }}
        <span class="home-rule rotate-180" />
      </h2>
      <div class="grid" :class="group.id === 'other' ? 'grid-cols-2' : 'grid-cols-3'">
        <router-link
          v-for="link in group.links"
          :key="link.pathName"
          :to="{ name: link.pathName }"
          class="home-link relative flex min-w-0 items-center rounded-[10px] hover:bg-(--sim-adjust) hover:text-(--home-heading) focus-visible:bg-(--sim-adjust)"
        >
          <cy-icon
            :icon="homeIcons[link.pathName] ?? link.icon"
            width="max(23px, 1.22em)"
            class="text-(--home-icon)"
          />
          <span>{{ t(PAGE_TITLE_KEYS[link.pathName]) }}</span>
          <span class="ml-auto hidden @min-[551px]:flex">
            <cy-icon icon="lucide:chevron-right" width="0.95em" class="text-(--home-icon)" />
          </span>
        </router-link>
      </div>
    </section>
  </nav>
</template>

<style scoped>
.home-note {
  --home-rule: color-mix(in srgb, var(--sim-rule) 72%, transparent);
  border-color: color-mix(in srgb, var(--sim-paper) 32%, var(--sim-rule));
  background-image: linear-gradient(
    128deg,
    color-mix(in srgb, var(--home-note-tint) 60%, transparent),
    transparent 30% 72%,
    color-mix(in srgb, var(--home-note-tint) 55%, transparent)
  );
  padding: 11px 10px 13px;

  &::before {
    position: absolute;
    mask-image: linear-gradient(black, rgb(0 0 0 / 60%) 70%, black);
    inset: 5px;
    border: 1px solid var(--home-rule);
    border-radius: 10px;
    pointer-events: none;
    content: '';
  }

  & h2 {
    color: color-mix(in srgb, var(--home-heading) 38%, var(--sim-muted));
  }
}

@container home (width >= 560px) and (aspect-ratio >= 1.15) {
  .home-note {
    padding: 9px clamp(10px, 2.66%, 30px) 11px;
  }
}

.home-rule {
  position: relative;
  background: linear-gradient(to left, var(--home-rule), transparent);
  width: 17%;
  height: 1px;

  &::after {
    position: absolute;
    top: 50%;
    right: 0;
    transform: translate(50%, -50%);
    clip-path: polygon(50% 0, 65% 36%, 100% 50%, 65% 64%, 50% 100%, 35% 64%, 0 50%, 35% 36%);
    background: var(--sim-gold);
    width: 7px;
    height: 10px;
    content: '';
  }
}

.home-link {
  flex-direction: column;
  justify-content: center;
  gap: 6px;
  min-height: var(--home-link-height);
  font-size: clamp(0.875rem, 4.68cqw, 1em);
  line-height: 1.4;
  text-align: center;

  .grid-cols-3 &:not(:nth-child(3n + 1))::before,
  .grid-cols-2 &:nth-child(even)::before {
    position: absolute;
    inset: 24% auto 24% 0;
    border-left: 1px solid var(--sim-line);
    content: '';
  }

  .grid-cols-3 &:nth-child(n + 4)::after,
  .grid-cols-2 &:nth-child(n + 3)::after {
    position: absolute;
    inset: 0 7% auto;
    border-top: 1px solid var(--sim-line);
    content: '';
  }
}

@container (width >= 433px) {
  .home-link {
    flex-direction: row;
    justify-content: flex-start;
    gap: clamp(5px, 1.4cqw, 13px);
    padding-inline: clamp(6px, 1.9cqw, 20px);
    font-size: min(1em, 3.62cqw);
    text-align: left;
  }
}

@container (width >= 551px) {
  .home-link {
    font-size: min(1em, 3.1cqw);
  }
}

@container home (height < 560px) {
  .home-note {
    padding-block: 6px 8px;
  }

  .home-link {
    row-gap: 3px;
    line-height: 1.3;
  }
}
</style>
