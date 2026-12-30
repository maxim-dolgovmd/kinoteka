<script setup>
import { useRoute, useRouter } from 'vue-router'

const route = useRoute()
const router = useRouter()

function goBack() {
  if (window.history.length > 1) router.back()
  else router.push({ name: 'home' })
}
</script>

<template>
  <div class="fullscreen bg-primary text-white text-center q-pa-md flex flex-center">
    <div>
      <q-icon name="theaters" size="96px" />
      <div class="text-h1 text-weight-bold">404</div>
      <div class="text-h5 q-mt-sm" style="opacity: 0.8">Такой сцены в нашем фильме нет</div>
      <div class="text-body2 q-mt-sm" style="opacity: 0.7">Адрес: {{ route.fullPath }}</div>

      <div class="q-mt-xl q-gutter-sm">
        <q-btn color="white" text-color="primary" unelevated no-caps icon="arrow_back" label="Назад" @click="goBack" />
        <q-btn outline color="white" no-caps icon="home" label="На главную" :to="{ name: 'home' }" />
      </div>
    </div>
  </div>
</template>
