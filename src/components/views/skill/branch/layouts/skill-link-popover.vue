<template>
  <cy-popover
    v-if="currentSkill"
    tag="span"
    class="inline-block max-w-full px-0.5"
    triggers="click hover"
    custom
    popper-content-class="skill-popover paper-theme paper-frame tabular-nums shadow-md"
  >
    <span class="text-primary-80 cursor-pointer underline underline-offset-4">
      {{ currentSkill.name }}
    </span>
    <template #popper>
      <div class="flex flex-wrap items-center gap-x-3 px-3 py-2">
        <SkillTitle :skill="currentSkill" />
        <button v-if="selectSkill" class="paper-action" @click="selectSkill(currentSkill)">
          <cy-icon icon="lucide:locate-fixed" />
          {{ t('skill-query.go-to-skill') }}
        </button>
      </div>
    </template>
  </cy-popover>
  <span v-else class="text-red-70">
    {{ name }}
  </span>
</template>

<script lang="ts" setup>
import { computed, inject } from 'vue'
import { useI18n } from 'vue-i18n'

import Grimoire from '@/shared/Grimoire'

import SkillTitle from './skill-title.vue'

import { SkillEffectNavigationInjectionKey } from '../../injection-keys'

interface Props {
  name: string
}

const props = defineProps<Props>()

const { t } = useI18n()

const currentSkill = computed(() => Grimoire.Skill.skillRoot.findSkillByName(props.name))

const selectSkill = inject(SkillEffectNavigationInjectionKey, null)
</script>
