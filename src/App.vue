<script setup>
import { onMounted } from 'vue'
import { useUiStore } from '@/stores/ui'

const ui = useUiStore()

// применяем сохранённую тему сразу при запуске, а не только после клика
onMounted(() => ui.applyTheme())
</script>

<template>
  <router-view />
</template>
