<script setup>
import { computed } from 'vue'
import { MAX_RATING } from '@/constants'
import { useTitleMeta } from '@/composables/useTitleMeta'

const props = defineProps({
  // null — произведение ещё не оценено
  rating: { type: Number, default: null },
})

const { ratingColor } = useTitleMeta()
const hasRating = computed(() => typeof props.rating === 'number')
</script>

<template>
  <!-- тот же q-badge и те же отступы, что у StatusBadge, — бейджи одной высоты -->
  <q-badge :color="ratingColor(rating)" text-color="white" class="title-badge">
    <q-icon name="star" size="14px" class="q-mr-xs" />
    {{ hasRating ? `${rating}/${MAX_RATING}` : 'нет оценки' }}
  </q-badge>
</template>
