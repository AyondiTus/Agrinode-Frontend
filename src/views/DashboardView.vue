<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAppStore } from '@/stores/appStore'
import { Line } from 'vue-chartjs'
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler } from 'chart.js'
import { DollarSign, FileText, Clock, ArrowRight, TrendingUp, Package, Truck, CloudRain, Thermometer, Sprout, Sparkles, Droplets, Sun, Wind, Coins, ChevronRight } from 'lucide-vue-next'

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler)

const router = useRouter()
const appStore = useAppStore()

const isLoading = ref(true)

// AI Farm Insights State
const showWeatherDetail = ref(false)
const showCapitalDetail = ref(false)

// ✅ SAFETY: Defensive computed with fallback
const totalRevenue = computed(() => {
  const contracts = appStore.masterContracts || []
  const total = contracts.reduce((sum, c) => sum + (c?.total || 0), 0)
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(total)
})

const activeContracts = computed(() => (appStore.masterContracts || []).length)

const inShipping = computed(() => {
  return (appStore.masterContracts || []).filter(c => c?.status === 'Sedang Dikirim').length
})

const completedTransactions = computed(() => {
  return (appStore.transactionHistory || []).filter(t => t?.status === 'Selesai').length
})

const chartData = ref({
  labels: ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun'],
  datasets: [{
    label: 'Indeks Harga Komoditas',
    data: [4200, 4350, 4800, 4600, 4900, 5100],
    borderColor: '#F5B041',
    backgroundColor: 'rgba(245, 176, 65, 0.1)',
    borderWidth: 3,
    fill: true,
    pointBackgroundColor: '#F5B041',
    pointBorderColor: '#fff',
    pointBorderWidth: 2,
    pointRadius: 4,
    pointHoverRadius: 6
  }]
})

const chartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { display: false },
    tooltip: {
      backgroundColor: '#005626',
      padding: 12,
      cornerRadius: 8,
      callbacks: {
        label: (ctx) => `Rp ${ctx.parsed.y.toLocaleString('id-ID')}/kg`
      }
    }
  },
  scales: {
    y: {
      border: { display: false },
      grid: { color: '#f3f4f6' },
      ticks: {
        callback: (value) => `Rp ${(value / 1000).toFixed(1)}rb`
      }
    },
    x: { border: { display: false }, grid: { display: false } }
  },
  elements: {
    line: { tension: 0.4 }
  }
}

onMounted(() => {
  // Simulate brief loading for skeleton effect
  setTimeout(() => {
    isLoading.value = false
  }, 800)
})

const goToContract = () => {
  router.push('/shared/contract')
}
</script>

<template>
  <div class="space-y-6">
    <!-- Header -->
    <div class="mb-8">
      <h1 class="text-3xl font-extrabold text-gray-900 tracking-tight">
        {{ appStore.userRole === 'petani' ? 'Halo Petani! 🌾' : 'Halo Mitra Pembeli! 🏢' }}
      </h1>
      <p class="text-gray-500 mt-2 text-lg">
        Ringkasan performa rantai pasok dan kondisi pasar hari ini.
      </p>
    </div>

    <!-- Skeleton Loading -->
    <div v-if="isLoading" class="space-y-6">
      <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div v-for="i in 3" :key="i" class="bg-white h-32 rounded-3xl p-6 shadow-sm border border-gray-100 animate-pulse">
        </div>
      </div>
      <div class="bg-white h-96 rounded-3xl shadow-sm border border-gray-100 animate-pulse p-6">
      </div>
    </div>

    <!-- Actual Content -->
    <div v-else class="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      
      <!-- INSIGHTS VIEW (All Roles) -->
      <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div class="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 flex flex-col justify-between group">
          <div class="flex justify-between items-start mb-4">
            <div>
              <p class="text-sm text-gray-500 font-medium">
                {{ appStore.userRole === 'petani' ? 'Total Potensi Pendapatan' : 'Total Pengeluaran B2B' }}
              </p>
              <h3 class="text-2xl md:text-3xl font-extrabold text-gray-900 mt-2">
                {{ totalRevenue }}
              </h3>
            </div>
            <div class="p-4 bg-green-50 text-primary rounded-2xl">
              <DollarSign class="w-6 h-6" />
            </div>
          </div>
        </div>

        <div class="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 flex flex-col justify-between group">
          <div class="flex justify-between items-start mb-4">
            <div>
              <p class="text-sm text-gray-500 font-medium">
                {{ appStore.userRole === 'petani' ? 'Kontrak Aktif' : 'Komoditas Diterima' }}
              </p>
              <h3 class="text-3xl font-extrabold text-gray-900 mt-2">
                {{ appStore.userRole === 'petani' ? activeContracts : completedTransactions + ' Item' }}
              </h3>
            </div>
            <div class="p-4 bg-blue-50 text-blue-600 rounded-2xl">
              <FileText class="w-6 h-6" />
            </div>
          </div>
        </div>

        <div class="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 flex flex-col justify-between group">
          <div class="flex justify-between items-start mb-4">
            <div>
              <p class="text-sm text-gray-500 font-medium">
                {{ appStore.userRole === 'petani' ? 'Dalam Pengiriman' : 'Efisiensi Nego' }}
              </p>
              <h3 class="text-3xl font-extrabold text-gray-900 mt-2" :class="{'text-green-500': appStore.userRole === 'pembeli'}">
                {{ appStore.userRole === 'petani' ? inShipping : '+15%' }}
              </h3>
            </div>
            <div class="p-4 bg-yellow-50 text-accent rounded-2xl">
              <Clock class="w-6 h-6" />
            </div>
          </div>
        </div>
      </div>

      <!-- ✨ AI FARM INSIGHTS ROW (Petani Only) -->
      <div v-if="appStore.userRole === 'petani'" class="relative">
        <div class="flex items-center space-x-2 mb-4">
          <Sparkles class="w-5 h-5 text-purple-500" />
          <h3 class="text-lg font-extrabold text-gray-900">AI Farm Insights</h3>
          <span class="px-2 py-0.5 bg-purple-100 text-purple-700 text-[10px] font-bold rounded-full uppercase tracking-wider">Smart</span>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <!-- Card 1: Cuaca & Lahan -->
          <div class="relative overflow-hidden rounded-3xl border border-indigo-100 shadow-sm bg-gradient-to-br from-indigo-50 via-blue-50 to-cyan-50 group hover:shadow-xl hover:shadow-indigo-500/10 transition-all duration-500">
            <div class="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-indigo-200/30 to-transparent rounded-bl-full"></div>
            
            <div class="p-6 relative z-10">
              <div class="flex items-start justify-between mb-4">
                <div class="flex items-center space-x-3">
                  <div class="w-12 h-12 bg-gradient-to-br from-indigo-500 to-blue-600 rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-500/20">
                    <CloudRain class="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <p class="text-sm font-extrabold text-gray-800">Prediksi Cuaca & Lahan</p>
                    <p class="text-[10px] text-gray-500">AI Agronomi • Jawa Timur</p>
                  </div>
                </div>
                <span class="px-2 py-1 bg-amber-100 text-amber-700 text-[10px] font-bold rounded-full">⚠️ Waspada</span>
              </div>

              <div class="bg-white/60 backdrop-blur-sm rounded-xl p-4 border border-white/80 mb-4 space-y-3">
                <div class="flex items-center space-x-3">
                  <CloudRain class="w-5 h-5 text-blue-500 flex-shrink-0" />
                  <p class="text-sm text-gray-700"><strong class="text-blue-700">Prediksi: Hujan Lebat</strong> besok siang (80% probabilitas)</p>
                </div>
                <div class="flex items-center space-x-3">
                  <Droplets class="w-5 h-5 text-cyan-500 flex-shrink-0" />
                  <p class="text-sm text-gray-700">Kelembapan tanah saat ini: <strong class="text-cyan-700">80%</strong> (Optimal untuk Padi)</p>
                </div>
                <div class="flex items-center space-x-3">
                  <Thermometer class="w-5 h-5 text-orange-500 flex-shrink-0" />
                  <p class="text-sm text-gray-700">Suhu: <strong>28°C</strong> • Angin: <strong>12 km/h</strong> arah Tenggara</p>
                </div>
              </div>

              <button 
                @click="showWeatherDetail = !showWeatherDetail"
                class="text-xs font-bold text-indigo-600 hover:text-indigo-700 flex items-center transition-colors"
              >
                {{ showWeatherDetail ? 'Tutup Detail' : 'Lihat Prakiraan 7 Hari' }}
                <ChevronRight class="w-3 h-3 ml-1 transition-transform" :class="showWeatherDetail ? 'rotate-90' : ''" />
              </button>

              <transition 
                enter-active-class="transition-all duration-300 ease-out"
                enter-from-class="max-h-0 opacity-0"
                enter-to-class="max-h-40 opacity-100"
                leave-active-class="transition-all duration-200 ease-in"
                leave-from-class="max-h-40 opacity-100"
                leave-to-class="max-h-0 opacity-0"
              >
                <div v-if="showWeatherDetail" class="mt-3 overflow-hidden">
                  <div class="grid grid-cols-7 gap-1">
                    <div v-for="(day, i) in ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min']" :key="i" class="text-center p-2 rounded-xl" :class="i === 1 ? 'bg-blue-100 border border-blue-200' : 'bg-white/50'">
                      <p class="text-[9px] text-gray-400 font-bold">{{ day }}</p>
                      <component :is="i === 1 || i === 2 ? CloudRain : i === 5 ? Wind : Sun" class="w-4 h-4 mx-auto my-1" :class="i === 1 || i === 2 ? 'text-blue-500' : 'text-amber-400'" />
                      <p class="text-[10px] font-bold text-gray-700">{{ [29, 27, 26, 30, 31, 28, 32][i] }}°</p>
                    </div>
                  </div>
                </div>
              </transition>
            </div>
          </div>

          <!-- Card 2: Sugesti Modal -->
          <div class="relative overflow-hidden rounded-3xl border border-emerald-100 shadow-sm bg-gradient-to-br from-emerald-50 via-green-50 to-teal-50 group hover:shadow-xl hover:shadow-emerald-500/10 transition-all duration-500">
            <div class="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-emerald-200/30 to-transparent rounded-bl-full"></div>

            <div class="p-6 relative z-10">
              <div class="flex items-start justify-between mb-4">
                <div class="flex items-center space-x-3">
                  <div class="w-12 h-12 bg-gradient-to-br from-emerald-500 to-green-600 rounded-2xl flex items-center justify-center shadow-lg shadow-emerald-500/20">
                    <Coins class="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <p class="text-sm font-extrabold text-gray-800">Estimasi Modal & Pupuk</p>
                    <p class="text-[10px] text-gray-500">AI Kalkulasi • Berdasarkan lahan Anda</p>
                  </div>
                </div>
                <span class="px-2 py-1 bg-green-100 text-green-700 text-[10px] font-bold rounded-full">💡 Saran</span>
              </div>

              <div class="bg-white/60 backdrop-blur-sm rounded-xl p-4 border border-white/80 mb-4 space-y-3">
                <div class="flex items-center space-x-3">
                  <Sprout class="w-5 h-5 text-green-600 flex-shrink-0" />
                  <p class="text-sm text-gray-700">Sisa lahan produktif: <strong class="text-green-700">2 Hektar</strong> (belum ditanami musim ini)</p>
                </div>
                <div class="flex items-center space-x-3">
                  <Coins class="w-5 h-5 text-amber-500 flex-shrink-0" />
                  <p class="text-sm text-gray-700">Estimasi modal pupuk: <strong class="text-amber-700">Rp 1.500.000</strong></p>
                </div>
                <div class="flex items-center space-x-3">
                  <TrendingUp class="w-5 h-5 text-emerald-500 flex-shrink-0" />
                  <p class="text-sm text-gray-700">Potensi hasil: <strong class="text-emerald-700">~8 Ton Padi</strong> (ROI: 340%)</p>
                </div>
              </div>

              <button 
                @click="showCapitalDetail = !showCapitalDetail"
                class="text-xs font-bold text-emerald-600 hover:text-emerald-700 flex items-center transition-colors"
              >
                {{ showCapitalDetail ? 'Tutup Rincian' : 'Lihat Rincian Biaya' }}
                <ChevronRight class="w-3 h-3 ml-1 transition-transform" :class="showCapitalDetail ? 'rotate-90' : ''" />
              </button>

              <transition
                enter-active-class="transition-all duration-300 ease-out"
                enter-from-class="max-h-0 opacity-0"
                enter-to-class="max-h-40 opacity-100"
                leave-active-class="transition-all duration-200 ease-in"
                leave-from-class="max-h-40 opacity-100"
                leave-to-class="max-h-0 opacity-0"
              >
                <div v-if="showCapitalDetail" class="mt-3 overflow-hidden">
                  <div class="bg-white/80 rounded-xl border border-gray-100 divide-y divide-gray-100">
                    <div class="flex justify-between items-center px-4 py-2.5">
                      <span class="text-xs text-gray-600">Pupuk Urea (200kg)</span>
                      <span class="text-xs font-bold text-gray-800">Rp 600.000</span>
                    </div>
                    <div class="flex justify-between items-center px-4 py-2.5">
                      <span class="text-xs text-gray-600">Pupuk NPK (150kg)</span>
                      <span class="text-xs font-bold text-gray-800">Rp 525.000</span>
                    </div>
                    <div class="flex justify-between items-center px-4 py-2.5">
                      <span class="text-xs text-gray-600">Pestisida Organik</span>
                      <span class="text-xs font-bold text-gray-800">Rp 250.000</span>
                    </div>
                    <div class="flex justify-between items-center px-4 py-2.5">
                      <span class="text-xs text-gray-600">Biaya Tenaga Kerja</span>
                      <span class="text-xs font-bold text-gray-800">Rp 125.000</span>
                    </div>
                    <div class="flex justify-between items-center px-4 py-2.5 bg-emerald-50">
                      <span class="text-xs font-bold text-emerald-700">Total Estimasi</span>
                      <span class="text-xs font-extrabold text-emerald-700">Rp 1.500.000</span>
                    </div>
                  </div>
                </div>
              </transition>
            </div>
          </div>
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <!-- Chart Section -->
        <div class="lg:col-span-2 bg-white rounded-3xl shadow-sm border border-gray-100 p-8">
          <div class="mb-6">
            <h3 class="text-xl font-bold text-gray-900">Grafik Tren Harga Komoditas</h3>
            <p class="text-sm text-gray-500 mt-1">Indeks rata-rata (Rp/kg) 6 bulan terakhir</p>
          </div>
          <div class="h-72 w-full relative">
            <Line :data="chartData" :options="chartOptions" />
          </div>
        </div>

        <!-- Active Contracts & Tasks Summary -->
        <div class="bg-white rounded-3xl shadow-sm border border-gray-100 p-8 flex flex-col">
          <div class="flex justify-between items-center mb-6">
            <h3 class="text-xl font-bold text-gray-900">
              {{ appStore.userRole === 'petani' ? 'Tugas Hari Ini' : 'Kontrak Terbaru' }}
            </h3>
            <button @click="goToContract" class="text-sm font-semibold text-primary hover:text-primary-dark transition-colors flex items-center">
              Lihat Semua <ArrowRight class="w-4 h-4 ml-1" />
            </button>
          </div>
          
          <!-- Tugas Hari Ini (Petani) -->
          <div v-if="appStore.userRole === 'petani'" class="flex-1 space-y-4 overflow-y-auto">
            <div v-for="contract in appStore.masterContracts" :key="contract.id" class="p-4 rounded-2xl border border-yellow-100 hover:bg-yellow-50 transition-colors flex justify-between items-center cursor-pointer" :class="contract.status === 'Menunggu Pengiriman' ? 'bg-yellow-50' : 'bg-blue-50 border-blue-100'">
              <div class="flex items-start space-x-3">
                <Truck v-if="contract.status === 'Sedang Dikirim'" class="w-5 h-5 text-blue-500 mt-0.5" />
                <Clock v-else class="w-5 h-5 text-accent mt-0.5" />
                <div>
                  <p class="font-bold text-gray-900 text-sm">{{ contract.status === 'Menunggu Pengiriman' ? 'Kirim' : 'Lacak' }} {{ contract.commodity }}</p>
                  <p class="text-xs text-gray-500 mt-1">{{ contract.qty }} ke {{ contract.buyer }} • {{ contract.expectedDate }}</p>
                </div>
              </div>
            </div>
          </div>

          <!-- Kontrak Terbaru (Pembeli) -->
          <div v-else class="flex-1 space-y-4 overflow-y-auto">
            <div v-for="contract in appStore.masterContracts" :key="contract.id" class="p-4 rounded-2xl border border-gray-50 hover:bg-gray-50 transition-colors flex justify-between items-center">
              <div>
                <p class="font-bold text-gray-900 text-sm">{{ contract.commodity }}</p>
                <p class="text-xs text-gray-500 mt-1">{{ contract.qty }} • {{ contract.farmer }}</p>
              </div>
              <div class="text-right">
                <p class="font-bold text-primary text-sm">{{ new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(contract.total) }}</p>
                <span class="text-[10px] px-2 py-0.5 rounded bg-blue-50 font-bold" :class="contract.status === 'Sedang Dikirim' ? 'text-blue-600' : 'text-accent'">{{ contract.status }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

    </div>
  </div>
</template>
