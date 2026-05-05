<script setup>
import { ref, computed } from 'vue'
import { Search, MapPin, Star, ArrowRight, X, Calendar, Package, DollarSign, Image as ImageIcon } from 'lucide-vue-next'
import { useRouter } from 'vue-router'
import { useAppStore } from '@/stores/appStore'

const router = useRouter()
const appStore = useAppStore()

const catalog = computed(() => appStore.masterCatalog)

const isModalOpen = ref(false)
const selectedItem = ref(null)

const openDetail = (item) => {
  selectedItem.value = item
  isModalOpen.value = true
}

const closeModal = () => {
  isModalOpen.value = false
  setTimeout(() => {
    selectedItem.value = null
  }, 300) // wait for animation
}

const startNegotiation = () => {
  router.push('/shared/negotiation')
}
</script>

<template>
  <div class="space-y-6 max-w-5xl mx-auto pb-20 relative">
    <div>
      <h1 class="text-2xl font-bold text-gray-800">Cari Komoditas</h1>
      <p class="text-gray-500 text-sm mt-1">Temukan suplai terbaik langsung dari petani.</p>
    </div>

    <!-- Search Bar -->
    <div class="relative">
      <div class="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
        <Search class="h-5 w-5 text-gray-400" />
      </div>
      <input type="text" placeholder="Cari padi, jagung, pupuk..." class="w-full pl-11 pr-4 py-3 bg-white border border-gray-200 rounded-2xl focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all shadow-sm text-sm" />
    </div>

    <!-- Catalog Grid -->
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      <div v-for="item in catalog" :key="item.id" @click="openDetail(item)" class="bg-white rounded-3xl p-5 shadow-sm border border-gray-100 flex flex-col justify-between group hover:shadow-md transition-shadow cursor-pointer relative overflow-hidden">
        <div>
          <div class="flex justify-between items-start mb-3">
            <h3 class="font-bold text-gray-900 text-lg">{{ item.name }}</h3>
            <div class="flex items-center bg-yellow-50 text-accent px-2 py-1 rounded-lg text-xs font-bold">
              <Star class="w-3 h-3 mr-1 fill-current" />
              {{ item.rating }}
            </div>
          </div>
          <p class="text-sm font-medium text-primary mb-1">{{ item.farmer }}</p>
          <p class="text-xs text-gray-500 flex items-center mb-4">
            <MapPin class="w-3 h-3 mr-1" /> {{ item.location }}
          </p>
          
          <div class="flex justify-between items-center mt-6 text-sm pt-4 border-t border-gray-50">
            <span class="text-gray-500">Stok: <span class="font-bold text-gray-800">{{ item.stock.toLocaleString('id-ID') }} Kg</span></span>
            <span class="font-extrabold text-lg text-gray-900">{{ new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(item.price) }}<span class="text-xs font-normal text-gray-500">/Kg</span></span>
          </div>
        </div>
      </div>
    </div>

    <!-- Slide-over Modal Detail -->
    <transition name="fade">
      <div v-if="isModalOpen" class="fixed inset-0 z-40 bg-gray-900/40 backdrop-blur-sm transition-opacity" @click="closeModal"></div>
    </transition>

    <transition name="slide-right">
      <div v-if="isModalOpen && selectedItem" class="fixed inset-y-0 right-0 z-50 w-full md:w-[400px] bg-white shadow-2xl flex flex-col transform transition-transform duration-300 ease-in-out">
        <div class="flex items-center justify-between p-4 border-b border-gray-100">
          <h2 class="text-lg font-bold text-gray-800">Detail Komoditas</h2>
          <button @click="closeModal" class="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-colors">
            <X class="w-5 h-5" />
          </button>
        </div>

        <div class="flex-1 overflow-y-auto p-6">
          <!-- Placeholder Image -->
          <div class="w-full h-48 bg-gray-100 rounded-2xl flex items-center justify-center mb-6">
            <ImageIcon class="w-12 h-12 text-gray-300" />
          </div>

          <h1 class="text-2xl font-extrabold text-gray-900 mb-1">{{ selectedItem.name }}</h1>
          <p class="text-primary font-bold mb-6 flex items-center">
            {{ selectedItem.farmer }}
            <span class="ml-3 px-2 py-0.5 bg-yellow-100 text-yellow-700 text-xs rounded-md flex items-center">
              <Star class="w-3 h-3 mr-1 fill-current" /> {{ selectedItem.rating }}
            </span>
          </p>

          <div class="space-y-4">
            <div class="flex items-center p-4 bg-gray-50 rounded-xl">
              <DollarSign class="w-5 h-5 text-gray-400 mr-3" />
              <div>
                <p class="text-xs text-gray-500">Harga Dasar</p>
                <p class="font-bold text-gray-900 text-lg">{{ new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(selectedItem.price) }} / Kg</p>
              </div>
            </div>

            <div class="flex items-center p-4 bg-gray-50 rounded-xl">
              <Package class="w-5 h-5 text-gray-400 mr-3" />
              <div>
                <p class="text-xs text-gray-500">Stok Tersedia (Ton)</p>
                <p class="font-bold text-gray-900">{{ (selectedItem.stock / 1000).toLocaleString('id-ID', {minimumFractionDigits: 0, maximumFractionDigits: 1}) }} Ton</p>
              </div>
            </div>

            <div class="flex items-center p-4 bg-gray-50 rounded-xl">
              <MapPin class="w-5 h-5 text-gray-400 mr-3" />
              <div>
                <p class="text-xs text-gray-500">Lokasi Lahan</p>
                <p class="font-bold text-gray-900">{{ selectedItem.location }}</p>
              </div>
            </div>

            <div class="flex items-center p-4 bg-gray-50 rounded-xl">
              <Calendar class="w-5 h-5 text-gray-400 mr-3" />
              <div>
                <p class="text-xs text-gray-500">Estimasi Tanggal Panen</p>
                <p class="font-bold text-gray-900">{{ selectedItem.harvestDate }}</p>
              </div>
            </div>
          </div>
        </div>

        <div class="p-6 border-t border-gray-100 bg-white">
          <button @click="startNegotiation" class="w-full py-3.5 bg-primary hover:bg-primary-dark text-white rounded-xl font-bold shadow-md shadow-primary/20 transition-colors flex items-center justify-center">
            Ajukan Penawaran (Nego)
            <ArrowRight class="w-5 h-5 ml-2" />
          </button>
        </div>
      </div>
    </transition>
  </div>
</template>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

.slide-right-enter-active,
.slide-right-leave-active {
  transition: transform 0.3s ease-in-out;
}
.slide-right-enter-from,
.slide-right-leave-to {
  transform: translateX(100%);
}
</style>
