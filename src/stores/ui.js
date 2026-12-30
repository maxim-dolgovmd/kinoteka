import { computed } from 'vue'
import { defineStore, acceptHMRUpdate } from 'pinia'
import { Dark } from 'quasar'
import { useLocalStorage } from '@/composables/useLocalStorage'

export const THEME_OPTIONS = [
  { value: 'light', label: 'Светлая', icon: 'light_mode' },
  { value: 'dark', label: 'Тёмная', icon: 'dark_mode' },
  { value: 'auto', label: 'Как в системе', icon: 'brightness_auto' },
]

// Тема интерфейса: светлая / тёмная / как в системе. Выбор сохраняется в localStorage.
export const useUiStore = defineStore('ui', () => {
  const themeMode = useLocalStorage('kinoteka-theme', 'auto')

  const themeIcon = computed(
    () => THEME_OPTIONS.find((o) => o.value === themeMode.value)?.icon ?? 'brightness_auto'
  )

  function applyTheme() {
    Dark.set(themeMode.value === 'auto' ? 'auto' : themeMode.value === 'dark')
  }

  function setTheme(mode) {
    themeMode.value = mode
    applyTheme()
  }

  return { themeMode, themeIcon, applyTheme, setTheme }
})

if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(useUiStore, import.meta.hot))
}
