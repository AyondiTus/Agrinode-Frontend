<script setup>
import { useRouter } from 'vue-router'
import { useAppStore } from '@/stores/appStore'
import { Tractor, Factory, ArrowRight } from 'lucide-vue-next'

const router = useRouter()
const appStore = useAppStore()

const selectRole = (role) => {
  appStore.setRole(role)
  router.push('/login')
}
</script>

<template>
  <div class="min-h-screen flex flex-col items-center justify-center relative overflow-hidden bg-slate-50 p-6">
    <!-- Mesh Gradient Backgrounds -->
    <div class="absolute -top-40 -left-40 w-96 h-96 bg-green-500 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob"></div>
    <div class="absolute -bottom-40 -right-40 w-96 h-96 bg-yellow-500 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-2000"></div>
    <div class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-white rounded-full mix-blend-overlay filter blur-3xl opacity-50"></div>

    <div class="relative z-10 w-full max-w-5xl flex flex-col items-center animate-fade-in-up">
      <!-- Typography Hero Section -->
      <div class="text-center mb-16 px-4">
        <h1 class="text-4xl md:text-5xl lg:text-6xl font-black text-center bg-clip-text text-transparent bg-gradient-to-r from-green-700 to-green-500 tracking-tight leading-tight py-2">
          Mulai Perjalanan Anda Bersama AgriNode
        </h1>
        <p class="text-slate-500 mt-4 max-w-2xl mx-auto text-center text-lg md:text-xl font-medium">
          Satu platform, jutaan peluang. Pilih peran Anda untuk masuk ke ekosistem pintar kami.
        </p>
      </div>

      <!-- 3D Glassmorphism Role Cards -->
      <div class="flex flex-col md:flex-row gap-8 w-full justify-center px-4 max-w-4xl mx-auto">
        <!-- Card Petani -->
        <button 
          @click="selectRole('petani')"
          class="group relative w-full md:w-1/2 bg-white/80 backdrop-blur-lg border border-white/40 shadow-xl rounded-[2.5rem] p-10 text-left transition-all duration-500 ease-out hover:-translate-y-3 hover:shadow-2xl hover:shadow-green-500/20 focus:outline-none focus:ring-4 focus:ring-green-500/30 overflow-hidden"
        >
          <!-- Accent decoration inside card -->
          <div class="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-green-100 to-transparent rounded-bl-full opacity-50 transition-opacity group-hover:opacity-100"></div>
          
          <div class="relative z-10">
            <div class="inline-flex bg-green-50 p-5 rounded-full mb-6 ring-8 ring-white/50 group-hover:bg-green-100 transition-colors duration-300">
              <Tractor class="w-10 h-10 text-green-600 group-hover:scale-110 transition-transform duration-300" />
            </div>
            <h2 class="text-3xl font-bold text-slate-800 mb-3 group-hover:text-green-700 transition-colors duration-300">Saya Petani</h2>
            <p class="text-slate-500 text-base leading-relaxed mb-8">
              Jual hasil panen dengan harga terbaik, temukan mitra terpercaya, dan pantau cuaca lahan secara real-time.
            </p>
            <div class="flex items-center text-green-600 font-bold text-sm uppercase tracking-wider">
              Lanjutkan 
              <ArrowRight class="w-5 h-5 ml-2 transform group-hover:translate-x-2 transition-transform duration-300" />
            </div>
          </div>
        </button>

        <!-- Card Pembeli -->
        <button 
          @click="selectRole('pembeli')"
          class="group relative w-full md:w-1/2 bg-white/80 backdrop-blur-lg border border-white/40 shadow-xl rounded-[2.5rem] p-10 text-left transition-all duration-500 ease-out hover:-translate-y-3 hover:shadow-2xl hover:shadow-yellow-500/20 focus:outline-none focus:ring-4 focus:ring-yellow-500/30 overflow-hidden"
        >
          <!-- Accent decoration inside card -->
          <div class="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-yellow-100 to-transparent rounded-bl-full opacity-50 transition-opacity group-hover:opacity-100"></div>
          
          <div class="relative z-10">
            <div class="inline-flex bg-yellow-50 p-5 rounded-full mb-6 ring-8 ring-white/50 group-hover:bg-yellow-100 transition-colors duration-300">
              <Factory class="w-10 h-10 text-yellow-600 group-hover:scale-110 transition-transform duration-300" />
            </div>
            <h2 class="text-3xl font-bold text-slate-800 mb-3 group-hover:text-yellow-700 transition-colors duration-300">Saya Pembeli</h2>
            <p class="text-slate-500 text-base leading-relaxed mb-8">
              Akses komoditas berkualitas tinggi, amankan pasokan jangka panjang, dan bangun rantai pasok yang tangguh.
            </p>
            <div class="flex items-center text-yellow-600 font-bold text-sm uppercase tracking-wider">
              Lanjutkan 
              <ArrowRight class="w-5 h-5 ml-2 transform group-hover:translate-x-2 transition-transform duration-300" />
            </div>
          </div>
        </button>
      </div>

      <!-- Trust Badges Footer -->
      <div class="mt-20 flex flex-col items-center animate-fade-in-up" style="animation-fill-mode: both; animation-delay: 0.3s;">
        <div class="flex -space-x-3 mb-4">
          <img class="w-12 h-12 rounded-full border-4 border-slate-50 shadow-sm" src="https://ui-avatars.com/api/?name=Budi&background=005626&color=fff" alt="User 1" />
          <img class="w-12 h-12 rounded-full border-4 border-slate-50 shadow-sm" src="https://ui-avatars.com/api/?name=Siti&background=1f2937&color=fff" alt="User 2" />
          <img class="w-12 h-12 rounded-full border-4 border-slate-50 shadow-sm" src="https://ui-avatars.com/api/?name=Joko&background=005626&color=fff" alt="User 3" />
          <img class="w-12 h-12 rounded-full border-4 border-slate-50 shadow-sm" src="https://ui-avatars.com/api/?name=Agri&background=d97706&color=fff" alt="User 4" />
          <div class="w-12 h-12 rounded-full border-4 border-slate-50 bg-slate-100 flex items-center justify-center text-xs font-bold text-slate-600 shadow-sm z-10">+9k</div>
        </div>
        <p class="text-slate-400 text-sm font-medium">⭐ Dipercaya oleh 10.000+ Mitra & Petani Nusantara</p>
      </div>
    </div>
  </div>
</template>

<style scoped>
@keyframes blob {
  0% { transform: translate(0px, 0px) scale(1); }
  33% { transform: translate(30px, -50px) scale(1.1); }
  66% { transform: translate(-20px, 20px) scale(0.9); }
  100% { transform: translate(0px, 0px) scale(1); }
}

@keyframes fadeInUp {
  0% { opacity: 0; transform: translateY(30px); }
  100% { opacity: 1; transform: translateY(0); }
}

.animate-blob {
  animation: blob 7s infinite;
}

.animate-fade-in-up {
  animation: fadeInUp 0.8s ease-out forwards;
}

.animation-delay-2000 {
  animation-delay: 2s;
}
</style>
