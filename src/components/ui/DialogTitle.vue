<template>
  <h2
    :class="cn('text-lg leading-none font-semibold', className)"
    data-slot="dialog-title"
  >
    <slot />
  </h2>
</template>

<script setup lang="ts">
import { cn } from '@/lib/utils'

interface Props {
  className?: string
}

withDefaults(defineProps<Props>(), {
  className: '',
})
</script>

