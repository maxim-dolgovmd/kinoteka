<script setup>
import { computed, reactive, ref, watch } from 'vue'
import { TYPE_OPTIONS, STATUS_OPTIONS, GENRES, MIN_YEAR, MAX_RATING } from '@/constants'

/**
 * Форма добавления и редактирования.
 * Окно не закрывается само: родитель закрывает его после успешного ответа сервера,
 * поэтому при ошибке введённые данные не теряются.
 */
const open = defineModel({ type: Boolean, default: false })

const props = defineProps({
  // произведение для редактирования; null — добавляем новое
  title: { type: Object, default: null },
  // идёт сохранение — поля и кнопки заблокированы
  saving: { type: Boolean, default: false },
})

const emit = defineEmits(['save'])

const formRef = ref(null)
const isEdit = computed(() => !!props.title)

const today = () => {
  const d = new Date()
  const pad = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}
const maxYear = new Date().getFullYear() + 3

const empty = () => ({
  title: '',
  type: 'movie',
  genre: null,
  year: new Date().getFullYear(),
  director: '',
  seasons: 1,
  status: 'planned',
  rating: null,
  watchedAt: '',
  favorite: false,
  description: '',
})

const form = reactive(empty())

// при каждом открытии заполняем форму: данными произведения или значениями по умолчанию
watch(
  () => [open.value, props.title],
  ([isOpen, title]) => {
    if (!isOpen) return
    Object.assign(form, empty(), title ? { ...title, seasons: title.seasons ?? 1 } : {})
  },
  { immediate: true }
)

const canRate = computed(() => form.status !== 'planned')

/* ---------- правила проверки ---------- */
const titleRules = [
  (v) => (!!v && v.trim().length > 0) || 'Введите название',
  (v) => v.trim().length >= 2 || 'Минимум 2 символа',
]

const yearRules = [
  (v) => (v !== '' && v !== null) || 'Укажите год',
  (v) => Number.isInteger(v) || 'Год — целое число',
  (v) => (v >= MIN_YEAR && v <= maxYear) || `Год от ${MIN_YEAR} до ${maxYear}`,
]

// зависит от form.type
const seasonsRules = [
  (v) => {
    if (form.type !== 'series') return true
    return (Number.isInteger(v) && v >= 1 && v <= 50) || 'У сериала от 1 до 50 сезонов'
  },
]

// зависит от form.status
const ratingRules = [
  (v) => {
    const empty = v === null || v === ''
    if (empty) return form.status !== 'watched' || 'Для просмотренного поставьте оценку'
    return (Number.isInteger(v) && v >= 1 && v <= MAX_RATING) || `Оценка — целое число от 1 до ${MAX_RATING}`
  },
]

// зависит от form.status и form.year
const watchedAtRules = [
  (v) => form.status !== 'watched' || !!v || 'Укажите дату просмотра',
  (v) => !v || /^\d{4}-\d{2}-\d{2}$/.test(v) || 'Формат даты: ГГГГ-ММ-ДД',
  (v) => !v || v <= today() || 'Дата не может быть в будущем',
  (v) => !v || !form.year || Number(v.slice(0, 4)) >= form.year || `Нельзя посмотреть раньше выхода (${form.year})`,
]

// в календаре нельзя выбрать будущие даты (формат q-date — YYYY/MM/DD)
const dateOptions = (date) => date <= today().replaceAll('-', '/')

function onSubmit() {
  if (props.saving) return
  const isSeries = form.type === 'series'
  const rating = canRate.value && form.rating !== '' && form.rating !== null ? Number(form.rating) : null

  emit('save', {
    title: form.title.trim(),
    type: form.type,
    genre: form.genre,
    year: Number(form.year),
    director: form.director.trim(),
    seasons: isSeries ? Number(form.seasons) : null,
    status: form.status,
    rating,
    watchedAt: form.status === 'watched' ? form.watchedAt : '',
    favorite: form.favorite,
    description: form.description.trim(),
  })
}
</script>

<template>
  <q-dialog v-model="open" :persistent="saving" :maximized="$q.screen.xs" @hide="formRef?.resetValidation()">
    <q-card class="title-dialog column no-wrap">
      <q-card-section class="row items-center q-pb-none">
        <div class="text-h6">{{ isEdit ? 'Изменить произведение' : 'Новое произведение' }}</div>
        <q-space />
        <q-btn v-close-popup flat round dense icon="close" :disable="saving" aria-label="Закрыть" />
      </q-card-section>

      <q-form ref="formRef" class="col column no-wrap" greedy @submit="onSubmit">
        <q-card-section class="col scroll q-pt-sm">
          <div class="row q-col-gutter-md">
            <!-- тип: один из двух вариантов -->
            <div class="col-12">
              <div class="text-caption text-grey-7 q-mb-xs">Что это?</div>
              <q-option-group v-model="form.type" :options="TYPE_OPTIONS" inline :disable="saving" />
            </div>

            <div class="col-12">
              <q-input
                v-model="form.title"
                label="Название *"
                outlined
                autofocus
                maxlength="100"
                :disable="saving"
                :rules="titleRules"
              />
            </div>

            <div class="col-12 col-sm-6">
              <q-select
                v-model="form.genre"
                :options="GENRES"
                label="Жанр *"
                outlined
                :disable="saving"
                :rules="[(v) => !!v || 'Выберите жанр']"
              />
            </div>

            <div class="col-12 col-sm-6">
              <q-input
                v-model.number="form.year"
                type="number"
                label="Год выхода *"
                outlined
                :disable="saving"
                :rules="yearRules"
              />
            </div>

            <div class="col-12" :class="form.type === 'series' ? 'col-sm-8' : ''">
              <q-input
                v-model="form.director"
                :label="form.type === 'series' ? 'Шоураннер / режиссёр *' : 'Режиссёр *'"
                outlined
                :disable="saving"
                :rules="[(v) => (!!v && v.trim().length >= 2) || 'Укажите режиссёра (минимум 2 символа)']"
              />
            </div>

            <!-- зависимое поле: только для сериалов -->
            <div v-if="form.type === 'series'" class="col-12 col-sm-4">
              <q-input
                v-model.number="form.seasons"
                type="number"
                label="Сезонов *"
                outlined
                :disable="saving"
                :rules="seasonsRules"
              />
            </div>

            <div class="col-12 col-sm-6">
              <q-select
                v-model="form.status"
                :options="STATUS_OPTIONS"
                label="Статус *"
                outlined
                emit-value
                map-options
                :disable="saving"
                :rules="[(v) => !!v || 'Выберите статус']"
              >
                <template #option="{ itemProps, opt }">
                  <q-item v-bind="itemProps">
                    <q-item-section avatar><q-icon :name="opt.icon" :color="opt.color" /></q-item-section>
                    <q-item-section>{{ opt.label }}</q-item-section>
                  </q-item>
                </template>
              </q-select>
            </div>

            <!-- зависимое поле: оценку нельзя поставить тому, что ещё не смотрели -->
            <div v-if="canRate" class="col-12 col-sm-6">
              <q-input
                v-model.number="form.rating"
                type="number"
                :label="form.status === 'watched' ? 'Моя оценка (1–10) *' : 'Моя оценка (1–10)'"
                outlined
                clearable
                :disable="saving"
                :rules="ratingRules"
              >
                <template #prepend><q-icon name="star" color="amber" /></template>
              </q-input>
            </div>

            <!-- зависимое поле: дата просмотра только для статуса «Просмотрено» -->
            <div v-if="form.status === 'watched'" class="col-12 col-sm-6">
              <q-input
                v-model="form.watchedAt"
                label="Дата просмотра *"
                outlined
                placeholder="ГГГГ-ММ-ДД"
                mask="####-##-##"
                :disable="saving"
                :rules="watchedAtRules"
              >
                <template #append>
                  <q-icon name="event" class="cursor-pointer">
                    <q-popup-proxy cover transition-show="scale" transition-hide="scale">
                      <q-date v-model="form.watchedAt" mask="YYYY-MM-DD" :options="dateOptions" first-day-of-week="1">
                        <div class="row items-center justify-end">
                          <q-btn v-close-popup label="Готово" color="primary" flat />
                        </div>
                      </q-date>
                    </q-popup-proxy>
                  </q-icon>
                </template>
              </q-input>
            </div>

            <div class="col-12 col-sm-6 flex items-center">
              <q-toggle
                v-model="form.favorite"
                label="В избранное"
                color="pink"
                checked-icon="favorite"
                unchecked-icon="favorite_border"
                :disable="saving"
              />
            </div>

            <div class="col-12">
              <q-input
                v-model="form.description"
                type="textarea"
                autogrow
                label="Краткое описание"
                outlined
                counter
                maxlength="500"
                :disable="saving"
              />
            </div>
          </div>
        </q-card-section>

        <q-separator />

        <q-card-actions align="right" class="q-pa-md">
          <q-btn v-close-popup flat label="Отмена" :disable="saving" />
          <q-btn
            type="submit"
            color="primary"
            unelevated
            :label="isEdit ? 'Сохранить' : 'Добавить'"
            :icon="isEdit ? 'save' : 'add'"
            :loading="saving"
          />
        </q-card-actions>
      </q-form>
    </q-card>
  </q-dialog>
</template>

<style scoped>
.title-dialog {
  width: 640px;
  max-width: 96vw;
  max-height: 92vh;
}
:global(.q-dialog__inner--maximized) .title-dialog {
  max-width: 100vw;
  max-height: 100vh;
}
</style>
