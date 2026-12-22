<template>
  <div class="flex items-stretch">
    <slot />
    <div class="flex flex-col">
      <div class="mt-auto border-b border-transparent">
        <slot name="append" />
      </div>
    </div>
    <div class="ml-1 grid h-11 w-8 shrink-0 touch-none place-items-center self-end">
      <slot name="end" />
    </div>
  </div>
</template>
