<template>
  <AppLayoutMain>
    <section class="space-y-4 px-3">
      <div
        v-for="column in columns"
        :key="column.id"
        class="cy--about-column hover:border-primary-30 flex overflow-x-auto rounded-md border-2 border-transparent bg-white p-4 duration-200"
      >
        <router-link
          v-if="column.id === 'author'"
          v-slot="{ navigate }"
          :to="{ name: AppRouteNames.Bubble, params: { iconName: 'potum' } }"
          custom
        >
          <div class="mb-4 mr-3 shrink-0 rounded-full" @click="navigate">
            <div class="text-primary-70 px-4">
              {{ t(column.titleKey) }}
            </div>
            <div class="bg-primary-30 mt-0.5 h-1 rounded-full" />
          </div>
        </router-link>
        <div v-else class="mb-4 mr-3 shrink-0 rounded-full">
          <div class="text-primary-70 px-4">
            {{ t(column.titleKey) }}
          </div>
          <div class="bg-primary-30 mt-0.5 h-1 rounded-full" />
        </div>
        <div class="pl-4 pr-2 pt-2">
          <template v-if="column.id === 'partnership'">
            <div class="relative w-96 rounded-b-lg shadow-lg">
              <div
                class="h-28 bg-cover bg-center bg-no-repeat"
                :style="{
                  backgroundImage: discordGroupData.splashUrl
                    ? `url('${discordGroupData.splashUrl}')`
                    : '',
                }"
              />
              <cy-icon icon="mdi:discord" class="absolute right-2 top-2" width="2rem" />
              <div class="bg-primary-20 flex w-full items-center rounded-b-lg px-4 py-2.5">
                <div class="overflow-hidden rounded-sm">
                  <img :src="discordGroupData.iconUrl" alt="#" width="50" height="50" />
                </div>
                <div class="pl-4">
                  <div class="text-primary-90 text-xl">Toram's Pelulu</div>
                  <div class="text-fuchsia-80 flex items-center text-sm">
                    <cy-icon class="mr-1 text-fuchsia-50" icon="lucide:user-round" small />
                    {{ discordGroupData.memberNumbers }}
                  </div>
                </div>
                <a href="https://discord.com/invite/FKG6RVT975" target="_blank" class="ml-auto">
                  <cy-button-action>
                    {{ t('app.about.partnership.join') }}
                  </cy-button-action>
                </a>
              </div>
            </div>
          </template>
          <template v-else>
            <div class="text-gray-60 mb-6 text-sm">
              <div>{{ t(column.subtitleKey) }}</div>
            </div>
            <div class="space-y-2 pb-2">
              <div v-for="(item, index) in column.list" :key="item.titleKey ?? index">
                <div v-if="item.titleKey" class="text-primary-50 text-sm">
                  {{ t(item.titleKey) }}
                </div>
                <div class="py-2 pl-4">
                  <template
                    v-for="value in item.list"
                    :key="typeof value === 'object' ? `${value.main}|${value.sub}` : value"
                  >
                    <template v-if="typeof value === 'string' && value.startsWith('@')">
                      <div v-if="value === '@line'" class="my-2.5" />
                    </template>
                    <span
                      v-else
                      class="relative inline-flex pl-4 pr-3"
                      :class="
                        typeof value === 'string' && value.endsWith('@hide')
                          ? 'opacity-0 hover:opacity-100 hover:delay-500 hover:duration-150'
                          : ''
                      "
                    >
                      <div class="bg-primary-30 absolute left-0 top-1 size-2 rounded-full" />
                      <span v-if="typeof value === 'string'">
                        {{ value.endsWith('@hide') ? value.slice(0, -5) : value }}
                      </span>
                      <span v-else class="inline-flex flex-wrap items-center">
                        <span>{{ value.main }}</span>
                        <span class="text-blue-40 ml-2 text-sm">
                          {{ value.sub }}
                        </span>
                      </span>
                    </span>
                  </template>
                </div>
              </div>
            </div>
          </template>
          <div v-if="column.id === 'author'" class="mt-3 flex flex-col space-y-2 px-3">
            <div>
              <a
                href="https://github.com/aishimeth2135/Toram_Grimoire"
                target="_blank"
                class="text-cyan-60 inline-flex items-center opacity-75 duration-150 hover:opacity-100"
              >
                <cy-icon icon="mdi:github" width="2rem" class="text-cyan-60 mr-2.5" />
                {{ t('app.about.author.github-message') }}
                <span
                  class="border-cyan-60/50 gap-icon-tight ml-3 inline-flex items-center rounded-full border-2 py-0.5 pl-2 pr-4"
                >
                  <cy-icon icon="lucide:star" width="1.375rem" class="text-cyan-60" />
                  Star
                </span>
              </a>
            </div>
            <div class="flex flex-wrap items-center gap-4 px-1.5">
              <div class="gap-icon text-primary-30 flex items-center text-sm">
                <cy-icon icon="lucide:coffee" />
                小額贊助平台
              </div>
              <a
                href="https://buymeacoffee.com/cyteria"
                target="_blank"
                class="bg-primary-50 hover:bg-primary-70 rounded-full py-2 pl-3 pr-3.5 text-sm text-white duration-300"
              >
                ☕ Buy Me A Coffee
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
    <section class="px-5 pb-12 pt-5">
      <i18n-t keypath="app.about.disclaimer" tag="div" class="content" scope="global">
        <template #link>
          <a class="text-primary-50 underline" href="https://asobimo.com/" target="_blank">
            アソビモ株式会社（ASOBIMO,Inc.）
          </a>
        </template>
      </i18n-t>
    </section>
  </AppLayoutMain>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'

import AppLayoutMain from '@/components/app-layout/app-layout-main.vue'
import { AppRouteNames } from '@/router/enums'

defineOptions({
  name: 'AppAbout',
})

const { t } = useI18n()

type ColumnId = 'author' | 'team' | 'partnership' | 'sponsor' | 'words'

type AboutColumn = {
  [Id in ColumnId]: {
    id: Id
    titleKey: `app.about.${Id}.title`
    subtitleKey: Id extends 'partnership' ? null : `app.about.${Id}.sub-title`
    list: {
      titleKey: Id extends 'words' ? null : `app.about.${Id}.${string}`
      list: (string | { main: string; sub: string })[]
    }[]
  }
}[ColumnId]

const columns: AboutColumn[] = [
  {
    id: 'author',
    titleKey: 'app.about.author.title',
    subtitleKey: 'app.about.author.sub-title',
    list: [
      {
        titleKey: 'app.about.author.toram-id',
        list: ['Cyteria'],
      },
      {
        titleKey: 'app.about.author.grimoire-email',
        list: ['Cyteria.Grimoire@gmail.com'],
      },
    ],
  },
  {
    id: 'team',
    titleKey: 'app.about.team.title',
    subtitleKey: 'app.about.team.sub-title',
    list: [
      {
        titleKey: 'app.about.team.main',
        list: ['緋月音', '輕沂@hide'],
      },
      {
        titleKey: 'app.about.team.skill-data',
        list: ["(Discord) Phantom's Library"],
      },
      {
        titleKey: 'app.about.team.equipment-data',
        list: ['真白', '萌月'],
      },
    ],
  },
  {
    id: 'partnership',
    titleKey: 'app.about.partnership.title',
    subtitleKey: null,
    list: [],
  },
  {
    id: 'sponsor',
    titleKey: 'app.about.sponsor.title',
    subtitleKey: 'app.about.sponsor.sub-title',
    list: [
      {
        titleKey: 'app.about.sponsor.group',
        list: [
          {
            main: '藤邸',
            sub: t('app.about.sponsor.spina'),
          },
          '@line',
          {
            main: '曼珠沙華',
            sub: t('app.about.sponsor.spina'),
          },
          '@line',
          {
            main: '被世人遺忘的角落',
            sub: t('app.about.sponsor.spina'),
          },
          '@line',
          {
            main: '奇鴉譜月',
            sub: t('app.about.sponsor.spina'),
          },
          '@line',
          {
            main: '地下酒吧',
            sub: t('app.about.sponsor.spina'),
          },
        ],
      },
      {
        titleKey: 'app.about.sponsor.personal',
        list: [
          {
            main: '繆絢ゞ',
            sub: t('app.about.sponsor.spina'),
          },
          {
            main: '憂子迷',
            sub: t('app.about.sponsor.spina'),
          },
          {
            main: 'Miriam魚蔥',
            sub: t('app.about.sponsor.spina'),
          },
          '@line',
          {
            main: '溫柔善良大方得體的匿名者',
            sub: '單手劍穿孔0~2',
          },
          '@line',
          {
            main: '律',
            sub: t('app.about.sponsor.spina'),
          },
          '@line',
          {
            main: '曄痕/櫻雨痕',
            sub: t('app.about.sponsor.spina'),
          },
          {
            main: '夜神散華 禮彌/（曄之妹）',
            sub: t('app.about.sponsor.spina'),
          },
          '@line',
          {
            main: '✩cuxin',
            sub: t('app.about.sponsor.spina'),
          },
          {
            main: '紺野木綿季、優紀',
            sub: t('app.about.sponsor.spina'),
          },
          '@line',
          {
            main: '梦月姬D、moon',
            sub: t('app.about.sponsor.spina'),
          },
        ],
      },
    ],
  },
  {
    id: 'words',
    titleKey: 'app.about.words.title',
    subtitleKey: 'app.about.words.sub-title',
    list: [
      {
        titleKey: null,
        list: [t('app.about.words.contents.0')],
      },
      {
        titleKey: null,
        list: [t('app.about.words.contents.1')],
      },
      {
        titleKey: null,
        list: [t('app.about.words.contents.2')],
      },
    ],
  },
]

const discordGroupData = ref({
  name: "Toram's Pelulu",
  memberNumbers: '',
  iconUrl: '#',
  splashUrl: '#',
  loaded: false,
})

const fetchDiscordData = async () => {
  try {
    const res = await fetch('https://discord.com/api/v9/invites/FKG6RVT975?with_counts=true')
    const data = await res.json()
    const guild = data.guild
    discordGroupData.value = {
      name: guild.name,
      memberNumbers: data.approximate_member_count + '',
      iconUrl: `https://cdn.discordapp.com/icons/${guild.id}/${guild.icon}.webp?size=64`,
      splashUrl: guild.splash
        ? `https://cdn.discordapp.com/splashes/${guild.id}/${guild.splash}.jpg?size=512`
        : '',
      loaded: true,
    }
  } catch (_error) {
    //
  }
}
fetchDiscordData()
</script>

<style>
.cy--about-column {
  @media screen and (max-width: 50rem) {
    flex-wrap: wrap;
  }
}
</style>
