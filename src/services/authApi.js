import { api } from './api'

// Учебная проверка входа: JSON Server не умеет аутентификацию,
// поэтому ищем пользователя фильтром GET /users?username=...&password=...
// В настоящем приложении так делать нельзя — пароль проверяет сервер.
export async function findUser(username, password) {
  const { data } = await api.get('/users', { params: { username, password } })
  return data[0] ?? null
}
