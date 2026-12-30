import { computed } from 'vue'
import { defineStore, acceptHMRUpdate } from 'pinia'
import { useLocalStorage } from '@/composables/useLocalStorage'
import { findUser } from '@/services/authApi'
import { errorMessage } from '@/services/api'

/**
 * Учебная авторизация. В localStorage хранится только флаг входа —
 * данные пользователя без пароля, чтобы вход переживал F5.
 */
export const useAuthStore = defineStore('auth', () => {
  const user = useLocalStorage('kinoteka-user', null)

  const isAuthenticated = computed(() => user.value !== null)
  const displayName = computed(() => user.value?.name ?? '')

  async function login(username, password) {
    let found
    try {
      found = await findUser(username.trim(), password)
    } catch (e) {
      // сервер недоступен — это не «неверный пароль», сообщаем честно
      throw new Error(errorMessage(e), { cause: e })
    }
    if (!found) throw new Error('Неверный логин или пароль')
    user.value = { id: found.id, username: found.username, name: found.name }
  }

  function logout() {
    user.value = null
  }

  return { user, isAuthenticated, displayName, login, logout }
})

if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(useAuthStore, import.meta.hot))
}
