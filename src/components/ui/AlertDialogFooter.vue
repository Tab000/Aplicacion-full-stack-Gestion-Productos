<template>
  <div
    :class="cn(
      'flex flex-col-reverse gap-2 sm:flex-row sm:justify-end',
      className
    )"
    data-slot="alert-dialog-footer"
  >
    <slot />
  </div>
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

