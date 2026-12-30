import axios from 'axios'

export const api = axios.create({
  baseURL: import.meta.env.API_URL,
  timeout: 5000,
})

// Понятный текст ошибки для пользователя
export function errorMessage(error) {
  if (error.response) {
    const { status } = error.response
    if (status === 404) return 'Запись не найдена на сервере (HTTP 404)'
    if (status >= 500) return `Сервер не смог обработать запрос (HTTP ${status})`
    return `Ошибка сервера: HTTP ${status}`
  }
  if (error.code === 'ECONNABORTED') return 'Сервер не ответил вовремя. Попробуйте ещё раз.'
  return 'Не удалось связаться с сервером. Проверьте, что API запущен (npm run api).'
}
