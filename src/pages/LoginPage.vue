<script setup>
import { ref } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useQuasar } from 'quasar'
import { useAuthStore } from '@/stores/auth'
import { useLoginThrottle } from '@/composables/useLoginThrottle'

const $q = useQuasar()
const auth = useAuthStore()
const router = useRouter()
const route = useRoute()

const username = ref('')
const password = ref('')
const showPassword = ref(false)
const errorMessage = ref('')
const loading = ref(false)

const { failedAttempts, secondsLeft, locked, registerFailure, reset, maxAttempts } = useLoginThrottle({
  maxAttempts: 3,
  lockSeconds: 10,
})

// возвращаем только на внутренний адрес приложения
function redirectTarget() {
  const target = route.query.redirect
  return typeof target === 'string' && target.startsWith('/') && !target.startsWith('//') ? target : { name: 'home' }
}

async function onSubmit() {
  if (locked.value) return
  errorMessage.value = ''
  loading.value = true
  try {
    await auth.login(username.value, password.value)
    reset()
    $q.notify({ type: 'positive', icon: 'waving_hand', message: `Добро пожаловать, ${auth.displayName}!` })
    await router.replace(redirectTarget())
  } catch (err) {
    errorMessage.value = err.message
    // блокируем только за неверный пароль, а не за упавший сервер
    if (err.message === 'Неверный логин или пароль') registerFailure()
    if (locked.value) errorMessage.value = 'Слишком много неудачных попыток. Вход временно заблокирован.'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <q-page class="login-bg flex flex-center q-pa-md">
    <q-card class="login-card full-width">
      <q-card-section class="text-center q-pb-none">
        <q-avatar size="64px" color="primary" text-color="white" icon="movie_filter" />
        <div class="text-h5 text-weight-bold q-mt-sm">КиноТека</div>
        <div class="text-caption text-grey-7">Личный каталог фильмов и сериалов</div>
      </q-card-section>

      <q-form class="q-gutter-md q-pa-lg" @submit="onSubmit">
        <q-input
          v-model="username"
          label="Логин"
          outlined
          autocomplete="username"
          autofocus
          :disable="loading"
          :rules="[(v) => !!v?.trim() || 'Введите логин']"
        >
          <template #prepend><q-icon name="person" /></template>
        </q-input>

        <q-input
          v-model="password"
          :type="showPassword ? 'text' : 'password'"
          label="Пароль"
          outlined
          autocomplete="current-password"
          :disable="loading"
          :rules="[(v) => !!v || 'Введите пароль']"
        >
          <template #prepend><q-icon name="lock" /></template>
          <template #append>
            <q-icon
              :name="showPassword ? 'visibility_off' : 'visibility'"
              class="cursor-pointer"
              role="button"
              :aria-label="showPassword ? 'Скрыть пароль' : 'Показать пароль'"
              @click="showPassword = !showPassword"
            />
          </template>
        </q-input>

        <q-banner v-if="errorMessage" dense rounded class="bg-red-1 text-negative" role="alert">
          <template #avatar><q-icon name="error_outline" color="negative" /></template>
          {{ errorMessage }}
          <div v-if="failedAttempts > 0 && !locked" class="text-caption">
            Неудачных попыток: {{ failedAttempts }} из {{ maxAttempts }}
          </div>
        </q-banner>

        <q-btn
          type="submit"
          color="primary"
          unelevated
          size="lg"
          class="full-width"
          :loading="loading"
          :disable="locked"
          :label="locked ? `Подождите ${secondsLeft} с` : 'Войти'"
        />

        <div class="text-caption text-grey-7 text-center">
          Учебная учётная запись: <b>demo</b> / <b>kino2026</b>
        </div>
      </q-form>
    </q-card>
  </q-page>
</template>

<style scoped>
.login-card {
  max-width: 400px;
}
</style>
