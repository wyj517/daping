<template>
  <div ref="wrapRef" class="virtual-list" @scroll="onScroll">
    <div class="virtual-list__phantom" :style="{ height: `${totalHeight}px` }" />
    <div class="virtual-list__content" :style="{ transform: `translateY(${offset}px)` }">
      <div
        v-for="item in visibleItems"
        :key="getKey(item)"
        class="virtual-list__item"
        :style="{ height: `${itemHeight}px` }"
      >
        <slot :item="item" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts" generic="T">
import { computed, ref } from 'vue'
import { useThrottle } from '@/composables/useThrottle'

const props = defineProps<{
  items: T[]
  itemHeight: number
  buffer?: number
  getKey: (item: T) => string | number
}>()

const emit = defineEmits<{
  nearBottom: []
}>()

const wrapRef = ref<HTMLDivElement>()
const scrollTop = ref(0)

const totalHeight = computed(() => props.items.length * props.itemHeight)
const visibleCount = computed(() => {
  const height = wrapRef.value?.clientHeight ?? 600
  return Math.ceil(height / props.itemHeight) + (props.buffer ?? 6)
})
const startIndex = computed(() => Math.max(0, Math.floor(scrollTop.value / props.itemHeight) - 2))
const endIndex = computed(() => Math.min(props.items.length, startIndex.value + visibleCount.value))
const offset = computed(() => startIndex.value * props.itemHeight)
const visibleItems = computed(() => props.items.slice(startIndex.value, endIndex.value))

const onScroll = useThrottle((event: Event) => {
  const target = event.target as HTMLDivElement
  scrollTop.value = target.scrollTop
  if (target.scrollTop + target.clientHeight > target.scrollHeight - 120) {
    emit('nearBottom')
  }
}, 16)
</script>

<style scoped>
.virtual-list {
  position: relative;
  height: 640px;
  overflow: auto;
  border: 1px solid var(--border-color);
  border-radius: 8px;
  background: var(--panel-bg);
}

.virtual-list__phantom {
  width: 1px;
  opacity: 0;
}

.virtual-list__content {
  position: absolute;
  top: 0;
  right: 0;
  left: 0;
}

.virtual-list__item {
  box-sizing: border-box;
  border-bottom: 1px solid var(--border-color);
}
</style>
