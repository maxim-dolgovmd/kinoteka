<script setup>
import { computed } from 'vue'
import { useTitleMeta } from '@/composables/useTitleMeta'

// «Обложка» без картинок: цвет зависит от жанра, буква — от названия
const props = defineProps({
  title: { type: String, required: true },
  type: { type: String, required: true },
  genre: { type: String, default: '' },
  height: { type: String, default: '140px' },
  iconSize: { type: String, default: '56px' },
})

const PALETTE = ['indigo-7', 'deep-purple-6', 'teal-7', 'blue-grey-7', 'brown-6', 'pink-7', 'cyan-8', 'deep-orange-7', 'green-8']

const { typeIcon } = useTitleMeta()

const color = computed(() => {
  let hash = 0
  for (const ch of props.genre) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0
  return PALETTE[hash % PALETTE.length]
})

const letter = computed(() => props.title.trim().charAt(0).toUpperCase() || '?')
</script>

<template>
  <div class="poster flex flex-center text-white" :class="`bg-${color}`" :style="{ height }">
    <q-icon :name="typeIcon(type)" :size="iconSize" class="poster__icon" />
    <div class="poster__letter">{{ letter }}</div>
  </div>
</template>

<style scoped>
.poster {
  position: relative;
  overflow: hidden;
  border-radius: inherit;
}
.poster__icon {
  opacity: 0.9;
}
.poster__letter {
  position: absolute;
  right: 12px;
  bottom: -18px;
  font-size: 96px;
  font-weight: 700;
  line-height: 1;
  opacity: 0.18;
}
</style>
