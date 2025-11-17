<template>
  <Dialog
    :model-value="modelValue"
    :show-close-button="false"
    @update:model-value="handleUpdate"
  >
    <AlertDialogContent>
      <slot />
    </AlertDialogContent>
  </Dialog>
</template>

<script setup lang="ts">
import Dialog from './Dialog.vue'
import AlertDialogContent from './AlertDialogContent.vue'

interface Props {
  modelValue: boolean
}

const props = defineProps<Props>()

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
}>()

const handleUpdate = (value: boolean) => {
  emit('update:modelValue', value)
}
</script>

