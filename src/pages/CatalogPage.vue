<script setup>
import { computed, ref } from 'vue'
import { storeToRefs } from 'pinia'
import { useRouter } from 'vue-router'
import { useQuasar } from 'quasar'
import { useTitlesStore } from '@/stores/titles'
import { STATUS_OPTIONS } from '@/constants'
import { useTitleMeta } from '@/composables/useTitleMeta'
import { useTitleActions } from '@/composables/useTitleActions'
import TitleCard from '@/components/TitleCard.vue'
import TitleDialog from '@/components/TitleDialog.vue'
import StatusBadge from '@/components/StatusBadge.vue'
import RatingBadge from '@/components/RatingBadge.vue'

const $q = useQuasar()
const router = useRouter()
const store = useTitlesStore()
const { titles, total, loading, saving, loaded, busy } = storeToRefs(store)

const { typeLabel, typeIcon, statusLabel, seasonsLabel } = useTitleMeta()
const { dialogOpen, editing, openAdd, openEdit, save, confirmDelete, toggleFavorite } = useTitleActions()

const search = ref('')
const typeFilter = ref('all')
const statusFilter = ref(null)
const selected = ref([])
const pagination = ref({ sortBy: 'title', descending: false, page: 1, rowsPerPage: 10 })

// карточки вместо таблицы на экранах уже md (телефон, планшет)
const isGrid = computed(() => $q.screen.lt.md)
const locked = computed(() => busy.value || !loaded.value)

// пустые оценки при сортировке всегда внизу
const sortRating = (a, b) => (a ?? -1) - (b ?? -1)
const STATUS_ORDER = Object.fromEntries(STATUS_OPTIONS.map((o, i) => [o.value, i]))

const columns = [
  { name: 'title', label: 'Название', field: 'title', align: 'left', sortable: true },
  { name: 'genre', label: 'Жанр', field: 'genre', align: 'left', sortable: true, classes: 'gt-md', headerClasses: 'gt-md' },
  { name: 'year', label: 'Год', field: 'year', align: 'center', sortable: true },
  // на средних экранах жанр и режиссёра прячем (они видны под названием), чтобы таблица помещалась без прокрутки
  { name: 'director', label: 'Режиссёр', field: 'director', align: 'left', sortable: true, classes: 'gt-md', headerClasses: 'gt-md' },
  {
    name: 'status',
    label: 'Статус',
    field: 'status',
    align: 'left',
    sortable: true,
    sort: (a, b) => STATUS_ORDER[a] - STATUS_ORDER[b],
    format: statusLabel,
  },
  { name: 'rating', label: 'Оценка', field: 'rating', align: 'center', sortable: true, sort: sortRating },
  { name: 'actions', label: '', field: 'id', align: 'right' },
]

// фильтр по типу и статусу; текстовый поиск делает сама q-table через :filter
const filteredRows = computed(() =>
  titles.value.filter(
    (t) =>
      (typeFilter.value === 'all' || t.type === typeFilter.value) &&
      (!statusFilter.value || t.status === statusFilter.value)
  )
)

// сколько строк реально видно с учётом и фильтров, и поиска
const visibleCount = computed(() => filterRows(filteredRows.value, search.value).length)

function filterRows(rows, terms) {
  const q = (terms || '').trim().toLowerCase()
  if (!q) return rows
  return rows.filter((t) => [t.title, t.director, t.genre].some((v) => v?.toLowerCase().includes(q)))
}

const noDataLabel = computed(() => {
  if (!loaded.value) return loading.value ? 'Загрузка…' : 'Данные не загружены — проверьте сервер'
  if (!total.value) return 'Каталог пуст — добавьте первый фильм'
  return 'Нет записей с такими фильтрами'
})

function openTitle(row) {
  router.push({ name: 'title', params: { id: row.id } })
}

async function onRemove(row) {
  const ok = await confirmDelete(row)
  if (ok) selected.value = selected.value.filter((s) => s.id !== row.id)
}

async function onRemoveSelected() {
  await confirmDelete(selected.value)
  // убираем из выбора то, что действительно удалилось
  const ids = new Set(titles.value.map((t) => t.id))
  selected.value = selected.value.filter((s) => ids.has(s.id))
}
</script>

<template>
  <q-page padding>
    <div class="page-container">
      <!-- заголовок и действия -->
      <div class="row items-center q-col-gutter-sm q-mb-md">
        <div class="col-12 col-sm">
          <div class="text-h5">Каталог</div>
          <div class="text-caption text-grey-7">
            Показано {{ visibleCount }} из {{ total }}
          </div>
        </div>
        <div class="col-12 col-sm-auto row q-gutter-sm justify-end">
          <q-btn
            v-if="selected.length && !isGrid"
            color="negative"
            outline
            icon="delete_sweep"
            :label="`Удалить (${selected.length})`"
            :disable="locked"
            @click="onRemoveSelected"
          />
          <q-btn flat round icon="refresh" :loading="loading" :disable="saving" aria-label="Обновить" @click="store.loadTitles()">
            <q-tooltip>Обновить с сервера</q-tooltip>
          </q-btn>
          <q-btn color="primary" unelevated icon="add" label="Добавить" :disable="locked" @click="openAdd()" />
        </div>
      </div>

      <!-- фильтры: на телефоне друг под другом, на компьютере в строку -->
      <div class="row q-col-gutter-sm q-mb-md items-center">
        <div class="col-12 col-md-5">
          <q-input v-model="search" outlined dense clearable debounce="200" placeholder="Поиск: название, режиссёр, жанр">
            <template #prepend><q-icon name="search" /></template>
          </q-input>
        </div>
        <div class="col-12 col-sm-6 col-md-4">
          <q-btn-toggle
            v-model="typeFilter"
            spread
            no-caps
            unelevated
            toggle-color="primary"
            :options="[
              { label: 'Все', value: 'all' },
              { label: 'Фильмы', value: 'movie', icon: 'movie' },
              { label: 'Сериалы', value: 'series', icon: 'live_tv' },
            ]"
            class="full-width"
            style="border: 1px solid currentColor; border-color: rgba(128, 128, 128, 0.4)"
          />
        </div>
        <div class="col-12 col-sm-6 col-md-3">
          <q-select
            v-model="statusFilter"
            :options="STATUS_OPTIONS"
            label="Статус"
            outlined
            dense
            clearable
            emit-value
            map-options
          />
        </div>
      </div>

      <q-table
        v-model:pagination="pagination"
        v-model:selected="selected"
        :rows="filteredRows"
        :columns="columns"
        row-key="id"
        :filter="search"
        :filter-method="filterRows"
        :loading="loading"
        :grid="isGrid"
        :selection="isGrid ? 'none' : 'multiple'"
        :rows-per-page-options="[5, 10, 20, 0]"
        :no-data-label="noDataLabel"
        no-results-label="По запросу ничего не найдено"
        rows-per-page-label="Записей на странице"
        :pagination-label="(from, to, all) => `${from}–${to} из ${all}`"
        flat
        bordered
        :card-container-class="isGrid ? 'q-col-gutter-md' : ''"
        @row-click="(evt, row) => openTitle(row)"
      >
        <!-- десктоп: ячейки таблицы -->
        <template #body-cell-title="props">
          <q-td :props="props" class="title-cell">
            <div class="row items-center no-wrap">
              <q-icon :name="typeIcon(props.row.type)" size="20px" color="grey-7" class="q-mr-sm" />
              <div>
                <div class="text-weight-medium">{{ props.row.title }}</div>
                <div class="text-caption text-grey-7">
                  {{ typeLabel(props.row.type) }}<span class="lt-lg"> · {{ props.row.genre }} · {{ props.row.director }}</span
                  ><template v-if="props.row.seasons"> · {{ seasonsLabel(props.row.seasons) }}</template>
                </div>
              </div>
            </div>
          </q-td>
        </template>

        <template #body-cell-status="props">
          <q-td :props="props"><StatusBadge :status="props.row.status" /></q-td>
        </template>

        <template #body-cell-rating="props">
          <q-td :props="props">
            <RatingBadge v-if="props.row.rating !== null" :rating="props.row.rating" />
            <span v-else class="text-grey-6">—</span>
          </q-td>
        </template>

        <template #body-cell-actions="props">
          <q-td :props="props" class="q-gutter-x-xs">
            <q-btn
              flat
              round
              dense
              :icon="props.row.favorite ? 'favorite' : 'favorite_border'"
              :color="props.row.favorite ? 'pink' : 'grey-6'"
              :disable="locked"
              :aria-label="props.row.favorite ? 'Убрать из избранного' : 'В избранное'"
              @click.stop="toggleFavorite(props.row)"
            />
            <q-btn flat round dense icon="edit" :disable="locked" aria-label="Изменить" @click.stop="openEdit(props.row)" />
            <q-btn
              flat
              round
              dense
              icon="delete"
              color="negative"
              :disable="locked"
              aria-label="Удалить"
              @click.stop="onRemove(props.row)"
            />
          </q-td>
        </template>

        <!-- мобильный: та же таблица в виде карточек -->
        <template #item="props">
          <div class="col-12 col-sm-6">
            <TitleCard
              :title="props.row"
              :dense="$q.screen.xs"
              :locked="locked"
              @open="openTitle"
              @edit="openEdit"
              @remove="onRemove"
              @toggle-favorite="toggleFavorite"
            />
          </div>
        </template>

        <template #loading>
          <q-inner-loading showing color="primary" label="Загружаем каталог…" />
        </template>
      </q-table>
    </div>

    <TitleDialog v-model="dialogOpen" :title="editing" :saving="saving" @save="save" />
  </q-page>
</template>

<style scoped>
/* длинные названия и подписи переносятся, а не растягивают таблицу */
.title-cell {
  white-space: normal;
  min-width: 180px;
}
</style>
