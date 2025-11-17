<template>
  <div
    :class="cn('flex flex-col gap-2 text-center sm:text-left', className)"
    data-slot="alert-dialog-header"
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

