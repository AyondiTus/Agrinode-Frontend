<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAppStore } from '@/stores/appStore'
import { ArrowLeft, Loader2, ShieldCheck } from 'lucide-vue-next'

const router = useRouter()
const appStore = useAppStore()

const isLoading = ref(false)

const roleDisplay = computed(() => {
  if (appStore.userRole === 'petani') return 'Petani'
  if (appStore.userRole === 'pembeli') return 'Pembeli / Mitra'
  return 'Pengguna'
})

const handleGoogleLogin = () => {
  isLoading.value = true
  setTimeout(() => {
    isLoading.value = false
    router.push('/setup-profile')
  }, 1500)
}

const goBack = () => {
  router.push('/welcome')
}
</script>

<template>
  <div class="min-h-screen flex items-center justify-center relative overflow-hidden bg-slate-50 p-6">
    <!-- Mesh Gradient Backgrounds -->
    <div class="absolute top-0 right-0 w-96 h-96 bg-green-400 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob"></div>
    <div class="absolute bottom-0 left-0 w-96 h-96 bg-yellow-400 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-2000"></div>

    <div class="relative z-10 w-full max-w-lg animate-fade-in-up mt-12">
      <!-- Back Button -->
      <button @click="goBack" class="absolute -top-16 left-0 text-slate-500 hover:text-green-600 flex items-center text-sm font-medium transition-colors bg-white/50 px-5 py-2.5 rounded-full backdrop-blur-sm border border-white/40 shadow-sm hover:shadow-md hover:-translate-y-0.5">
        <ArrowLeft class="w-4 h-4 mr-2" />
        Kembali ke Pilihan Peran
      </button>

      <!-- Glassmorphism Card -->
      <div class="bg-white/80 backdrop-blur-xl border border-white/60 shadow-2xl rounded-[2.5rem] p-10 md:p-12 overflow-hidden relative group">
        <!-- Inner Glow -->
        <div class="absolute top-0 right-0 w-40 h-40 bg-gradient-to-bl from-green-100/50 to-transparent rounded-bl-full opacity-50"></div>
        
        <div class="relative z-10 text-center">
          <div class="inline-flex bg-gradient-to-br from-green-50 to-green-100 p-4 rounded-3xl mb-8 shadow-inner border border-white">
            <ShieldCheck class="w-12 h-12 text-green-600" />
          </div>
          
          <h1 class="text-3xl md:text-4xl font-extrabold text-slate-800 mb-4 tracking-tight">Selamat Datang</h1>
          <p class="text-slate-500 mb-10 text-lg leading-relaxed">
            Masuk dengan aman sebagai <strong class="text-green-600 font-bold bg-green-50 px-3 py-1.5 rounded-full whitespace-nowrap">{{ roleDisplay }}</strong>
          </p>

          <!-- Single Google Login Button -->
          <button 
            @click="handleGoogleLogin"
            :disabled="isLoading"
            class="w-full flex items-center justify-center py-4 px-6 border-2 border-slate-100 rounded-2xl shadow-sm bg-white hover:bg-slate-50 hover:border-green-200 hover:shadow-green-500/10 hover:-translate-y-1 font-bold text-slate-700 transition-all duration-300 focus:outline-none focus:ring-4 focus:ring-green-500/20 disabled:opacity-70 disabled:hover:translate-y-0 disabled:cursor-not-allowed group"
          >
            <Loader2 v-if="isLoading" class="w-6 h-6 animate-spin mr-3 text-green-600" />
            <svg v-else class="w-6 h-6 mr-3 transition-transform group-hover:scale-110" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
            </svg>
            <span class="text-lg">{{ isLoading ? 'Mengautentikasi...' : 'Lanjutkan dengan Google' }}</span>
          </button>
          
          <p class="mt-8 text-sm text-slate-400 font-medium mx-auto leading-relaxed">
            Sistem pendaftaran dan login kami digabungkan melalui Single Sign-On (SSO) Google untuk keamanan enterprise yang berlapis.
          </p>
        </div>
      </div>
      
      <!-- Footer Badges -->
      <div class="mt-8 flex justify-center items-center space-x-6 text-slate-400 text-sm font-semibold">
        <span class="flex items-center"><ShieldCheck class="w-4 h-4 mr-1 text-green-500" /> SSO Terenkripsi</span>
        <span class="w-1.5 h-1.5 bg-slate-300 rounded-full"></span>
        <span class="flex items-center"><ShieldCheck class="w-4 h-4 mr-1 text-green-500" /> Bebas Password</span>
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
  animation: fadeInUp 0.6s ease-out forwards;
}

.animation-delay-2000 {
  animation-delay: 2s;
}
</style>
