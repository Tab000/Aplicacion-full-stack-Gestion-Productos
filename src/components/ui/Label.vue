<template>
  <label
    :for="htmlFor"
    :class="cn(
      'flex items-center gap-2 text-sm leading-none font-medium select-none group-data-[disabled=true]:pointer-events-none group-data-[disabled=true]:opacity-50 peer-disabled:cursor-not-allowed peer-disabled:opacity-50',
      className
    )"
    data-slot="label"
    v-bind="$attrs"
  >
    <slot />
  </label>
</template>

<script setup lang="ts">
import { cn } from '@/lib/utils'

interface Props {
  htmlFor?: string
  className?: string
}

withDefaults(defineProps<Props>(), {
  htmlFor: undefined,
  className: '',
})
</script>

