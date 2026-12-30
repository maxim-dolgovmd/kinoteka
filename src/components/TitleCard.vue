<script setup>
import TitlePoster from './TitlePoster.vue'
import StatusBadge from './StatusBadge.vue'
import RatingBadge from './RatingBadge.vue'
import { useTitleMeta } from '@/composables/useTitleMeta'

// Карточка только показывает данные и сообщает родителю о действиях —
// сама ничего не меняет (данные меняет store через родительскую страницу)
defineProps({
  title: { type: Object, required: true },
  dense: { type: Boolean, default: false },
  locked: { type: Boolean, default: false }, // идёт запрос — кнопки изменения недоступны
  hideActions: { type: Boolean, default: false },
})

const emit = defineEmits(['open', 'edit', 'remove', 'toggle-favorite'])

const { typeLabel, seasonsLabel } = useTitleMeta()
</script>

<template>
  <q-card flat bordered class="title-card column full-height">
    <TitlePoster
      :title="title.title"
      :type="title.type"
      :genre="title.genre"
      :height="dense ? '90px' : '130px'"
      class="cursor-pointer"
      @click="emit('open', title)"
    />

    <q-card-section class="col column no-wrap q-pb-xs">
      <div class="row items-start no-wrap q-gutter-x-sm">
        <div class="col">
          <div class="text-subtitle1 text-weight-medium ellipsis-2-lines">{{ title.title }}</div>
          <div class="text-caption text-grey-7">
            {{ typeLabel(title.type) }} · {{ title.genre }} · {{ title.year }}
            <template v-if="title.type === 'series'"> · {{ seasonsLabel(title.seasons) }}</template>
          </div>
        </div>
        <q-btn
          flat
          round
          dense
          :icon="title.favorite ? 'favorite' : 'favorite_border'"
          :color="title.favorite ? 'pink' : 'grey-6'"
          :disable="locked"
          :aria-label="title.favorite ? 'Убрать из избранного' : 'В избранное'"
          @click="emit('toggle-favorite', title)"
        />
      </div>
      <!-- margin-top: auto прижимает бейджи к низу — в соседних карточках они на одной линии -->
      <div class="row items-center no-wrap q-pt-sm badge-row" style="margin-top: auto">
        <StatusBadge :status="title.status" />
        <RatingBadge v-if="!dense || title.rating !== null" :rating="title.rating" />
      </div>
    </q-card-section>

    <q-card-actions v-if="!hideActions" align="right" class="q-pt-none">
      <q-btn flat dense no-caps color="primary" label="Подробнее" @click="emit('open', title)" />
      <q-btn flat dense round icon="edit" :disable="locked" aria-label="Изменить" @click="emit('edit', title)" />
      <q-btn
        flat
        dense
        round
        icon="delete"
        color="negative"
        :disable="locked"
        aria-label="Удалить"
        @click="emit('remove', title)"
      />
    </q-card-actions>
  </q-card>
</template>
