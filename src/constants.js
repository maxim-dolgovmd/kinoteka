// Справочники предметной области — значения хранятся в одном месте

export const TYPE_OPTIONS = [
  { label: 'Фильм', value: 'movie', icon: 'movie' },
  { label: 'Сериал', value: 'series', icon: 'live_tv' },
]

export const STATUS_OPTIONS = [
  { label: 'Хочу посмотреть', value: 'planned', color: 'info', icon: 'bookmark_border' },
  { label: 'Смотрю', value: 'watching', color: 'warning', icon: 'play_circle' },
  { label: 'Просмотрено', value: 'watched', color: 'positive', icon: 'check_circle' },
  { label: 'Брошено', value: 'dropped', color: 'grey-7', icon: 'block' },
]

export const GENRES = [
  'Анимация',
  'Боевик',
  'Детектив',
  'Документальный',
  'Драма',
  'Комедия',
  'Триллер',
  'Фантастика',
  'Фэнтези',
]

export const MIN_YEAR = 1900
export const MAX_RATING = 10
export const GOOD_RATING = 7
