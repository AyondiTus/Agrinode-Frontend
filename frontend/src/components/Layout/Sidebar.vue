<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useAppStore } from '@/stores/appStore'
import { LayoutDashboard, Store, BookOpen, HardDrive, Calculator, Package, Send, Truck, MessageSquare, LogOut, History } from 'lucide-vue-next'

const route = useRoute()
const appStore = useAppStore()

const petaniMenus = [
  { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
  { name: 'Manajemen Komoditas', path: '/petani/commodity', icon: Package },
  { name: 'Brankas Excel', path: '/petani/vault', icon: HardDrive },
  { name: 'Negosiasi', path: '/shared/negotiation', icon: MessageSquare },
  { name: 'Persetujuan Kontrak', path: '/shared/contract', icon: BookOpen },
  { name: 'Pelaporan Pengiriman', path: '/petani/shipping', icon: Send },
  { name: 'Riwayat Transaksi', path: '/history', icon: History }
]

const pembeliMenus = [
  { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
  { name: 'Cari Komoditas', path: '/pembeli/catalog', icon: Store },
  { name: 'Negosiasi', path: '/shared/negotiation', icon: MessageSquare },
  { name: 'Persetujuan Kontrak', path: '/shared/contract', icon: BookOpen },
  { name: 'Konfirmasi Penerimaan', path: '/pembeli/receiving', icon: Truck },
  { name: 'Riwayat Transaksi', path: '/history', icon: History }
]

const currentMenus = computed(() => {
  if (appStore.userRole === 'petani') return petaniMenus
  if (appStore.userRole === 'pembeli') return pembeliMenus
  return [] // Fallback if no role
})

</script>

<template>
  <aside 
    class="bg-primary text-white transition-all duration-300 ease-in-out flex flex-col"
    :class="appStore.isSidebarOpen ? 'w-64' : 'w-20'"
  >
    <div class="h-16 flex items-center justify-center border-b border-primary-light">
      <h1 v-if="appStore.isSidebarOpen" class="text-xl font-bold tracking-wider">AgriNode <span class="text-accent">B2B</span></h1>
      <h1 v-else class="text-xl font-bold text-accent">AN</h1>
    </div>
    
    <nav class="flex-1 py-4 overflow-y-auto">
      <ul class="space-y-2 px-3">
        <li v-for="item in currentMenus" :key="item.name">
          <router-link 
            :to="item.path"
            class="flex items-center px-3 py-3 rounded-2xl transition-colors group relative"
            :class="route.path === item.path ? 'bg-primary-light text-white' : 'text-gray-300 hover:bg-primary-dark hover:text-white'"
            :title="!appStore.isSidebarOpen ? item.name : ''"
          >
            <component :is="item.icon" class="w-6 h-6 flex-shrink-0" :class="route.path === item.path ? 'text-accent' : ''" />
            <span v-if="appStore.isSidebarOpen" class="ml-4 font-medium text-sm">{{ item.name }}</span>
          </router-link>
        </li>
      </ul>
    </nav>

    <!-- Logout Button -->
    <div class="p-4 border-t border-primary-light">
      <button 
        @click="appStore.logout(); $router.push('/welcome')"
        class="flex items-center w-full px-3 py-3 rounded-2xl text-gray-300 hover:bg-red-500/20 hover:text-red-300 transition-colors"
        :title="!appStore.isSidebarOpen ? 'Keluar' : ''"
      >
        <LogOut class="w-6 h-6 flex-shrink-0" />
        <span v-if="appStore.isSidebarOpen" class="ml-4 font-medium text-sm">Keluar</span>
      </button>
    </div>
  </aside>
</template>
