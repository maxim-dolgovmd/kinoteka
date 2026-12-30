import { api } from './api'

// CRUD для ресурса /titles — компоненты сюда не ходят, только store
export async function getTitles() {
  const { data } = await api.get('/titles')
  return data
}

export async function createTitle(title) {
  const { data } = await api.post('/titles', title)
  return data
}

export async function patchTitle(id, fields) {
  const { data } = await api.patch(`/titles/${id}`, fields)
  return data
}

export async function deleteTitle(id) {
  await api.delete(`/titles/${id}`)
}
