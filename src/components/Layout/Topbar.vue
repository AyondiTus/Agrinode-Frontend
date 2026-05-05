<script setup>
import { ref } from 'vue'
import { useAppStore } from '@/stores/appStore'
import { useRouter } from 'vue-router'
import { Menu, Bell, User, RefreshCw, LogOut } from 'lucide-vue-next'

const appStore = useAppStore()
const router = useRouter()

const showNotif = ref(false)
const showProfile = ref(false)

// ✅ SAFETY: Delegate to centralized appStore action
const switchRole = () => {
  const newRole = appStore.userRole === 'petani' ? 'pembeli' : 'petani'
  appStore.switchRole(newRole)
  showProfile.value = false
  router.push('/dashboard')
}

const doLogout = () => {
  appStore.logout()
  router.push('/welcome')
}
</script>

<template>
  <header class="h-16 bg-white shadow-sm flex items-center justify-between px-6 z-10">
    <div class="flex items-center">
      <button @click="appStore.toggleSidebar" class="p-2 rounded-2xl hover:bg-gray-100 text-gray-600 transition-colors">
        <Menu class="w-6 h-6" />
      </button>
      <h2 class="ml-4 text-xl font-semibold text-gray-800 hidden sm:block">
        {{ $route.name ? $route.name.toString().replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase()) : '' }}
      </h2>
    </div>

    <div class="flex items-center space-x-2 sm:space-x-6 relative">
      <!-- Notification -->
      <div class="relative">
        <button @click="showNotif = !showNotif" @blur="setTimeout(() => showNotif = false, 200)" class="relative p-2 rounded-2xl hover:bg-gray-100 text-gray-600 transition-colors">
          <Bell class="w-6 h-6" />
          <span class="absolute top-1.5 right-2 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white"></span>
        </button>
        
        <transition name="fade">
          <div v-if="showNotif" class="absolute right-0 mt-2 w-64 bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden z-50">
            <div class="p-4 border-b border-gray-50 bg-gray-50/50">
              <h3 class="font-bold text-gray-800 text-sm">Notifikasi</h3>
            </div>
            <div class="p-4 hover:bg-gray-50 cursor-pointer transition-colors border-l-4 border-primary">
              <p class="text-sm font-semibold text-gray-800">Tawaran Baru!</p>
              <p class="text-xs text-gray-500 mt-1">Ada tawaran harga baru untuk komoditas Jagung Pipil Anda. Segera cek!</p>
              <p class="text-[10px] text-gray-400 mt-2">Baru saja</p>
            </div>
          </div>
        </transition>
      </div>

      <!-- Profile & Demo Switcher -->
      <div class="relative">
        <div @click="showProfile = !showProfile" class="flex items-center space-x-3 cursor-pointer p-1.5 rounded-2xl hover:bg-gray-50 transition-colors">
          <img :src="appStore.userProfile?.avatar || 'https://ui-avatars.com/api/?name=User&background=005626&color=fff'" alt="Avatar" class="w-9 h-9 rounded-full border border-gray-200" />
          <div class="hidden md:block text-sm">
            <p class="font-semibold text-gray-800 leading-tight">{{ appStore.userProfile?.name || 'Pengguna' }}</p>
            <p class="text-xs text-gray-500">{{ appStore.userProfile?.role || '-' }}</p>
          </div>
        </div>

        <transition name="fade">
          <div v-if="showProfile" class="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden z-50">
            <div class="p-4 border-b border-gray-50 flex items-center space-x-3">
              <img :src="appStore.userProfile?.avatar || 'https://ui-avatars.com/api/?name=User&background=005626&color=fff'" class="w-10 h-10 rounded-full" />
              <div>
                <p class="font-bold text-gray-800 text-sm">{{ appStore.userProfile?.name || 'Pengguna' }}</p>
                <p class="text-xs text-primary font-medium">{{ appStore.userRole === 'petani' ? 'Petani' : 'Mitra Pembeli' }}</p>
              </div>
            </div>
            
            <div class="p-2 space-y-1">
              <button @click="router.push('/profile'); showProfile = false" class="w-full flex items-center px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 rounded-xl transition-colors font-medium">
                <User class="w-4 h-4 mr-3" />
                Pengaturan Profil
              </button>
              
              <button @click="switchRole" class="w-full flex items-center px-4 py-2.5 text-sm text-gray-700 hover:bg-yellow-50 hover:text-accent rounded-xl transition-colors font-medium">
                <RefreshCw class="w-4 h-4 mr-3" />
                🔄 Switch ke {{ appStore.userRole === 'petani' ? 'Pembeli' : 'Petani' }}
              </button>
              
              <div class="h-px bg-gray-100 my-1"></div>
              
              <button @click="doLogout" class="w-full flex items-center px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 rounded-xl transition-colors font-medium">
                <LogOut class="w-4 h-4 mr-3" />
                Keluar (Logout)
              </button>
            </div>
          </div>
        </transition>
      </div>
    </div>
  </header>
</template>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease, transform 0.2s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
  transform: translateY(-5px);
}
</style>
