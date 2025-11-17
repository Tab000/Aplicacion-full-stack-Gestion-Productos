<template>
  <div
    :class="cn('grid w-full gap-4', className)"
    data-slot="alert-dialog-content"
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

