<script lang="ts" setup>
import { onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()

interface DiscordGroup {
  name: string
  members: number
  iconUrl: string
  splashUrl: string
}

const invite = 'FKG6RVT975'
const group = ref<DiscordGroup | null>(null)

onMounted(async () => {
  try {
    const res = await fetch(`https://discord.com/api/v9/invites/${invite}?with_counts=true`)

    if (!res.ok) {
      return
    }

    const data = await res.json()
    const guild = data.guild
    group.value = {
      name: guild.name,
      members: data.approximate_member_count,
      iconUrl: guild.icon
        ? `https://cdn.discordapp.com/icons/${guild.id}/${guild.icon}.webp?size=64`
        : '',
      splashUrl: guild.splash
        ? `https://cdn.discordapp.com/splashes/${guild.id}/${guild.splash}.jpg?size=512`
        : '',
    }
  } catch {
    // 無法取得社群資訊時仍保留邀請連結。
  }
})
</script>

<template>
  <a
    :href="`https://discord.com/invite/${invite}`"
    target="_blank"
    rel="noopener noreferrer"
    class="group bg-haze hover:bg-adjust mt-4 block overflow-hidden rounded-xl @min-[33.75rem]:flex"
  >
    <img
      v-if="group?.splashUrl"
      :src="group.splashUrl"
      alt=""
      class="no-container:h-28 h-[clamp(6rem,30cqw,10rem)] w-full object-cover @min-[33.75rem]:h-28 @min-[33.75rem]:w-1/3"
      @error="group.splashUrl = ''"
    />
    <div class="flex grow items-center gap-3 p-3 @min-[27.5rem]:px-5">
      <img
        v-if="group?.iconUrl"
        :src="group.iconUrl"
        alt=""
        width="44"
        height="44"
        class="shrink-0 rounded-xl"
        @error="group.iconUrl = ''"
      />
      <cy-icon v-else icon="mdi:discord" width="2.25rem" class="shrink-0 text-(--home-icon)" />
      <div>
        <div>{{ group?.name ?? "Toram's Pelulu" }}</div>
        <div class="text-muted flex flex-wrap items-center gap-1.5 text-sm">
          Discord
          <template v-if="group?.members">
            <cy-icon icon="lucide:users-round" width="0.9375rem" />
            {{ group.members }}
          </template>
        </div>
      </div>
      <span
        class="ml-auto flex shrink-0 items-center gap-1 text-sm text-(--home-heading) group-hover:underline"
      >
        {{ t('app.about.partnership.join') }}
        <cy-icon icon="lucide:arrow-up-right" width="1.0625rem" class="text-(--home-icon)" />
      </span>
    </div>
  </a>
</template>
