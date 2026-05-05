<script setup>
import { ref, computed } from 'vue'
import { useAppStore } from '@/stores/appStore'
import { CheckCircle2, XCircle, FileX, Truck, Calendar, ShoppingCart, TrendingUp } from 'lucide-vue-next'

const appStore = useAppStore()

// Tabs
const activeTab = ref('Selesai') // 'Selesai' or 'Dibatalkan'

// ✅ SAFETY: Defensive computed with fallback
const role = computed(() => appStore.userRole || 'petani')

const historyItems = computed(() => {
  const history = appStore.transactionHistory || []
  return history.filter(item => item?.status === activeTab.value)
})

const isEmpty = computed(() => !historyItems.value || historyItems.value.length === 0)

const formatAmount = (amount) => {
  if (!amount && amount !== 0) return '-'
  if (typeof amount === 'string') return amount // fallback if it's already a string like "Rp..."
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(amount)
}
</script>

<template>
  <div class="space-y-6 max-w-5xl mx-auto pb-20">
    <div>
      <h1 class="text-2xl font-bold text-gray-800">Riwayat Transaksi</h1>
      <p class="text-gray-500 text-sm mt-1">Pantau seluruh aktivitas jual beli dan negosiasi masa lalu Anda.</p>
    </div>

    <!-- Tabs Header -->
    <div class="flex space-x-2 border-b border-gray-200">
      <button 
        @click="activeTab = 'Selesai'"
        class="px-6 py-3 text-sm font-bold border-b-2 transition-colors flex items-center"
        :class="activeTab === 'Selesai' ? 'border-primary text-primary' : 'border-transparent text-gray-500 hover:text-gray-700'"
      >
        <CheckCircle2 class="w-4 h-4 mr-2" /> Selesai
      </button>
      <button 
        @click="activeTab = 'Dibatalkan'"
        class="px-6 py-3 text-sm font-bold border-b-2 transition-colors flex items-center"
        :class="activeTab === 'Dibatalkan' ? 'border-red-500 text-red-500' : 'border-transparent text-gray-500 hover:text-gray-700'"
      >
        <XCircle class="w-4 h-4 mr-2" /> Dibatalkan
      </button>
    </div>

    <!-- Content -->
    <div class="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden min-h-[400px]">
      
      <!-- Empty State -->
      <div v-if="isEmpty" class="flex flex-col items-center justify-center p-16 text-center h-[400px]">
        <div class="w-24 h-24 bg-gray-50 rounded-full flex items-center justify-center mb-6">
          <FileX class="w-12 h-12 text-gray-300" />
        </div>
        <h3 class="text-xl font-bold text-gray-900 mb-2">Tidak ada riwayat {{ activeTab.toLowerCase() }}</h3>
        <p class="text-sm text-gray-500 max-w-sm mx-auto">Anda belum memiliki catatan transaksi dengan status ini. Terus lakukan negosiasi!</p>
      </div>

      <!-- List State -->
      <div v-else class="divide-y divide-gray-50 p-2 sm:p-4">
        <div 
          v-for="item in historyItems" 
          :key="item.id" 
          class="p-4 rounded-2xl hover:bg-gray-50 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div class="flex items-start space-x-4">
            <!-- Icon Avatar -->
            <div 
              class="w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0 transition-colors" 
              :class="item.status === 'Selesai' ? 'bg-green-50 text-green-500' : 'bg-red-50 text-red-500'"
            >
              <TrendingUp v-if="item.status === 'Selesai' && item.type === 'Jual'" class="w-6 h-6" />
              <ShoppingCart v-else-if="item.status === 'Selesai' && item.type === 'Beli'" class="w-6 h-6" />
              <XCircle v-else class="w-6 h-6" />
            </div>
            
            <!-- Details -->
            <div>
              <div class="flex items-center space-x-2 mb-1">
                <span class="text-xs px-2 py-0.5 rounded-md font-bold" 
                      :class="item.status === 'Selesai' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'">
                  {{ item.status }}
                </span>
                <span class="text-xs text-gray-400 flex items-center font-medium">
                  <Calendar class="w-3 h-3 mr-1" /> {{ item.date }}
                </span>
              </div>
              
              <!-- Title Based on Role & Type -->
              <h4 class="font-bold text-gray-900 text-sm sm:text-base leading-tight mt-1 mb-0.5">
                <template v-if="item.status === 'Selesai'">
                  <span v-if="role === 'petani'">Penjualan {{ item.commodity }} ke {{ item.role_terkait }}</span>
                  <span v-else>Pembelian {{ item.commodity }} dari {{ item.role_terkait }}</span>
                </template>
                <template v-else>
                  <span v-if="role === 'petani'">Negosiasi {{ item.commodity }} dengan {{ item.role_terkait }}</span>
                  <span v-else>Tawaran {{ item.commodity }} dengan {{ item.role_terkait }}</span>
                </template>
              </h4>
              
              <!-- Subtitle -->
              <p v-if="item.status === 'Dibatalkan'" class="text-xs font-semibold text-red-500 flex items-center">
                {{ item.note }}
              </p>
              <p v-else class="text-xs text-gray-500">ID: {{ item.id }}</p>
            </div>
          </div>
          
          <!-- Amount -->
          <div class="w-full sm:w-auto text-left sm:text-right bg-gray-50 sm:bg-transparent p-3 sm:p-0 rounded-xl">
            <p class="text-xs text-gray-500 font-medium uppercase mb-0.5">Nilai Transaksi</p>
            <p class="font-extrabold text-gray-800" :class="item.status === 'Selesai' ? 'text-primary' : 'text-gray-400'">
              {{ formatAmount(item.amount) }}
            </p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
