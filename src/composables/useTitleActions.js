import { ref } from 'vue'
import { useQuasar } from 'quasar'
import { useTitlesStore } from '@/stores/titles'

/**
 * Общие действия над произведениями для нескольких страниц
 * (каталог, детали, избранное): окно добавления/редактирования,
 * удаление с подтверждением, «избранное» — с уведомлениями.
 * Данные меняет store, здесь — только интерфейсная обвязка.
 */
export function useTitleActions() {
  const $q = useQuasar()
  const store = useTitlesStore()

  const dialogOpen = ref(false)
  const editing = ref(null) // произведение, которое редактируем, или null для нового

  function openAdd() {
    editing.value = null
    dialogOpen.value = true
  }

  function openEdit(title) {
    editing.value = title
    dialogOpen.value = true
  }

  function notifyError() {
    $q.notify({
      type: 'negative',
      icon: 'cloud_off',
      message: store.error || 'Не удалось выполнить действие. Повторите позже.',
    })
  }

  // окно закрывается только после успешного ответа сервера
  async function save(data) {
    const isEdit = !!editing.value
    const ok = isEdit ? await store.updateTitle(editing.value.id, data) : await store.addTitle(data)
    if (!ok) {
      notifyError()
      return false
    }
    dialogOpen.value = false
    $q.notify({
      type: 'positive',
      message: isEdit ? `«${data.title}»: изменения сохранены` : `«${data.title}» добавлено в каталог`,
    })
    return true
  }

  // resolve(true) — удалено, resolve(false) — отменено или ошибка
  function confirmDelete(titles) {
    const list = Array.isArray(titles) ? titles : [titles]
    const ids = list.map((t) => t.id) // запоминаем до открытия окна
    const message =
      list.length === 1
        ? `Удалить «${list[0].title}» из каталога? Действие нельзя отменить.`
        : `Удалить выбранные произведения (${list.length})? Действие нельзя отменить.`

    return new Promise((resolve) => {
      $q.dialog({
        title: 'Удаление',
        message,
        cancel: { label: 'Отмена', flat: true },
        ok: { label: 'Удалить', color: 'negative', unelevated: true },
        persistent: true,
      })
        .onOk(async () => {
          const ok = await store.removeTitles(ids)
          if (!ok) {
            notifyError()
            resolve(false)
            return
          }
          $q.notify({ type: 'info', icon: 'delete', message: `Удалено: ${ids.length}` })
          resolve(true)
        })
        .onCancel(() => resolve(false))
    })
  }

  async function toggleFavorite(title) {
    const wasFavorite = title.favorite
    const ok = await store.toggleFavorite(title.id)
    if (!ok) return notifyError()
    $q.notify({
      type: wasFavorite ? 'info' : 'positive',
      icon: wasFavorite ? 'favorite_border' : 'favorite',
      message: wasFavorite ? `«${title.title}» убрано из избранного` : `«${title.title}» в избранном`,
      timeout: 1500,
    })
  }

  return { dialogOpen, editing, openAdd, openEdit, save, confirmDelete, toggleFavorite }
}
