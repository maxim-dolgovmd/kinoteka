import { TYPE_OPTIONS, STATUS_OPTIONS, GOOD_RATING } from '@/constants'

const byValue = (list) => Object.fromEntries(list.map((o) => [o.value, o]))
const types = byValue(TYPE_OPTIONS)
const statuses = byValue(STATUS_OPTIONS)

/**
 * Подписи, цвета и иконки для полей произведения.
 * Используется в таблице, карточках, странице деталей и на главной.
 */
export function useTitleMeta() {
  const typeLabel = (type) => types[type]?.label ?? '—'
  const typeIcon = (type) => types[type]?.icon ?? 'help_outline'

  const statusLabel = (status) => statuses[status]?.label ?? '—'
  const statusColor = (status) => statuses[status]?.color ?? 'grey'
  const statusIcon = (status) => statuses[status]?.icon ?? 'help_outline'

  const ratingColor = (rating) => {
    if (rating === null || rating === undefined || rating === '') return 'grey-6'
    if (rating >= GOOD_RATING) return 'positive'
    if (rating >= 5) return 'warning'
    return 'negative'
  }

  // '2025-11-02' -> '02.11.2025'
  const formatDate = (value) => {
    if (!value) return '—'
    const [y, m, d] = String(value).slice(0, 10).split('-')
    return y && m && d ? `${d}.${m}.${y}` : '—'
  }

  const seasonsLabel = (n) => {
    if (!n) return ''
    const mod10 = n % 10
    const mod100 = n % 100
    if (mod10 === 1 && mod100 !== 11) return `${n} сезон`
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return `${n} сезона`
    return `${n} сезонов`
  }

  return {
    typeLabel,
    typeIcon,
    statusLabel,
    statusColor,
    statusIcon,
    ratingColor,
    formatDate,
    seasonsLabel,
  }
}
