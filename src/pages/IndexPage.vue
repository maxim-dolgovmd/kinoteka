<script setup>
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useTitlesStore } from '@/stores/titles'
import { useTitleMeta } from '@/composables/useTitleMeta'
import { useTitleActions } from '@/composables/useTitleActions'
import StatCard from '@/components/StatCard.vue'
import RatingBadge from '@/components/RatingBadge.vue'
import TitleDialog from '@/components/TitleDialog.vue'

const router = useRouter()
const auth = useAuthStore()
const store = useTitlesStore()
const {
  titles,
  loaded,
  loading,
  saving,
  busy,
  total,
  moviesCount,
  seriesCount,
  watchedCount,
  averageRating,
  watchingNow,
  topRated,
  genreStats,
} = storeToRefs(store)

const { typeLabel, typeIcon, seasonsLabel } = useTitleMeta()
const { dialogOpen, editing, openAdd, save } = useTitleActions()

const stats = computed(() => [
  { label: 'Всего в каталоге', value: total.value, icon: 'video_library', color: 'primary', to: { name: 'catalog' } },
  { label: 'Фильмов / сериалов', value: `${moviesCount.value} / ${seriesCount.value}`, icon: 'theaters', color: 'deep-purple' },
  { label: 'Просмотрено', value: watchedCount.value, icon: 'check_circle', color: 'positive' },
  { label: 'Средняя оценка', value: averageRating.value || '—', icon: 'star', color: 'amber-9' },
])

const maxGenreCount = computed(() => Math.max(1, ...genreStats.value.map((g) => g.count)))

// после добавления программно переходим на страницу нового произведения
async function onSave(data) {
  const before = new Set(titles.value.map((t) => t.id))
  const ok = await save(data)
  if (!ok) return
  const created = titles.value.find((t) => !before.has(t.id))
  if (created) router.push({ name: 'title', params: { id: created.id } })
}
</script>

<template>
  <q-page padding>
    <div class="page-container">
      <div class="row items-center q-mb-md">
        <div class="col">
          <div class="text-h5">Привет, {{ auth.displayName }}!</div>
          <div class="text-caption text-grey-7">Сводка по вашему каталогу</div>
        </div>
        <q-btn
          color="primary"
          unelevated
          icon="add"
          :label="$q.screen.gt.xs ? 'Добавить' : undefined"
          aria-label="Добавить"
          :disable="!loaded || busy"
          @click="openAdd()"
        />
      </div>

      <!-- первая загрузка -->
      <div v-if="loading && !loaded" class="row q-col-gutter-md">
        <div v-for="n in 4" :key="n" class="col-12 col-sm-6 col-md-3">
          <q-skeleton height="76px" />
        </div>
        <div class="col-12"><q-skeleton height="220px" /></div>
      </div>

      <q-card v-else-if="!loaded" flat bordered class="text-center q-pa-xl">
        <q-icon name="cloud_off" size="48px" color="grey-6" />
        <div class="text-subtitle1 q-mt-sm">Данные ещё не загружены</div>
        <div class="text-caption text-grey-7">Сервер недоступен. Запустите API и нажмите «Повторить».</div>
        <q-btn class="q-mt-md" color="primary" icon="refresh" label="Повторить" :loading="loading" @click="store.loadTitles()" />
      </q-card>

      <template v-else>
        <!-- статистика: 1 колонка на телефоне, 2 на планшете, 4 на компьютере -->
        <div class="row q-col-gutter-md q-mb-md">
          <div v-for="card in stats" :key="card.label" class="col-12 col-sm-6 col-md-3">
            <StatCard v-bind="card" />
          </div>
        </div>

        <div class="row q-col-gutter-md">
          <div class="col-12 col-md-6">
            <q-card flat bordered class="full-height">
              <q-card-section class="row items-center">
                <div class="text-h6">Сейчас смотрю</div>
                <q-space />
                <q-btn flat dense no-caps color="primary" label="Весь каталог" :to="{ name: 'catalog' }" />
              </q-card-section>
              <q-list separator>
                <q-item v-for="t in watchingNow" :key="t.id" :to="{ name: 'title', params: { id: t.id } }" clickable>
                  <q-item-section avatar>
                    <q-avatar color="warning" text-color="white" :icon="typeIcon(t.type)" />
                  </q-item-section>
                  <q-item-section>
                    <q-item-label>{{ t.title }}</q-item-label>
                    <q-item-label caption>
                      {{ typeLabel(t.type) }} · {{ t.genre }}
                      <template v-if="t.seasons"> · {{ seasonsLabel(t.seasons) }}</template>
                    </q-item-label>
                  </q-item-section>
                  <q-item-section side><q-icon name="chevron_right" /></q-item-section>
                </q-item>
                <q-item v-if="!watchingNow.length">
                  <q-item-section class="text-grey-7">Пока ничего — самое время выбрать что-нибудь из планов.</q-item-section>
                </q-item>
              </q-list>
            </q-card>
          </div>

          <div class="col-12 col-md-6">
            <q-card flat bordered class="full-height">
              <q-card-section><div class="text-h6">Лучшее по моим оценкам</div></q-card-section>
              <q-list separator>
                <q-item v-for="(t, i) in topRated" :key="t.id" :to="{ name: 'title', params: { id: t.id } }" clickable>
                  <q-item-section avatar>
                    <q-avatar :color="i === 0 ? 'amber-8' : 'grey-6'" text-color="white">{{ i + 1 }}</q-avatar>
                  </q-item-section>
                  <q-item-section>
                    <q-item-label>{{ t.title }}</q-item-label>
                    <q-item-label caption>{{ t.year }} · {{ t.director }}</q-item-label>
                  </q-item-section>
                  <q-item-section side><RatingBadge :rating="t.rating" /></q-item-section>
                </q-item>
                <q-item v-if="!topRated.length">
                  <q-item-section class="text-grey-7">Оценок пока нет.</q-item-section>
                </q-item>
              </q-list>
            </q-card>
          </div>

          <div class="col-12">
            <q-card flat bordered>
              <q-card-section><div class="text-h6">Жанры</div></q-card-section>
              <q-card-section class="q-pt-none">
                <div class="row q-col-gutter-md">
                  <div v-for="g in genreStats" :key="g.genre" class="col-12 col-sm-6 col-md-4">
                    <div class="row text-body2 q-mb-xs">
                      <div class="col">{{ g.genre }}</div>
                      <div class="text-grey-7">{{ g.count }}</div>
                    </div>
                    <q-linear-progress :value="g.count / maxGenreCount" color="primary" rounded size="8px" />
                  </div>
                </div>
              </q-card-section>
            </q-card>
          </div>
        </div>
      </template>
    </div>

    <TitleDialog v-model="dialogOpen" :title="editing" :saving="saving" @save="onSave" />
  </q-page>
</template>
