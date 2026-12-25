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
      <input :id="inputId" v-model="innerValue" type="text" class="pr-3" />
    </div>
  </PaperInputBase>
</template>
