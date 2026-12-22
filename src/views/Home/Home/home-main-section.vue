<script lang="ts" setup>
import { useI18n } from 'vue-i18n'

import { ROUTE_LINK_GROUPS, type RouteLinkData } from '@/shared/consts/route'

import { AppRouteNames } from '@/router/enums'
import { PAGE_TITLE_KEYS } from '@/router/pageTitles'

import CourtyardHeading from '../courtyard-heading.vue'
import CourtyardPaper from '../courtyard-paper.vue'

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
    <CourtyardPaper v-for="group in ROUTE_LINK_GROUPS" :key="group.id">
      <CourtyardHeading
        tag="h2"
        :title="t(`app.home.groups.${group.id}`)"
        class="min-h-[26px] text-[0.8125rem] @min-[433px]:min-h-[27px] @min-[433px]:text-sm"
      />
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
    </CourtyardPaper>
  </nav>
</template>

<style scoped>
.home-note {
  padding: 11px 10px 13px;
}

h2 {
  color: color-mix(in srgb, var(--home-heading) 38%, var(--sim-muted));
}

@container home (width >= 560px) and (aspect-ratio >= 1.15) {
  .home-note {
    padding: 9px clamp(10px, 2.66%, 30px) 11px;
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
