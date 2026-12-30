import { ref, computed } from 'vue'
import { defineStore, acceptHMRUpdate } from 'pinia'
import { getTitles, createTitle, patchTitle, deleteTitle } from '@/services/titlesApi'
import { errorMessage } from '@/services/api'

/**
 * Каталог фильмов и сериалов — единственный источник данных для всех страниц.
 * Страницы читают state/getters через storeToRefs и вызывают actions;
 * HTTP-запросы делает модуль services/titlesApi.js.
 */
export const useTitlesStore = defineStore('titles', () => {
  /* ---------- state ---------- */
  const titles = ref([])
  const loading = ref(false) // идёт GET
  const saving = ref(false) // идёт POST / PATCH / DELETE
  const loaded = ref(false) // первая загрузка прошла успешно
  const error = ref('') // текст последней ошибки

  /* ---------- getters ---------- */
  const busy = computed(() => loading.value || saving.value)
  const total = computed(() => titles.value.length)
  const moviesCount = computed(() => titles.value.filter((t) => t.type === 'movie').length)
  const seriesCount = computed(() => titles.value.filter((t) => t.type === 'series').length)
  const watchedCount = computed(() => titles.value.filter((t) => t.status === 'watched').length)
  const favorites = computed(() => titles.value.filter((t) => t.favorite))
  const watchingNow = computed(() => titles.value.filter((t) => t.status === 'watching'))

  const rated = computed(() => titles.value.filter((t) => typeof t.rating === 'number'))

  // средняя оценка только по оценённым произведениям; 0 — если оценок нет
  const averageRating = computed(() => {
    if (!rated.value.length) return 0
    const sum = rated.value.reduce((acc, t) => acc + t.rating, 0)
    return Math.round((sum / rated.value.length) * 10) / 10
  })

  const topRated = computed(() =>
    [...rated.value].sort((a, b) => b.rating - a.rating || b.year - a.year).slice(0, 5)
  )

  // сколько произведений в каждом жанре, по убыванию
  const genreStats = computed(() => {
    const counts = {}
    for (const t of titles.value) counts[t.genre] = (counts[t.genre] || 0) + 1
    return Object.entries(counts)
      .map(([genre, count]) => ({ genre, count }))
      .sort((a, b) => b.count - a.count || a.genre.localeCompare(b.genre))
  })

  function getById(id) {
    return titles.value.find((t) => t.id === id) || null
  }

  /* ---------- actions ---------- */
  async function loadTitles() {
    if (busy.value) return false
    loading.value = true
    error.value = ''
    try {
      titles.value = await getTitles()
      loaded.value = true
      return true
    } catch (e) {
      error.value = errorMessage(e)
      return false
    } finally {
      loading.value = false
    }
  }

  // общая обёртка для всех изменений: true только после успешного ответа сервера
  async function mutate(task) {
    if (busy.value || !loaded.value) return false
    saving.value = true
    error.value = ''
    try {
      await task()
      return true
    } catch (e) {
      error.value = errorMessage(e)
      return false
    } finally {
      saving.value = false
    }
  }

  function addTitle(data) {
    return mutate(async () => {
      const created = await createTitle(data) // id назначает сервер
      titles.value.push(created)
    })
  }

  function updateTitle(id, fields) {
    return mutate(async () => {
      const updated = await patchTitle(id, fields)
      titles.value = titles.value.map((t) => (t.id === id ? updated : t))
    })
  }

  function toggleFavorite(id) {
    const title = getById(id)
    if (!title) return Promise.resolve(false)
    return updateTitle(id, { favorite: !title.favorite })
  }

  function removeTitles(ids) {
    return mutate(async () => {
      for (const id of ids) {
        await deleteTitle(id)
        // каждое успешное удаление сразу отражаем, даже если следующее упадёт
        titles.value = titles.value.filter((t) => t.id !== id)
      }
    })
  }

  function removeTitle(id) {
    return removeTitles([id])
  }

  // при выходе из системы очищаем данные, чтобы следующий пользователь загрузил их заново
  function reset() {
    titles.value = []
    loaded.value = false
    error.value = ''
  }

  return {
    titles,
    loading,
    saving,
    loaded,
    error,
    busy,
    total,
    moviesCount,
    seriesCount,
    watchedCount,
    favorites,
    watchingNow,
    averageRating,
    topRated,
    genreStats,
    getById,
    loadTitles,
    addTitle,
    updateTitle,
    toggleFavorite,
    removeTitle,
    removeTitles,
    reset,
  }
})

if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(useTitlesStore, import.meta.hot))
}
