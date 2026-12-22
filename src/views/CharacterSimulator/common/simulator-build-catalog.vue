<script lang="ts" setup generic="Item extends { id: string; name: string }">
import { computed, reactive, ref, type VNodeChild } from 'vue'
import { useI18n } from 'vue-i18n'

import PaperChoice from '@/components/ui/form/paper-choice.vue'
import PaperSearch from '@/components/ui/form/paper-search.vue'

interface Group {
  id: string
  name: string
  items: Item[]
}

interface Props {
  groups: Group[]
  selectedItems: { base: Item }[]
  placeholder: string
}
interface Emits {
  (evt: 'toggle', item: Item): void
}
interface Slots {
  detail(context: { item: Item }): VNodeChild
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()
defineSlots<Slots>()

const { t } = useI18n()

const query = ref('')
const expanded = reactive(new Set<string>())

const selectedIds = computed<Set<string>>(
  () => new Set(props.selectedItems.map(item => item.base.id))
)

const results = computed<Group[]>(() => {
  const keyword = query.value.trim().toLowerCase()
  return props.groups
    .map(group => ({
      ...group,
      items: group.items.filter(item => item.name.toLowerCase().includes(keyword)),
    }))
    .filter(group => group.items.length)
})

const toggleDetail = (id: string) => {
  if (expanded.has(id)) {
    expanded.delete(id)
  } else {
    expanded.add(id)
  }
}
</script>

<template>
  <PaperSearch v-model="query" :placeholder="placeholder" />
  <p class="my-2 text-sm text-(--sim-muted)">
    {{ t('character-simulator.workbench.catalog-tips') }}
  </p>
  <div v-if="results.length" class="max-h-[min(60dvh,36rem)] space-y-4 overflow-y-auto">
    <section v-for="group in results" :key="group.id">
      <h3 class="sim-title py-1">{{ group.name }}<span class="sim-rule" /></h3>
      <div
        v-for="item in group.items"
        :key="item.id"
        class="border-b border-(--sim-line) last:border-0"
      >
        <div class="flex items-start">
          <PaperChoice
            class="flex-1"
            align-first-line
            :selected="selectedIds.has(item.id)"
            @click="emit('toggle', item)"
          >
            <span class="min-w-0">{{ item.name }}</span>
            <span
              v-if="selectedIds.has(item.id)"
              class="ml-auto shrink-0 text-sm text-(--sim-positive)"
            >
              {{ t('character-simulator.workbench.added') }}
            </span>
          </PaperChoice>
          <button
            type="button"
            class="sim-action w-11 shrink-0"
            :class="{ active: expanded.has(item.id) }"
            :title="
              expanded.has(item.id)
                ? t('global.collapse')
                : t('character-simulator.workbench.details')
            "
            @click="toggleDetail(item.id)"
          >
            <cy-icon :icon="expanded.has(item.id) ? 'lucide:chevron-up' : 'lucide:chevron-down'" />
          </button>
        </div>
        <div v-if="expanded.has(item.id)" class="pr-2 pb-3 pl-9 text-sm text-(--sim-muted)">
          <slot name="detail" :item="item" />
        </div>
      </div>
    </section>
  </div>
  <div v-else class="py-6 text-center text-(--sim-muted)">
    <p>{{ t('common.tips.search-no-result') }}</p>
    <button v-if="query" type="button" class="sim-action mt-1" @click="query = ''">
      <cy-icon icon="lucide:x" />{{ t('global.clear') }}
    </button>
  </div>
</template>
