<template>
  <div ref="selectRef" class="relative">
    <button
      :class="cn(
        'border-input data-[placeholder]:text-muted-foreground [&_svg:not([class*=\'text-\'])]:text-muted-foreground focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive dark:bg-input/30 dark:hover:bg-input/50 flex w-full items-center justify-between gap-2 rounded-md border bg-transparent px-3 py-2 text-sm whitespace-nowrap shadow-xs transition-[color,box-shadow] outline-none focus-visible:ring-[3px] disabled:cursor-not-allowed disabled:opacity-50 h-9',
        className
      )"
      @click="isOpen = !isOpen"
      type="button"
    >
      <span v-if="selectedLabel">{{ selectedLabel }}</span>
      <span v-else class="text-muted-foreground">{{ placeholder }}</span>
      <ChevronDownIcon class="size-4 opacity-50" />
    </button>
    
    <Teleport to="body">
      <div
        v-if="isOpen"
        class="fixed inset-0 z-40"
        @click="isOpen = false"
      />
      <div
        v-if="isOpen"
        :class="cn(
          'bg-popover text-popover-foreground fixed z-50 max-h-96 min-w-[8rem] overflow-auto rounded-md border shadow-md',
          className
        )"
        :style="dropdownStyle"
      >
        <div
          v-for="item in items"
          :key="item.value"
          :class="cn(
            'relative flex w-full cursor-default items-center gap-2 rounded-sm py-1.5 pr-8 pl-2 text-sm outline-hidden select-none hover:bg-accent hover:text-accent-foreground',
            modelValue === item.value && 'bg-accent text-accent-foreground'
          )"
          @click="selectItem(item.value)"
        >
          <CheckIcon
            v-if="modelValue === item.value"
            class="absolute right-2 size-4"
          />
          <span>{{ item.label }}</span>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { ref, nextTick, watch, computed } from 'vue'
import { ChevronDownIcon, CheckIcon } from 'lucide-vue-next'
import { cn } from '@/lib/utils'

interface SelectItem {
  value: string
  label: string
}

interface Props {
  modelValue?: string
  items: SelectItem[]
  placeholder?: string
  className?: string
}

const props = withDefaults(defineProps<Props>(), {
  placeholder: 'Selecciona una opción',
  className: '',
})

const emit = defineEmits<{
  'update:modelValue': [value: string]
}>()

const isOpen = ref(false)
const selectRef = ref<HTMLElement | null>(null)
const dropdownStyle = ref<{ top?: string; left?: string; width?: string }>({})

const selectedLabel = computed(() => {
  const item = props.items.find(item => item.value === props.modelValue)
  return item ? item.label : ''
})

const selectItem = (value: string) => {
  emit('update:modelValue', value)
  isOpen.value = false
}

const updateDropdownPosition = () => {
  if (selectRef.value && isOpen.value) {
    const rect = selectRef.value.getBoundingClientRect()
    dropdownStyle.value = {
      top: `${rect.bottom + 4}px`,
      left: `${rect.left}px`,
      width: `${rect.width}px`,
    }
  }
}

watch(isOpen, () => {
  if (isOpen.value) {
    nextTick(() => {
      updateDropdownPosition()
    })
  }
})
</script>

