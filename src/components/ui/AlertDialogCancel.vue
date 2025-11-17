<template>
  <Button
    variant="outline"
    :class="cn(className)"
    @click="$emit('click')"
  >
    <slot />
  </Button>
</template>

<script setup lang="ts">
import Button from './Button.vue'
import { cn } from '@/lib/utils'

interface Props {
  className?: string
}

withDefaults(defineProps<Props>(), {
  className: '',
})

defineEmits<{
  click: []
}>()
</script>

