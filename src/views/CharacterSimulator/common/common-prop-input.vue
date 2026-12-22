<script lang="ts" setup>
import CommonPropInputBase from './common-prop-input-base.vue'

interface Props {
  title: string
}

defineProps<Props>()

const innerValue = defineModel<string>('value', { required: true })
</script>

<template>
  <CommonPropInputBase v-slot="{ inputId, setInputFocus }" :title="title">
    <div class="w-full" @click.stop>
      <input
        :id="inputId"
        v-model="innerValue"
        type="text"
        class="min-h-[42px] w-full bg-transparent! pr-3 text-(--sim-ink)"
        @focus="setInputFocus(true)"
        @blur="setInputFocus(false)"
      />
    </div>
  </CommonPropInputBase>
</template>
