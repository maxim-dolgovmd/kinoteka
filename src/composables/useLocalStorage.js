import { ref, watch } from 'vue'

/**
 * ref, который сохраняется в localStorage и восстанавливается после F5.
 * В проекте используется только для темы и флага входа (данные каталога идут через API).
 */
export function useLocalStorage(key, defaultValue) {
  const data = ref(defaultValue)

  try {
    const saved = localStorage.getItem(key)
    if (saved !== null) data.value = JSON.parse(saved)
  } catch (e) {
    console.warn('Не удалось прочитать', key, e)
  }

  watch(
    data,
    (value) => {
      try {
        if (value === null || value === undefined) localStorage.removeItem(key)
        else localStorage.setItem(key, JSON.stringify(value))
      } catch (e) {
        console.warn('Не удалось сохранить', key, e)
      }
    },
    { deep: true }
  )

  return data
}
