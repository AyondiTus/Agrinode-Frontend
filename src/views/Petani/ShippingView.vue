<script setup>
import { ref, computed } from 'vue'
import { Send, CheckCircle2, Clock, Inbox } from 'lucide-vue-next'
import { useRouter } from 'vue-router'
import { useAppStore } from '@/stores/appStore'

const router = useRouter()
const appStore = useAppStore()

// ✅ SAFETY: Defensive computed with fallback
const shipments = computed(() => appStore.masterContracts || [])

const isEmpty = computed(() => !shipments.value || shipments.value.length === 0)

const isProcessing = ref(null)
const showToast = ref(false)

const reportShipping = (id) => {
  isProcessing.value = id
  setTimeout(() => {
    const shipment = appStore.masterContracts.find(s => s.id === id)
    if (shipment) shipment.status = 'Sedang Dikirim'
    isProcessing.value = null
    
    // Show Toast
    showToast.value = true
    setTimeout(() => {
      showToast.value = false
    }, 3000)
  }, 1200)
}
</script>

<template>
  <div class="space-y-6 max-w-5xl mx-auto pb-20 relative">
    <div>
      <h1 class="text-2xl font-bold text-gray-800">Pelaporan Pengiriman</h1>
      <p class="text-gray-500 text-sm mt-1">Laporkan status pengiriman kontrak ke pembeli.</p>
    </div>

    <!-- Toast Notification -->
    <transition name="slide-fade">
      <div v-if="showToast" class="fixed top-20 right-4 z-50 bg-gray-900 text-white px-6 py-3 rounded-xl shadow-2xl flex items-center space-x-3">
        <CheckCircle2 class="w-5 h-5 text-green-400" />
        <span class="text-sm font-medium">Status berhasil diubah menjadi Sedang Dikirim!</span>
      </div>
    </transition>

    <div class="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
      <div class="p-4 border-b border-gray-50 bg-gray-50/50">
        <h3 class="font-semibold text-gray-700 text-sm">Daftar Kontrak Siap Kirim</h3>
      </div>
      
      <!-- Empty State -->
      <div v-if="isEmpty" class="p-12 flex flex-col items-center justify-center text-center">
        <div class="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mb-4">
          <Inbox class="w-10 h-10 text-gray-400" />
        </div>
        <h3 class="text-lg font-bold text-gray-900 mb-1">Belum Ada Data Tersedia</h3>
        <p class="text-sm text-gray-500 mb-6 max-w-sm">Anda belum memiliki kontrak yang harus dikirim. Selesaikan negosiasi untuk mulai pengiriman.</p>
        <button @click="router.push('/shared/negotiation')" class="px-6 py-2.5 bg-primary text-white font-medium rounded-xl hover:bg-primary-dark transition-colors shadow-sm">
          Mulai Negosiasi
        </button>
      </div>

      <div v-else class="divide-y divide-gray-50">
        <div v-for="ship in shipments" :key="ship.id" class="p-4 sm:p-6 hover:bg-gray-50/50 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div class="flex items-start space-x-4">
            <div class="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 transition-colors" :class="ship.status === 'Sedang Dikirim' ? 'bg-blue-50 text-blue-500' : 'bg-yellow-50 text-accent'">
              <Send v-if="ship.status === 'Sedang Dikirim'" class="w-5 h-5" />
              <Clock v-else class="w-5 h-5" />
            </div>
            <div>
              <div class="flex items-center space-x-2 mb-1">
                <h4 class="font-bold text-gray-900">{{ ship.id }}</h4>
                <span class="text-xs px-2 py-0.5 rounded-md font-medium transition-colors" :class="ship.status === 'Sedang Dikirim' ? 'bg-blue-100 text-blue-700' : 'bg-yellow-100 text-yellow-700'">
                  {{ ship.status }}
                </span>
              </div>
              <p class="text-sm font-medium text-gray-800">{{ ship.buyer }}</p>
              <p class="text-xs text-gray-500">{{ ship.commodity }} • {{ ship.qty }} • Deadline: {{ ship.expectedDate }}</p>
            </div>
          </div>
          
          <div class="w-full sm:w-auto">
            <button 
              v-if="ship.status === 'Menunggu Pengiriman'"
              @click="reportShipping(ship.id)"
              :disabled="isProcessing === ship.id"
              class="w-full sm:w-auto px-6 py-2.5 bg-primary hover:bg-primary-dark text-white text-sm font-bold rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center shadow-sm"
            >
              <span v-if="isProcessing === ship.id" class="flex items-center animate-pulse">
                Memproses...
              </span>
              <span v-else class="flex items-center">
                <Send class="w-4 h-4 mr-2" /> Laporkan Sedang Dikirim
              </span>
            </button>
            <div v-else class="px-6 py-2.5 bg-gray-50 border border-gray-100 text-gray-500 text-sm font-medium rounded-xl flex items-center justify-center cursor-default">
              <CheckCircle2 class="w-4 h-4 mr-2 text-blue-500" />
              Dalam Perjalanan
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.slide-fade-enter-active {
  transition: all 0.3s ease-out;
}
.slide-fade-leave-active {
  transition: all 0.4s cubic-bezier(1, 0.5, 0.8, 1);
}
.slide-fade-enter-from,
.slide-fade-leave-to {
  transform: translateX(20px);
  opacity: 0;
}
</style>
