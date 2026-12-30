// Именованные маршруты. meta.requiresAuth — страница доступна только после входа
// (проверка в router/index.js → beforeEach). meta.guestOnly — только для гостей.
const routes = [
  {
    path: '/',
    component: () => import('@/layouts/MainLayout.vue'),
    children: [
      {
        path: '',
        name: 'home',
        component: () => import('@/pages/IndexPage.vue'),
        meta: { requiresAuth: true, title: 'Обзор' },
      },
      {
        // вложенные маршруты: пункт меню «Каталог» подсвечен и на странице деталей
        path: 'titles',
        meta: { requiresAuth: true },
        children: [
          {
            path: '',
            name: 'catalog',
            component: () => import('@/pages/CatalogPage.vue'),
            meta: { title: 'Каталог' },
          },
          {
            path: ':id(\\d+)',
            name: 'title',
            component: () => import('@/pages/TitlePage.vue'),
            props: (route) => ({ id: Number(route.params.id) }),
            meta: { title: 'Карточка' },
          },
        ],
      },
      {
        path: 'favorites',
        name: 'favorites',
        component: () => import('@/pages/FavoritesPage.vue'),
        meta: { requiresAuth: true, title: 'Избранное' },
      },
    ],
  },

  {
    path: '/login',
    component: () => import('@/layouts/AuthLayout.vue'),
    children: [
      {
        path: '',
        name: 'login',
        component: () => import('@/pages/LoginPage.vue'),
        meta: { guestOnly: true, title: 'Вход' },
      },
    ],
  },

  // Always leave this as last one
  {
    path: '/:catchAll(.*)*',
    name: 'not-found',
    component: () => import('@/pages/ErrorNotFound.vue'),
    meta: { title: 'Страница не найдена' },
  },
]

export default routes
