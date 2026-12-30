<script setup>
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { storeToRefs } from 'pinia'
import { useRoute, useRouter } from 'vue-router'
import { useTitlesStore } from '@/stores/titles'
import { useTitleMeta } from '@/composables/useTitleMeta'
import { useTitleActions } from '@/composables/useTitleActions'
import TitlePoster from '@/components/TitlePoster.vue'
import StatusBadge from '@/components/StatusBadge.vue'
import RatingBadge from '@/components/RatingBadge.vue'
import TitleDialog from '@/components/TitleDialog.vue'

const props = defineProps({
  // приходит из маршрута 
  id: { type: Number, required: true },
})

const route = useRoute()
const router = useRouter()
const store = useTitlesStore()
const { titles, loaded, loading, saving, busy } = storeToRefs(store)

const { typeLabel, typeIcon, statusLabel, formatDate, seasonsLabel } = useTitleMeta()
const { dialogOpen, editing, openEdit, save, confirmDelete, toggleFavorite } = useTitleActions()

const title = computed(() => store.getById(props.id))

/* ---------- вкладки ↔ ?tab= ---------- */
const TABS = ['info', 'about', 'similar']
const tab = computed({
  get: () => (TABS.includes(route.query.tab) ? route.query.tab : 'info'),
  set: (value) => router.replace({ query: { ...route.query, tab: value === 'info' ? undefined : value } }),
})

const infoRows = computed(() => {
  const t = title.value
  const rows = [
    { label: 'Тип', value: typeLabel(t.type), icon: typeIcon(t.type) },
    { label: 'Жанр', value: t.genre, icon: 'category' },
    { label: 'Год выхода', value: t.year, icon: 'calendar_today' },
    { label: t.type === 'series' ? 'Шоураннер / режиссёр' : 'Режиссёр', value: t.director, icon: 'person' },
  ]
  if (t.type === 'series') rows.push({ label: 'Сезонов', value: seasonsLabel(t.seasons), icon: 'layers' })
  rows.push({ label: 'Статус', value: statusLabel(t.status), icon: 'flag' })
  if (t.status === 'watched') rows.push({ label: 'Дата просмотра', value: formatDate(t.watchedAt), icon: 'event' })
  return rows
})

// похожие: тот же жанр или тот же режиссёр
const similar = computed(() => {
  const t = title.value
  if (!t) return []
  return titles.value.filter((x) => x.id !== t.id && (x.genre === t.genre || x.director === t.director))
})

/* ---------- предыдущее / следующее ---------- */
const ordered = computed(() => [...titles.value].sort((a, b) => a.title.localeCompare(b.title, 'ru')))
const index = computed(() => ordered.value.findIndex((t) => t.id === props.id))
const prev = computed(() => (index.value > 0 ? ordered.value[index.value - 1] : null))
const next = computed(() => (index.value >= 0 ? ordered.value[index.value + 1] ?? null : null))

function go(target) {
  if (target) router.push({ name: 'title', params: { id: target.id }, query: route.query })
}

// после удаления не показываем «не найдено», а сразу уходим в каталог
const leaving = ref(false)

async function onRemove() {
  leaving.value = true
  const ok = await confirmDelete(title.value)
  if (ok) router.replace({ name: 'catalog' }) // программная навигация
  else leaving.value = false
}

/* ---------- редирект, если записи нет ---------- */
const countdown = ref(3)
let timer = null

function stopTimer() {
  clearInterval(timer)
  timer = null
}

watch(
  () => loaded.value && !title.value && !busy.value && !leaving.value,
  (notFound) => {
    stopTimer()
    if (!notFound) return
    countdown.value = 3
    timer = setInterval(() => {
      countdown.value--
      if (countdown.value <= 0) {
        stopTimer()
        router.replace({ name: 'catalog' })
      }
    }, 1000)
  },
  { immediate: true }
)

onBeforeUnmount(stopTimer)
</script>

<template>
  <q-page padding>
    <div class="page-container">
      <q-breadcrumbs class="q-mb-md text-grey-7">
        <q-breadcrumbs-el label="Каталог" icon="video_library" :to="{ name: 'catalog' }" />
        <q-breadcrumbs-el :label="title?.title ?? `#${id}`" />
      </q-breadcrumbs>

      <q-skeleton v-if="!loaded && loading" height="320px" />

      <q-card v-else-if="!loaded" flat bordered class="text-center q-pa-xl">
        <q-icon name="cloud_off" size="48px" color="grey-6" />
        <div class="text-subtitle1 q-mt-sm">Данные ещё не загружены</div>
        <q-btn class="q-mt-md" color="primary" icon="refresh" label="Повторить" :loading="loading" @click="store.loadTitles()" />
      </q-card>

      <!-- такого id нет: сообщаем и через 3 секунды уводим в каталог -->
      <div v-else-if="!title && leaving" />
      <q-card v-else-if="!title" flat bordered class="text-center q-pa-xl">
        <q-icon name="search_off" size="56px" color="grey-6" />
        <div class="text-h6 q-mt-sm">Произведение №{{ id }} не найдено</div>
        <div class="text-caption text-grey-7">Возвращаемся в каталог через {{ countdown }} с…</div>
        <q-btn class="q-mt-md" color="primary" flat label="Перейти сейчас" @click="router.replace({ name: 'catalog' })" />
      </q-card>

      <div v-else class="row q-col-gutter-lg">
        <!-- обложка и действия -->
        <div class="col-12 col-md-4">
          <q-card flat bordered>
            <TitlePoster :title="title.title" :type="title.type" :genre="title.genre" height="220px" icon-size="88px" />
            <q-card-section class="row items-center justify-center badge-row">
              <StatusBadge :status="title.status" />
              <RatingBadge :rating="title.rating" />
            </q-card-section>
            <q-separator />
            <q-card-actions class="q-pa-md column q-gutter-sm items-stretch">
              <q-btn
                unelevated
                :color="title.favorite ? 'pink' : 'grey-7'"
                :icon="title.favorite ? 'favorite' : 'favorite_border'"
                :label="title.favorite ? 'В избранном' : 'В избранное'"
                :loading="saving"
                :disable="busy"
                @click="toggleFavorite(title)"
              />
              <q-btn outline color="primary" icon="edit" label="Изменить" :disable="busy" @click="openEdit(title)" />
              <q-btn flat color="negative" icon="delete" label="Удалить" :disable="busy" @click="onRemove" />
            </q-card-actions>
          </q-card>
        </div>

        <!-- вкладки, активная хранится в ?tab= -->
        <div class="col-12 col-md-8">
          <div class="text-h4 text-weight-medium">{{ title.title }}</div>
          <div class="text-subtitle1 text-grey-7 q-mb-md">
            {{ typeLabel(title.type) }} · {{ title.genre }} · {{ title.year }}
          </div>

          <q-card flat bordered>
            <q-tabs v-model="tab" align="justify" active-color="primary" indicator-color="primary" narrow-indicator dense>
              <q-tab name="info" icon="info" label="Информация" />
              <q-tab name="about" icon="notes" label="Описание" />
              <q-tab name="similar" icon="auto_awesome" :label="`Похожие (${similar.length})`" />
            </q-tabs>
            <q-separator />

            <q-tab-panels v-model="tab" animated>
              <q-tab-panel name="info">
                <q-list>
                  <q-item v-for="row in infoRows" :key="row.label">
                    <q-item-section avatar><q-icon :name="row.icon" color="primary" /></q-item-section>
                    <q-item-section>
                      <q-item-label caption>{{ row.label }}</q-item-label>
                      <q-item-label>{{ row.value }}</q-item-label>
                    </q-item-section>
                  </q-item>
                </q-list>
              </q-tab-panel>

              <q-tab-panel name="about">
                <p v-if="title.description" class="text-body1" style="white-space: pre-line">{{ title.description }}</p>
                <div v-else class="text-grey-7">
                  Описания пока нет.
                  <q-btn flat dense no-caps color="primary" label="Добавить" @click="openEdit(title)" />
                </div>
              </q-tab-panel>

              <q-tab-panel name="similar">
                <q-list v-if="similar.length" separator>
                  <q-item v-for="s in similar" :key="s.id" clickable :to="{ name: 'title', params: { id: s.id } }">
                    <q-item-section avatar><q-icon :name="typeIcon(s.type)" /></q-item-section>
                    <q-item-section>
                      <q-item-label>{{ s.title }}</q-item-label>
                      <q-item-label caption>{{ s.year }} · {{ s.director }}</q-item-label>
                    </q-item-section>
                    <q-item-section side><StatusBadge :status="s.status" /></q-item-section>
                  </q-item>
                </q-list>
                <div v-else class="text-grey-7">В каталоге нет других произведений этого жанра или режиссёра.</div>
              </q-tab-panel>
            </q-tab-panels>
          </q-card>

          <!-- навигация по каталогу (в порядке названий) -->
          <div class="row q-mt-md q-col-gutter-sm">
            <div class="col-6">
              <q-btn
                outline
                no-caps
                class="full-width"
                icon="chevron_left"
                :label="prev ? prev.title : 'Начало'"
                :disable="!prev"
                @click="go(prev)"
              />
            </div>
            <div class="col-6">
              <q-btn
                outline
                no-caps
                class="full-width"
                icon-right="chevron_right"
                :label="next ? next.title : 'Конец'"
                :disable="!next"
                @click="go(next)"
              />
            </div>
          </div>
        </div>
      </div>
    </div>

    <TitleDialog v-model="dialogOpen" :title="editing" :saving="saving" @save="save" />
  </q-page>
</template>
