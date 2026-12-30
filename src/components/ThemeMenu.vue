<script setup>
import { useUiStore, THEME_OPTIONS } from '@/stores/ui'

const ui = useUiStore()
</script>

<template>
  <q-btn flat round :icon="ui.themeIcon" aria-label="Тема оформления">
    <q-tooltip>Тема оформления</q-tooltip>
    <q-menu auto-close anchor="bottom right" self="top right">
      <q-list style="min-width: 190px">
        <q-item-label header>Тема</q-item-label>
        <q-item
          v-for="opt in THEME_OPTIONS"
          :key="opt.value"
          clickable
          :active="ui.themeMode === opt.value"
          @click="ui.setTheme(opt.value)"
        >
          <q-item-section avatar><q-icon :name="opt.icon" /></q-item-section>
          <q-item-section>{{ opt.label }}</q-item-section>
        </q-item>
      </q-list>
    </q-menu>
  </q-btn>
</template>
