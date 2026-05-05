<script setup>
import { ref } from 'vue'
import { PackagePlus, Trash2, ImagePlus, Sparkles, X, TrendingUp, Check } from 'lucide-vue-next'

const form = ref({ name: '', qty: '', price: '' })
const previewImage = ref(null)

const commodities = ref([
  { id: 1, name: 'Jagung Hibrida Bisi-18', qty: 15000, price: 4500, status: 'Tersedia' },
  { id: 2, name: 'Cabai Rawit Merah Super', qty: 2000, price: 35000, status: 'Tersedia' }
])

const isSubmitting = ref(false)
const fileInput = ref(null)

// AI Market Agent State
const showMarketAlert = ref(true)
const isUpdatingPrice = ref(false)
const showToast = ref(false)
const toastMessage = ref('')

// AI Market Agent Mock Data
const marketInsight = ref({
  commodityId: 2,
  commodityName: 'Cabai Rawit Merah Super',
  currentPrice: 35000,
  suggestedPrice: 42000,
  changePercent: 20,
  region: 'Jawa Timur',
  trend: 'naik',
  reason: 'Cuaca ekstrem menyebabkan pasokan turun 30% di pasar induk Surabaya minggu ini.'
})

const handleFileUpload = (event) => {
  const file = event.target.files[0]
  if (file) {
    previewImage.value = URL.createObjectURL(file)
  }
}

const addCommodity = () => {
  if (!form.value.name || !form.value.qty || !form.value.price) return
  
  isSubmitting.value = true
  setTimeout(() => {
    commodities.value.unshift({
      id: Date.now(),
      name: form.value.name,
      qty: form.value.qty,
      price: form.value.price,
      status: 'Tersedia'
    })
    form.value = { name: '', qty: '', price: '' }
    previewImage.value = null
    isSubmitting.value = false
  }, 800)
}

const deleteCommodity = (id) => {
  commodities.value = commodities.value.filter(c => c.id !== id)
}

const acceptPriceSuggestion = () => {
  isUpdatingPrice.value = true
  setTimeout(() => {
    const target = commodities.value.find(c => c.id === marketInsight.value.commodityId)
    if (target) {
      target.price = marketInsight.value.suggestedPrice
    }
    isUpdatingPrice.value = false
    showMarketAlert.value = false
    toastMessage.value = `✅ Harga ${marketInsight.value.commodityName} berhasil disesuaikan ke Rp ${marketInsight.value.suggestedPrice.toLocaleString('id-ID')}/kg!`
    showToast.value = true
    setTimeout(() => showToast.value = false, 4000)
  }, 1200)
}

const dismissMarketAlert = () => {
  showMarketAlert.value = false
}
</script>

<template>
  <div class="space-y-6 max-w-5xl mx-auto pb-20">
    <div>
      <h1 class="text-2xl font-bold text-gray-800">Manajemen Komoditas</h1>
      <p class="text-gray-500 text-sm mt-1">Tambahkan hasil panen Anda ke etalase pasar B2B.</p>
    </div>

    <!-- ✨ AI MARKET AGENT SMART NOTIFICATION -->
    <transition 
      enter-active-class="transition-all duration-500 ease-out" 
      enter-from-class="-translate-y-4 opacity-0 scale-95" 
      enter-to-class="translate-y-0 opacity-100 scale-100"
      leave-active-class="transition-all duration-300 ease-in"
      leave-from-class="translate-y-0 opacity-100 scale-100"
      leave-to-class="-translate-y-4 opacity-0 scale-95"
    >
      <div v-if="showMarketAlert" class="relative overflow-hidden rounded-2xl border-2 border-amber-300/60 shadow-xl bg-gradient-to-r from-amber-50 via-yellow-50 to-orange-50">
        <!-- Animated shimmer border -->
        <div class="absolute inset-0 rounded-2xl bg-gradient-to-r from-transparent via-amber-200/30 to-transparent animate-shimmer"></div>

        <div class="relative p-6">
          <div class="flex items-start justify-between mb-4">
            <div class="flex items-center space-x-3">
              <div class="w-11 h-11 bg-gradient-to-br from-amber-400 to-orange-500 rounded-xl flex items-center justify-center shadow-lg shadow-amber-500/30 flex-shrink-0">
                <Sparkles class="w-6 h-6 text-white" />
              </div>
              <div>
                <p class="text-sm font-extrabold text-gray-900 flex items-center">
                  AI Market Agent
                  <span class="ml-2 px-2 py-0.5 bg-amber-200 text-amber-800 text-[10px] font-bold rounded-full uppercase tracking-wider">Live</span>
                </p>
                <p class="text-xs text-gray-500">Analisis pasar real-time • {{ new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }) }}</p>
              </div>
            </div>
            <button @click="dismissMarketAlert" class="p-1.5 rounded-lg text-gray-400 hover:bg-white/60 hover:text-gray-600 transition-colors">
              <X class="w-4 h-4" />
            </button>
          </div>

          <div class="bg-white/70 backdrop-blur-sm rounded-xl p-4 border border-white/80 mb-4">
            <div class="flex items-center space-x-2 mb-2">
              <TrendingUp class="w-4 h-4 text-green-600" />
              <span class="text-xs font-bold text-green-700 bg-green-100 px-2 py-0.5 rounded-full">Harga {{ marketInsight.trend }} {{ marketInsight.changePercent }}%</span>
              <span class="text-[10px] text-gray-400">Region: {{ marketInsight.region }}</span>
            </div>
            <p class="text-sm text-gray-800 leading-relaxed">
              Harga <strong>{{ marketInsight.commodityName }}</strong> di pasar {{ marketInsight.region }} sedang <strong class="text-green-600">naik {{ marketInsight.changePercent }}%</strong>. 
              Harga Anda saat ini (<span class="font-bold text-red-500">Rp {{ marketInsight.currentPrice.toLocaleString('id-ID') }}</span>) 
              berada di bawah harga pasar optimal.
            </p>
            <p class="text-xs text-gray-500 mt-2 italic">{{ marketInsight.reason }}</p>
          </div>

          <div class="flex space-x-3">
            <button 
              @click="dismissMarketAlert" 
              class="flex-1 py-3 bg-white/80 border border-gray-200 text-gray-600 rounded-xl font-semibold text-sm hover:bg-gray-50 transition-colors"
            >
              Abaikan
            </button>
            <button 
              @click="acceptPriceSuggestion"
              :disabled="isUpdatingPrice"
              class="flex-1 py-3 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white rounded-xl font-bold text-sm shadow-lg shadow-amber-500/20 transition-all duration-300 hover:-translate-y-0.5 flex items-center justify-center space-x-2 disabled:opacity-70"
            >
              <span v-if="isUpdatingPrice" class="animate-pulse flex items-center"><Sparkles class="w-4 h-4 mr-2 animate-spin" /> Memperbarui...</span>
              <template v-else>
                <Check class="w-4 h-4" />
                <span>Ya, Update ke Rp {{ marketInsight.suggestedPrice.toLocaleString('id-ID') }}</span>
              </template>
            </button>
          </div>
        </div>
      </div>
    </transition>

    <!-- Add Form -->
    <div class="bg-white rounded-3xl p-6 shadow-sm border border-gray-100">
      <h2 class="text-lg font-bold text-gray-800 mb-4 flex items-center">
        <PackagePlus class="w-5 h-5 mr-2 text-primary" />
        Upload Komoditas Baru
      </h2>
      <form @submit.prevent="addCommodity" class="grid grid-cols-1 md:grid-cols-4 gap-4 items-start">
        
        <!-- Photo Upload -->
        <div class="md:col-span-1">
          <label class="block text-xs font-medium text-gray-700 mb-1">Foto Mockup</label>
          <div 
            @click="fileInput.click()" 
            class="w-full h-32 border-2 border-dashed border-gray-300 rounded-xl flex flex-col items-center justify-center cursor-pointer hover:bg-gray-50 hover:border-primary transition-all relative overflow-hidden"
          >
            <input type="file" ref="fileInput" class="hidden" accept="image/*" @change="handleFileUpload" />
            <img v-if="previewImage" :src="previewImage" class="absolute inset-0 w-full h-full object-cover" />
            <template v-else>
              <ImagePlus class="w-8 h-8 text-gray-400 mb-1" />
              <span class="text-xs text-gray-500">Upload Foto</span>
            </template>
          </div>
        </div>

        <div class="md:col-span-3 grid grid-cols-1 md:grid-cols-3 gap-4">
          <div class="md:col-span-3">
            <label class="block text-xs font-medium text-gray-700 mb-1">Nama Komoditas</label>
            <input v-model="form.name" required type="text" placeholder="Contoh: Padi IR64" class="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all text-sm" />
          </div>
          <div class="md:col-span-1">
            <label class="block text-xs font-medium text-gray-700 mb-1">Stok (Kg)</label>
            <input v-model.number="form.qty" required type="number" placeholder="5000" class="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all text-sm" />
          </div>
          <div class="md:col-span-2">
            <label class="block text-xs font-medium text-gray-700 mb-1">Harga / Kg (Rp)</label>
            <input v-model.number="form.price" required type="number" placeholder="5000" class="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all text-sm" />
          </div>
        </div>

        <div class="md:col-span-4 mt-4 flex justify-end">
          <button type="submit" :disabled="isSubmitting" class="w-full md:w-auto px-8 py-3 bg-primary hover:bg-primary-dark text-white rounded-xl font-medium transition-colors disabled:opacity-50 flex items-center justify-center">
            <span v-if="!isSubmitting">Publikasikan Komoditas</span>
            <span v-else class="animate-pulse">Menyimpan...</span>
          </button>
        </div>
      </form>
    </div>

    <!-- Grid List -->
    <div class="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
      <div class="p-4 border-b border-gray-50 bg-gray-50/50">
        <h3 class="font-semibold text-gray-700 text-sm">Daftar Komoditas Anda</h3>
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 p-4">
        <div v-for="item in commodities" :key="item.id" class="border border-gray-100 rounded-2xl p-4 hover:shadow-md transition-shadow relative group">
          <div class="flex justify-between items-start mb-2">
            <h4 class="font-bold text-gray-800">{{ item.name }}</h4>
            <span class="px-2 py-1 bg-green-100 text-green-700 text-[10px] font-bold rounded-lg">{{ item.status }}</span>
          </div>
          <p class="text-sm text-gray-500 mb-1">Stok: <span class="font-semibold text-gray-700">{{ item.qty.toLocaleString('id-ID') }} Kg</span></p>
          <p class="text-sm text-gray-500">Harga: <span class="font-semibold text-accent">{{ new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(item.price) }} / Kg</span></p>
          
          <button @click="deleteCommodity(item.id)" class="absolute bottom-4 right-4 p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg opacity-0 group-hover:opacity-100 transition-all">
            <Trash2 class="w-4 h-4" />
          </button>
        </div>
        
        <div v-if="commodities.length === 0" class="col-span-full py-8 text-center text-gray-500 text-sm">
          Belum ada komoditas yang ditawarkan.
        </div>
      </div>
    </div>

    <!-- Toast Notification -->
    <transition enter-active-class="transition duration-300 ease-out" enter-from-class="transform translate-y-2 opacity-0" enter-to-class="transform translate-y-0 opacity-100" leave-active-class="transition duration-200 ease-in" leave-from-class="transform translate-y-0 opacity-100" leave-to-class="transform translate-y-2 opacity-0">
      <div v-if="showToast" class="fixed bottom-6 left-1/2 -translate-x-1/2 bg-green-800 text-white px-6 py-3 rounded-full shadow-2xl flex items-center font-medium z-50">
        <div class="w-2 h-2 bg-green-400 rounded-full mr-3 animate-pulse"></div>
        {{ toastMessage }}
      </div>
    </transition>
  </div>
</template>

<style scoped>
@keyframes shimmer {
  0% { transform: translateX(-100%); }
  100% { transform: translateX(100%); }
}
.animate-shimmer {
  animation: shimmer 3s infinite;
}
</style>
