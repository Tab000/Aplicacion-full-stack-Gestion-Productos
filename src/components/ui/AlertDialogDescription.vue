<template>
  <p
    :class="cn('text-muted-foreground text-sm', className)"
    data-slot="alert-dialog-description"
  >
    <slot />
  </p>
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

