<script setup>
import { computed, ref, watch } from 'vue'
import { storeToRefs } from 'pinia'
import { useRouter } from 'vue-router'
import { useQuasar } from 'quasar'
import { useAuthStore } from '@/stores/auth'
import { useTitlesStore } from '@/stores/titles'
import ThemeMenu from '@/components/ThemeMenu.vue'
import LoadErrorBanner from '@/components/LoadErrorBanner.vue'

const $q = useQuasar()
const router = useRouter()
const auth = useAuthStore()
const store = useTitlesStore()
const { error, loading, total, favorites } = storeToRefs(store)

const drawerOpen = ref(false)

const links = computed(() => [
  { label: 'Обзор', icon: 'dashboard', to: { name: 'home' }, exact: true },
  {
    label: 'Каталог',
    icon: 'video_library',
    to: { name: 'catalog' },
    badge: auth.isAuthenticated && store.loaded ? total.value : null,
    badgeColor: 'primary',
  },
  {
    label: 'Избранное',
    icon: 'favorite',
    to: { name: 'favorites' },
    badge: auth.isAuthenticated && favorites.value.length ? favorites.value.length : null,
    badgeColor: 'pink',
  },
])

// данные каталога загружаем один раз после входа; при выходе — сбрасываем
watch(
  () => auth.isAuthenticated,
  (isAuth) => {
    if (isAuth && !store.loaded) store.loadTitles()
    if (!isAuth) store.reset()
  },
  { immediate: true }
)

function onLogout() {
  $q.dialog({
    title: 'Выход',
    message: 'Выйти из КиноТеки?',
    cancel: { label: 'Отмена', flat: true },
    ok: { label: 'Выйти', color: 'primary', unelevated: true },
  }).onOk(() => {
    auth.logout()
    router.push({ name: 'login' })
    $q.notify({ type: 'info', icon: 'logout', message: 'Вы вышли из системы' })
  })
}
</script>

<template>
  <q-layout view="hHh Lpr lFf">
    <q-header elevated class="bg-primary text-white">
      <q-toolbar>
        <q-btn flat dense round icon="menu" aria-label="Меню" @click="drawerOpen = !drawerOpen" />

        <q-toolbar-title class="row items-center no-wrap">
          <q-icon name="movie_filter" size="28px" class="q-mr-sm" />
          <router-link :to="{ name: 'home' }" class="text-white" style="text-decoration: none">КиноТека</router-link>
        </q-toolbar-title>

        <ThemeMenu />

        <template v-if="auth.isAuthenticated">
          <q-chip v-if="$q.screen.gt.xs" color="white" text-color="primary" icon="person" class="q-ml-sm">
            {{ auth.displayName }}
          </q-chip>
          <q-btn flat :round="$q.screen.xs" icon="logout" :label="$q.screen.xs ? undefined : 'Выйти'" @click="onLogout">
            <q-tooltip v-if="$q.screen.xs">Выйти</q-tooltip>
          </q-btn>
        </template>
        <q-btn v-else flat icon="login" label="Войти" :to="{ name: 'login' }" />
      </q-toolbar>
    </q-header>

    <q-drawer v-model="drawerOpen" show-if-above bordered :width="240" :breakpoint="1023">
      <q-list padding>
        <q-item v-if="auth.isAuthenticated" class="q-mb-sm">
          <q-item-section avatar>
            <q-avatar color="primary" text-color="white">{{ auth.displayName.charAt(0) }}</q-avatar>
          </q-item-section>
          <q-item-section>
            <q-item-label>{{ auth.displayName }}</q-item-label>
            <q-item-label caption>@{{ auth.user.username }}</q-item-label>
          </q-item-section>
        </q-item>

        <q-item
          v-for="link in links"
          :key="link.label"
          :to="link.to"
          :exact="link.exact"
          clickable
          active-class="text-primary bg-blue-1 text-weight-medium nav-active"
        >
          <q-item-section avatar><q-icon :name="link.icon" /></q-item-section>
          <q-item-section>{{ link.label }}</q-item-section>
          <q-item-section v-if="link.badge" side>
            <q-badge :color="link.badgeColor" :label="link.badge" />
          </q-item-section>
        </q-item>
      </q-list>
    </q-drawer>

    <q-page-container>
      <div v-if="auth.isAuthenticated && error && !loading" class="q-px-md q-pt-md page-container">
        <LoadErrorBanner :message="error" :loading="loading" @retry="store.loadTitles()" />
      </div>
      <router-view />
    </q-page-container>
  </q-layout>
</template>

<style scoped>
.body--dark .nav-active {
  background: rgba(255, 255, 255, 0.08) !important;
  color: white !important;
}
</style>
