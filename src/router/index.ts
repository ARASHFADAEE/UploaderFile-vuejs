import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import HomeView from '../views/HomeView.vue'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      name: 'home',
      component: HomeView,
    },
    {
      path: '/login',
      name: 'login',
      component: () => import('../views/LoginView.vue'),
    },
    {
      path: '/register',
      name: 'register',
      component: () => import('../views/RegisterView.vue'),
    },
    {
      path: '/dashboard',
      name: 'dashboard',
      component: () => import('../views/DashboardView.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/download/:id',
      name: 'download',
      component: () => import('../views/DownloadView.vue'),
    },
  ],
})

router.beforeEach(async (to, from, next) => {
  const authStore = useAuthStore()
  
  // Wait for auth to initialize if not already done
  if (authStore.loading) {
    // You might want to show a loading spinner here or wait
    // simpler approach: just check session directly from supabase if store isn't ready
    // but store.initializeAuth is called in App.vue usually.
  }

  if (to.meta.requiresAuth && !authStore.session) {
    next({ name: 'login' })
  } else if ((to.name === 'login' || to.name === 'register') && authStore.session) {
    next({ name: 'dashboard' })
  } else {
    next()
  }
})

export default router
