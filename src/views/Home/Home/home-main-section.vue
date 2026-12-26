<script lang="ts" setup>
import { useI18n } from 'vue-i18n'

import { ROUTE_LINK_GROUPS } from '@/shared/consts/route'

import { PAGE_TITLE_KEYS } from '@/router/pageTitles'

import CourtyardHeading from '../courtyard-heading.vue'
import CourtyardPaper from '../courtyard-paper.vue'

const { t } = useI18n()
</script>

<template>
  <nav class="grid min-w-0 gap-(--home-gap)">
    <CourtyardPaper v-for="group in ROUTE_LINK_GROUPS" :key="group.id">
      <CourtyardHeading
        tag="h2"
        :title="t(`app.home.groups.${group.id}`)"
        class="min-h-6.5 text-[0.8125rem] @min-[27.0625rem]:min-h-6.75 @min-[27.0625rem]:text-sm"
      />
      <div class="grid" :class="group.id === 'other' ? 'grid-cols-2' : 'grid-cols-3'">
        <router-link
          v-for="link in group.links"
          :key="link.pathName"
          :to="{ name: link.pathName }"
          class="home-link hover:bg-adjust focus-visible:bg-adjust relative flex min-w-0 items-center rounded-[0.625rem] hover:text-(--home-heading)"
        >
          <cy-icon :icon="link.icon" width="max(1.4375rem, 1.22em)" class="text-(--home-icon)" />
          <span>{{ t(PAGE_TITLE_KEYS[link.pathName]) }}</span>
          <span class="ml-auto hidden @min-[34.4375rem]:flex">
            <cy-icon icon="lucide:chevron-right" width="0.95em" class="text-(--home-icon)" />
          </span>
        </router-link>
      </div>
    </CourtyardPaper>
  </nav>
</template>

<style scoped>
.home-note {
  padding: 0.6875rem 0.625rem 0.8125rem;
}

h2 {
  color: var(--app-muted);

  @supports (color: color-mix(in srgb, red, blue)) {
    color: color-mix(in srgb, var(--home-heading) 38%, var(--app-muted));
  }
}

@container home (width >= 560px) and (aspect-ratio >= 1.15) {
  .home-note {
    padding: 0.5625rem clamp(0.625rem, 2.66%, 1.875rem) 0.6875rem;
  }
}

.home-link {
  flex-direction: column;
  justify-content: center;
  gap: 0.375rem;
  min-height: var(--home-link-height);
  font-size: clamp(0.875rem, 4.68cqw, 1em);
  line-height: 1.4;
  text-align: center;

  @supports not (width: 1cqw) {
    font-size: clamp(0.875rem, 4.4vw, 1em);
  }

  .grid-cols-3 &:not(:nth-child(3n + 1))::before,
  .grid-cols-2 &:nth-child(even)::before {
    position: absolute;
    inset: 24% auto 24% 0;
    border-left: 1px solid var(--app-line);
    content: '';
  }

  .grid-cols-3 &:nth-child(n + 4)::after,
  .grid-cols-2 &:nth-child(n + 3)::after {
    position: absolute;
    inset: 0 7% auto;
    border-top: 1px solid var(--app-line);
    content: '';
  }
}

@container (width >= 27.0625rem) {
  .home-link {
    flex-direction: row;
    justify-content: flex-start;
    gap: clamp(0.3125rem, 1.4cqw, 0.8125rem);
    padding-inline: clamp(0.375rem, 1.9cqw, 1.25rem);
    font-size: min(1em, 3.62cqw);
    text-align: left;
  }
}

@container (width >= 34.4375rem) {
  .home-link {
    font-size: min(1em, 3.1cqw);
  }
}

@container home (height < 560px) {
  .home-note {
    padding-block: 0.375rem 0.5rem;
  }

  .home-link {
    row-gap: 0.1875rem;
    line-height: 1.3;
  }
}
</style>
