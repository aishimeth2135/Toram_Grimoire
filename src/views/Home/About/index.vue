<script lang="ts" setup>
import { useI18n } from 'vue-i18n'

import { useMainStore } from '@/stores/app/main'

import { LocalStorageService } from '@/shared/services/Storage'

import { AppRouteNames } from '@/router/enums'
import AppNightModeToggle from '@/components/app-layout/app-night-mode-toggle.vue'

import CourtyardHeading from '../courtyard-heading.vue'
import CourtyardLayout from '../courtyard-layout.vue'
import CourtyardPaper from '../courtyard-paper.vue'
import AboutPartnership from './about-partnership.vue'

defineOptions({
  name: 'AppAbout',
})

const { t } = useI18n()
const mainStore = useMainStore()
const storageAvailable = LocalStorageService.isAvailable()

const chapters = ['author', 'team', 'partnership', 'sponsor', 'words'] as const

const details = {
  author: [
    { label: 'toram-id', icon: 'lucide:user-round', values: ['Cyteria'] },
    { label: 'grimoire-email', icon: 'lucide:mail', values: ['Cyteria.Grimoire@gmail.com'] },
  ],
  team: [
    { label: 'main', icon: 'lucide:users-round', values: ['緋月音', '輕沂@hide'] },
    { label: 'skill-data', icon: 'lucide:book-open', values: ["(Discord) Phantom's Library"] },
    { label: 'equipment-data', icon: 'lucide:sword', values: ['真白', '萌月'] },
  ],
}

const authorLinks = [
  {
    url: 'https://github.com/aishimeth2135/Toram_Grimoire',
    icon: 'mdi:github',
    caption: 'app.about.author.github-message',
    name: 'Star',
    star: true,
  },
  {
    url: 'https://buymeacoffee.com/cyteria',
    icon: 'lucide:coffee',
    caption: 'app.about.author.coffee',
    name: 'Buy Me a Coffee',
  },
]

interface SponsorGroup {
  id: 'group' | 'personal'
  members: { name: string; gift?: string }[]
}

const sponsors: SponsorGroup[] = [
  {
    id: 'group',
    members: [
      { name: '藤邸' },
      { name: '曼珠沙華' },
      { name: '被世人遺忘的角落' },
      { name: '奇鴉譜月' },
      { name: '地下酒吧' },
    ],
  },
  {
    id: 'personal',
    members: [
      { name: '繆絢ゞ' },
      { name: '憂子迷' },
      { name: 'Miriam魚蔥' },
      { name: '溫柔善良大方得體的匿名者', gift: '單手劍穿孔0~2' },
      { name: '律' },
      { name: '曄痕/櫻雨痕' },
      { name: '夜神散華 禮彌/（曄之妹）' },
      { name: '✩cuxin' },
      { name: '紺野木綿季、優紀' },
      { name: '梦月姬D、moon' },
    ],
  },
]
</script>

<template>
  <CourtyardLayout fixed-background>
    <CourtyardPaper class="w-full max-w-216 justify-self-center text-base">
      <div class="px-[clamp(20px,6cqw,60px)] pt-6 pb-4">
        <header class="grid grid-cols-[1fr_auto_1fr] items-center text-sm">
          <router-link
            class="sim-action min-w-11 justify-self-start"
            :to="{ name: AppRouteNames.Home }"
            :title="t('app.page-title.home')"
          >
            <cy-icon icon="lucide:arrow-left" width="20px" class="text-(--home-icon)" />
            <span class="hidden @min-[380px]:inline">{{ t('app.page-title.home') }}</span>
          </router-link>
          <h2
            class="text-[clamp(1.3rem,5cqw,1.75rem)] font-normal tracking-[0.12em] text-(--home-heading)"
          >
            {{ t('app.home.about') }}
          </h2>
          <button
            v-if="storageAvailable"
            type="button"
            class="sim-action min-w-11 justify-self-end"
            :title="t('app.settings.title')"
            @click="mainStore.toggleSetting(true)"
          >
            <cy-icon icon="lucide:settings" width="19px" class="text-(--home-icon)" />
            <span class="hidden @min-[380px]:inline">{{ t('app.settings.title') }}</span>
          </button>
        </header>
        <section v-for="chapter in chapters" :key="chapter" class="mt-7 first-of-type:mt-4">
          <CourtyardHeading
            tag="h3"
            :title="t(`app.about.${chapter}.title`)"
            class="mb-2 text-lg text-(--home-heading)"
          />
          <p
            v-if="chapter !== 'partnership'"
            class="mb-4 text-center text-sm leading-relaxed text-(--sim-muted)"
          >
            {{ t(`app.about.${chapter}.sub-title`) }}
          </p>
          <template v-if="chapter === 'author' || chapter === 'team'">
            <dl class="grid items-center gap-x-5 gap-y-3 @min-[440px]:grid-cols-[9rem_1fr]">
              <div
                v-for="row in details[chapter]"
                :key="row.label"
                class="grid gap-1 @min-[440px]:contents"
              >
                <dt class="flex items-center gap-2 text-sm text-(--sim-muted)">
                  <cy-icon :icon="row.icon" width="18px" class="text-(--home-icon)" />
                  {{ t(`app.about.${chapter}.${row.label}`) }}
                </dt>
                <dd class="flex min-w-0 flex-wrap gap-x-5 pl-[26px] @min-[440px]:pl-0">
                  <span
                    v-for="value in row.values"
                    :key="value"
                    :class="{
                      'opacity-0 hover:opacity-100 hover:delay-500 hover:duration-150':
                        value.endsWith('@hide'),
                    }"
                  >
                    {{ value.replace(/@hide$/, '') }}
                  </span>
                </dd>
              </div>
            </dl>
            <div
              v-if="chapter === 'author'"
              class="mt-4 grid divide-y divide-(--sim-line) overflow-hidden rounded-xl bg-(--sim-haze)"
            >
              <a
                v-for="link in authorLinks"
                :key="link.url"
                :href="link.url"
                target="_blank"
                rel="noopener noreferrer"
                class="group grid grid-cols-[1fr_auto] items-center gap-2 px-3 py-2 text-sm hover:bg-(--sim-adjust) @min-[440px]:px-4"
              >
                <span class="flex items-center gap-2 text-balance text-(--sim-muted)">
                  <cy-icon :icon="link.icon" width="20px" class="shrink-0 text-(--home-icon)" />
                  {{ t(link.caption) }}
                </span>
                <span
                  class="ml-auto flex min-h-8 items-center gap-1.5 text-(--home-heading) group-hover:underline"
                >
                  <cy-icon
                    v-if="link.star"
                    icon="lucide:star"
                    width="17px"
                    class="text-(--sim-gold)"
                  />
                  {{ link.name }}
                  <cy-icon icon="lucide:arrow-up-right" width="16px" class="text-(--home-icon)" />
                </span>
              </a>
            </div>
          </template>
          <AboutPartnership v-else-if="chapter === 'partnership'" />
          <template v-else-if="chapter === 'sponsor'">
            <div v-for="group in sponsors" :key="group.id" class="mt-4">
              <h4 class="mb-2 text-sm font-normal text-(--home-heading)">
                {{ t(`app.about.sponsor.${group.id}`) }}
              </h4>
              <ul class="grid gap-x-7 gap-y-2 @min-[540px]:grid-cols-2">
                <li
                  v-for="member in group.members"
                  :key="member.name"
                  class="flex items-baseline gap-2"
                >
                  <span class="size-1.5 shrink-0 -translate-y-0.5 rotate-45 bg-(--sim-rule)" />
                  <span class="text-balance">{{ member.name }}</span>
                  <span class="ml-auto shrink-0 text-sm text-(--sim-muted)">{{
                    member.gift ?? t('app.about.sponsor.spina')
                  }}</span>
                </li>
              </ul>
            </div>
          </template>
          <div v-else class="space-y-3 leading-relaxed">
            <p v-for="index in 3" :key="index">{{ t(`app.about.words.contents.${index - 1}`) }}</p>
          </div>
        </section>
        <footer
          class="mt-7 border-t border-(--sim-line) pt-5 text-center text-sm leading-relaxed text-(--sim-muted)"
        >
          <i18n-t keypath="app.about.disclaimer" tag="p" scope="global">
            <template #link>
              <a
                class="text-(--home-heading) underline underline-offset-4"
                href="https://asobimo.com/"
                target="_blank"
                rel="noopener noreferrer"
              >
                アソビモ株式会社（ASOBIMO,Inc.）
              </a>
            </template>
          </i18n-t>
          <div class="mt-3 flex items-center justify-center gap-2">
            <router-link class="sim-action" :to="{ name: AppRouteNames.Home }">
              <cy-icon icon="lucide:house" width="18px" />
              {{ t('app.page-title.home') }}
            </router-link>
            <AppNightModeToggle v-if="storageAvailable" compact />
          </div>
        </footer>
      </div>
    </CourtyardPaper>
  </CourtyardLayout>
</template>
