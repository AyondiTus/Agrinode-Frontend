import { createRouter, createWebHistory } from 'vue-router'
import { useAppStore } from '@/stores/appStore'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', redirect: '/welcome' },

    // Auth Views — eager load (small, needed immediately)
    { path: '/welcome', name: 'welcome', component: () => import('@/views/Auth/WelcomeView.vue'), meta: { requiresGuest: true } },
    { path: '/login', name: 'login', component: () => import('@/views/Auth/LoginView.vue'), meta: { requiresGuest: true } },
    { path: '/setup-profile', name: 'setup-profile', component: () => import('@/views/Auth/ProfileSetupView.vue'), meta: { requiresGuest: true } },

    // Dashboard
    { path: '/dashboard', name: 'dashboard', component: () => import('@/views/DashboardView.vue'), meta: { requiresAuth: true } },
    
    // Petani Routes
    { path: '/petani/commodity', name: 'commodity-manager', component: () => import('@/views/Petani/CommodityManagerView.vue'), meta: { requiresAuth: true } },
    { path: '/petani/vault', name: 'brankas-excel', component: () => import('@/views/Petani/VaultView.vue'), meta: { requiresAuth: true } },
    { path: '/petani/shipping', name: 'shipping', component: () => import('@/views/Petani/ShippingView.vue'), meta: { requiresAuth: true } },
    
    // Pembeli Routes
    { path: '/pembeli/catalog', name: 'catalog', component: () => import('@/views/Pembeli/CatalogView.vue'), meta: { requiresAuth: true } },
    { path: '/pembeli/receiving', name: 'receiving', component: () => import('@/views/Pembeli/ReceivingView.vue'), meta: { requiresAuth: true } },
    
    // Shared Routes
    { path: '/shared/negotiation', name: 'negotiation', component: () => import('@/views/Shared/NegotiationView.vue'), meta: { requiresAuth: true } },
    { path: '/shared/contract', name: 'contract', component: () => import('@/views/Shared/ContractView.vue'), meta: { requiresAuth: true } },
    { path: '/profile', name: 'pengaturan-profil', component: () => import('@/views/Shared/ProfileView.vue'), meta: { requiresAuth: true } },
    { path: '/history', name: 'riwayat-transaksi', component: () => import('@/views/Shared/HistoryView.vue'), meta: { requiresAuth: true } },

    // ✅ SAFETY: Catch-all 404 redirect to prevent blank pages on unknown routes
    { path: '/:pathMatch(.*)*', redirect: '/welcome' }
  ]
})

// ✅ SAFETY: Modern return-based guard — no next() callback, no infinite loop risk
router.beforeEach((to) => {
  const appStore = useAppStore()
  
  // Prevent infinite redirect loop by checking target isn't the redirect destination
  if (to.meta.requiresAuth && !appStore.isAuthenticated) {
    if (to.path !== '/welcome') return '/welcome'
  } else if (to.meta.requiresGuest && appStore.isAuthenticated) {
    if (to.path !== '/dashboard') return '/dashboard'
  }
  // ✅ Implicit return undefined = allow navigation
})

export default router
