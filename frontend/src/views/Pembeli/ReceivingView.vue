<script setup>
import { ref, computed } from 'vue'
import { Truck, CheckCircle2, Star, Check, Inbox } from 'lucide-vue-next'
import { useRouter } from 'vue-router'
import { useAppStore } from '@/stores/appStore'

const router = useRouter()
const appStore = useAppStore()

// ✅ SAFETY: Defensive computed with fallback
const incoming = computed(() => appStore.masterContracts || [])
const isEmpty = computed(() => !incoming.value || incoming.value.length === 0)

const isModalOpen = ref(false)
const selectedShipment = ref(null)
const isConfirming = ref(false)
const rating = ref(5)

const openConfirmModal = (shipment) => {
  selectedShipment.value = shipment
  isModalOpen.value = true
}

const confirmReceipt = () => {
  isConfirming.value = true
  setTimeout(() => {
    const shipment = appStore.masterContracts.find(s => s.id === selectedShipment.value.id)
    if (shipment) {
      shipment.status = 'Selesai'
    }
    isConfirming.value = false
    isModalOpen.value = false
    selectedShipment.value = null
  }, 1000)
}
</script>

<template>
  <div class="space-y-6 max-w-5xl mx-auto pb-20 relative">
    <div>
      <h1 class="text-2xl font-bold text-gray-800">Konfirmasi Penerimaan</h1>
      <p class="text-gray-500 text-sm mt-1">Konfirmasi barang yang telah sampai di gudang Anda.</p>
    </div>

    <div class="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
      <div class="p-4 border-b border-gray-50 bg-gray-50/50">
        <h3 class="font-semibold text-gray-700 text-sm">Daftar Pengiriman</h3>
      </div>
      
      <!-- Empty State -->
      <div v-if="isEmpty" class="p-12 flex flex-col items-center justify-center text-center">
        <div class="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mb-4">
          <Inbox class="w-10 h-10 text-gray-400" />
        </div>
        <h3 class="text-lg font-bold text-gray-900 mb-1">Belum Ada Data Tersedia</h3>
        <p class="text-sm text-gray-500 mb-6 max-w-sm">Anda belum memiliki barang yang sedang dalam perjalanan. Temukan komoditas di katalog.</p>
        <button @click="router.push('/pembeli/catalog')" class="px-6 py-2.5 bg-primary text-white font-medium rounded-xl hover:bg-primary-dark transition-colors shadow-sm">
          Mulai Jelajahi Katalog
        </button>
      </div>

      <div v-else class="divide-y divide-gray-50">
        <div v-for="ship in incoming" :key="ship.id" class="p-4 sm:p-6 hover:bg-gray-50/50 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div class="flex items-start space-x-4">
            <div class="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 transition-all" :class="ship.status === 'Selesai' ? 'bg-green-50 text-green-500' : 'bg-blue-50 text-blue-500 animate-pulse'">
              <CheckCircle2 v-if="ship.status === 'Selesai'" class="w-5 h-5" />
              <Truck v-else class="w-5 h-5" />
            </div>
            <div>
              <div class="flex items-center space-x-2 mb-1">
                <h4 class="font-bold text-gray-900">{{ ship.id }}</h4>
                <span class="text-xs px-2 py-0.5 rounded-md font-medium transition-colors" :class="ship.status === 'Selesai' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'">
                  {{ ship.status }}
                </span>
              </div>
              <p class="text-sm font-medium text-gray-800">{{ ship.farmer }}</p>
              <p class="text-xs text-gray-500">{{ ship.commodity }} • {{ ship.qty }} • <span v-if="ship.status !== 'Selesai'">Estimasi Tiba: <span class="font-bold text-gray-700">{{ ship.expectedDate }}</span></span></p>
            </div>
          </div>
          
          <div class="w-full sm:w-auto">
            <button 
              v-if="ship.status !== 'Selesai'"
              @click="openConfirmModal(ship)"
              class="w-full sm:w-auto px-6 py-2.5 bg-primary hover:bg-primary-dark text-white text-sm font-bold rounded-xl transition-all shadow-sm"
            >
              Konfirmasi Barang Diterima
            </button>
            <div v-else class="px-6 py-2.5 bg-gray-50 border border-gray-100 text-green-600 text-sm font-bold rounded-xl flex items-center justify-center cursor-default">
              <Check class="w-4 h-4 mr-2" />
              Telah Diterima
            </div>
          </div>
        </div>
        
        <div v-if="incoming.length === 0" class="p-8 text-center text-gray-500 text-sm">
          Tidak ada barang yang sedang dalam perjalanan.
        </div>
      </div>
    </div>

    <!-- Confirmation Modal -->
    <transition name="fade">
      <div v-if="isModalOpen" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/50 backdrop-blur-sm">
        <div class="bg-white rounded-3xl w-full max-w-md p-6 shadow-2xl animate-in zoom-in-95 duration-200">
          <h2 class="text-xl font-bold text-gray-900 mb-2">Konfirmasi Penerimaan</h2>
          <p class="text-sm text-gray-500 mb-6">Pastikan kuantitas dan kualitas barang sesuai sebelum menekan konfirmasi.</p>
          
          <div class="bg-gray-50 p-4 rounded-xl mb-6">
            <p class="font-bold text-gray-800">{{ selectedShipment?.id }}</p>
            <p class="text-sm text-gray-600">{{ selectedShipment?.commodity }} ({{ selectedShipment?.qty }})</p>
          </div>

          <div class="mb-6">
            <label class="block text-sm font-medium text-gray-700 mb-2">Beri Penilaian untuk Petani</label>
            <div class="flex space-x-2">
              <button v-for="i in 5" :key="i" @click="rating = i" class="text-3xl transition-transform hover:scale-110 focus:outline-none" :class="i <= rating ? 'text-accent' : 'text-gray-200'">
                ★
              </button>
            </div>
          </div>

          <div class="flex space-x-3">
            <button @click="isModalOpen = false" class="flex-1 py-3 bg-gray-100 text-gray-700 hover:bg-gray-200 rounded-xl font-medium transition-colors text-sm">Batal</button>
            <button @click="confirmReceipt" :disabled="isConfirming" class="flex-1 py-3 bg-primary hover:bg-primary-dark text-white rounded-xl font-bold transition-colors flex items-center justify-center disabled:opacity-50 text-sm shadow-md">
              <span v-if="!isConfirming">Konfirmasi Selesai</span>
              <span v-else class="flex items-center animate-pulse">Menyimpan...</span>
            </button>
          </div>
        </div>
      </div>
    </transition>
  </div>
</template>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
