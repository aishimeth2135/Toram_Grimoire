<script lang="ts" setup>
import PaperInputBase from './paper-input-base.vue'

interface Props {
  title: string
}

defineProps<Props>()

const innerValue = defineModel<string>('value', { required: true })
</script>

<template>
  <PaperInputBase v-slot="{ inputId }" :title="title">
    <div class="w-full" @click.stop>
      <input
        :id="inputId"
        v-model="innerValue"
        type="text"
        class="min-h-[42px] w-full bg-transparent! pr-3 text-(--sim-ink)"
      />
    </div>
  </PaperInputBase>
</template>
