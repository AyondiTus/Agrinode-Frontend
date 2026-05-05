<script setup>
import { ref, reactive, computed } from 'vue'
import { useAppStore } from '@/stores/appStore'
import { User, Shield, CheckCircle2, AlertCircle, Edit2, X, Save, Trash2 } from 'lucide-vue-next'
import { performDeepClean } from '@/utils/deepClean'

const appStore = useAppStore()

// TABS
const activeTab = ref('datadiri') // 'datadiri' or 'keamanan'

// STATE
const isEditing = ref(false)
const isLoading = ref(false)
const showSuccessToast = ref(false)
const showErrorToast = ref(false)
const errorMessage = ref('')

// ✅ SAFETY: Use optional chaining + fallback for EVERY profile field
const formData = reactive({
  name: appStore.userProfile?.name || '',
  email: appStore.userProfile?.email || '',
  phone: appStore.userProfile?.phone || '',
  address: appStore.userProfile?.address || '',
  company_name: appStore.userProfile?.company_name || ''
})

const securityData = reactive({
  oldPassword: '',
  newPassword: '',
  confirmPassword: ''
})

// VALIDATION
const errors = reactive({
  phone: '',
  password: ''
})

const validatePhone = () => {
  const phoneRegex = /^[0-9]{10,14}$/
  if (!formData.phone) {
    errors.phone = 'Nomor HP wajib diisi'
  } else if (!phoneRegex.test(formData.phone)) {
    errors.phone = 'Format nomor HP tidak valid (hanya angka, 10-14 digit)'
  } else {
    errors.phone = ''
  }
}

const validatePassword = () => {
  if (securityData.newPassword && securityData.newPassword !== securityData.confirmPassword) {
    errors.password = 'Kombinasi password tidak cocok'
  } else {
    errors.password = ''
  }
}

const isFormValid = computed(() => {
  if (activeTab.value === 'datadiri') {
    return !errors.phone && formData.name && formData.phone && formData.email
  } else {
    return !errors.password && securityData.oldPassword && securityData.newPassword && securityData.confirmPassword
  }
})

// ✅ SAFETY: Null-safe computed for display
const profileAvatar = computed(() => appStore.userProfile?.avatar || 'https://ui-avatars.com/api/?name=User&background=005626&color=fff')
const profileName = computed(() => appStore.userProfile?.name || 'Pengguna')
const profileRole = computed(() => appStore.userProfile?.role || '-')

// ACTIONS
const toggleEdit = () => {
  if (isEditing.value) {
    // Cancel Edit -> Restore Data (with null-safe access)
    formData.name = appStore.userProfile?.name || ''
    formData.email = appStore.userProfile?.email || ''
    formData.phone = appStore.userProfile?.phone || ''
    formData.address = appStore.userProfile?.address || ''
    formData.company_name = appStore.userProfile?.company_name || ''
    errors.phone = ''
    errors.password = ''
    securityData.oldPassword = ''
    securityData.newPassword = ''
    securityData.confirmPassword = ''
  }
  isEditing.value = !isEditing.value
}

// ✅ SAFETY: try-catch wrapper on save
const saveChanges = () => {
  try {
    if (activeTab.value === 'datadiri') validatePhone()
    if (activeTab.value === 'keamanan') validatePassword()
    
    if (!isFormValid.value) return

    isLoading.value = true

    setTimeout(() => {
      try {
        if (activeTab.value === 'datadiri') {
          // ✅ SAFETY: Check that store object exists before writing
          if (appStore.userProfile) {
            appStore.userProfile.name = formData.name
            appStore.userProfile.email = formData.email
            appStore.userProfile.phone = formData.phone
            appStore.userProfile.address = formData.address
            appStore.userProfile.company_name = formData.company_name
          }
        } else {
          // simulate password save
          securityData.oldPassword = ''
          securityData.newPassword = ''
          securityData.confirmPassword = ''
        }
        
        isLoading.value = false
        isEditing.value = false
        showSuccessToast.value = true
        
        setTimeout(() => {
          showSuccessToast.value = false
        }, 3000)
      } catch (innerErr) {
        isLoading.value = false
        errorMessage.value = 'Terjadi kesalahan saat menyimpan data.'
        showErrorToast.value = true
        setTimeout(() => { showErrorToast.value = false }, 4000)
      }
    }, 1500)
  } catch (err) {
    isLoading.value = false
    errorMessage.value = 'Validasi gagal. Silakan periksa kembali data Anda.'
    showErrorToast.value = true
    setTimeout(() => { showErrorToast.value = false }, 4000)
  }
}
</script>

<template>
  <!-- ✅ SAFETY: Root guard — only render when profile is loaded -->
  <div v-if="appStore.userProfile" class="space-y-6 max-w-4xl mx-auto pb-20 relative">
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div>
        <h1 class="text-2xl font-bold text-gray-800">Pengaturan Profil</h1>
        <p class="text-gray-500 text-sm mt-1">Kelola data diri dan keamanan akun Anda.</p>
      </div>
      <button 
        v-if="!isEditing" 
        @click="toggleEdit" 
        class="px-6 py-2.5 bg-white border border-gray-200 text-gray-700 font-bold rounded-xl hover:bg-gray-50 transition-colors flex items-center justify-center shadow-sm"
      >
        <Edit2 class="w-4 h-4 mr-2" /> Ubah Profil
      </button>
      <div v-else class="flex items-center space-x-3">
        <button 
          @click="toggleEdit" 
          :disabled="isLoading"
          class="px-5 py-2.5 bg-white border border-gray-200 text-gray-600 font-bold rounded-xl hover:bg-gray-50 transition-colors flex items-center shadow-sm disabled:opacity-50"
        >
          <X class="w-4 h-4 mr-2" /> Batal
        </button>
        <button 
          @click="saveChanges" 
          :disabled="isLoading || !isFormValid"
          class="px-6 py-2.5 bg-primary hover:bg-primary-dark text-white font-bold rounded-xl transition-all flex items-center shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <span v-if="isLoading" class="flex items-center animate-pulse">
            <Save class="w-4 h-4 mr-2 opacity-50" /> Menyimpan...
          </span>
          <span v-else class="flex items-center">
            <Save class="w-4 h-4 mr-2" /> Simpan Perubahan
          </span>
        </button>
      </div>
    </div>

    <!-- Toast Notification: Success -->
    <transition name="slide-fade">
      <div v-if="showSuccessToast" class="fixed top-20 right-4 z-50 bg-gray-900 text-white px-6 py-3 rounded-xl shadow-2xl flex items-center space-x-3">
        <CheckCircle2 class="w-5 h-5 text-green-400" />
        <span class="text-sm font-medium">Profil berhasil diperbarui!</span>
      </div>
    </transition>

    <!-- Toast Notification: Error -->
    <transition name="slide-fade">
      <div v-if="showErrorToast" class="fixed top-20 right-4 z-50 bg-red-600 text-white px-6 py-3 rounded-xl shadow-2xl flex items-center space-x-3">
        <AlertCircle class="w-5 h-5 text-red-200" />
        <span class="text-sm font-medium">{{ errorMessage }}</span>
      </div>
    </transition>

    <div class="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
      <!-- Tabs Header -->
      <div class="flex border-b border-gray-100 bg-gray-50/50">
        <button 
          @click="activeTab = 'datadiri'"
          class="flex-1 sm:flex-none px-6 py-4 text-sm font-bold border-b-2 transition-colors flex items-center justify-center"
          :class="activeTab === 'datadiri' ? 'border-primary text-primary bg-white' : 'border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50'"
        >
          <User class="w-4 h-4 mr-2" /> Data Diri
        </button>
        <button 
          @click="activeTab = 'keamanan'"
          class="flex-1 sm:flex-none px-6 py-4 text-sm font-bold border-b-2 transition-colors flex items-center justify-center"
          :class="activeTab === 'keamanan' ? 'border-primary text-primary bg-white' : 'border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50'"
        >
          <Shield class="w-4 h-4 mr-2" /> Keamanan
        </button>
      </div>

      <!-- Tab Content: Data Diri -->
      <div v-if="activeTab === 'datadiri'" class="p-6 sm:p-8">
        <div class="flex items-center space-x-6 mb-8 pb-8 border-b border-gray-100">
          <img :src="profileAvatar" class="w-20 h-20 rounded-full border-2 border-gray-100 shadow-sm" />
          <div>
            <h2 class="text-xl font-bold text-gray-800">{{ profileName }}</h2>
            <p class="text-primary font-medium text-sm">{{ profileRole }}</p>
            <p v-if="isEditing" class="text-xs text-gray-500 mt-2 flex items-center"><AlertCircle class="w-3 h-3 mr-1"/> Foto profil diubah via Gravatar</p>
          </div>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div class="space-y-1">
            <label class="text-xs font-bold text-gray-500 uppercase tracking-wider">Nama Lengkap</label>
            <input 
              v-model="formData.name" 
              type="text" 
              :disabled="!isEditing || isLoading"
              class="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all text-sm disabled:opacity-60 disabled:bg-gray-100"
            />
          </div>
          
          <div class="space-y-1">
            <label class="text-xs font-bold text-gray-500 uppercase tracking-wider">Email</label>
            <input 
              v-model="formData.email" 
              type="email" 
              :disabled="!isEditing || isLoading"
              class="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all text-sm disabled:opacity-60 disabled:bg-gray-100"
            />
          </div>

          <div class="space-y-1">
            <label class="text-xs font-bold text-gray-500 uppercase tracking-wider">Nomor HP</label>
            <input 
              v-model="formData.phone" 
              @input="validatePhone"
              type="tel" 
              :disabled="!isEditing || isLoading"
              class="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all text-sm disabled:opacity-60 disabled:bg-gray-100"
              :class="{'border-red-300 focus:ring-red-500': errors.phone}"
            />
            <p v-if="errors.phone" class="text-xs text-red-500 mt-1 flex items-center">
              <AlertCircle class="w-3 h-3 mr-1" /> {{ errors.phone }}
            </p>
          </div>

          <div class="space-y-1">
            <label class="text-xs font-bold text-gray-500 uppercase tracking-wider">Nama Perusahaan/Lahan</label>
            <input 
              v-model="formData.company_name" 
              type="text" 
              :disabled="!isEditing || isLoading"
              class="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all text-sm disabled:opacity-60 disabled:bg-gray-100"
            />
          </div>

          <div class="space-y-1 sm:col-span-2">
            <label class="text-xs font-bold text-gray-500 uppercase tracking-wider">Alamat Lengkap</label>
            <textarea 
              v-model="formData.address" 
              rows="3"
              :disabled="!isEditing || isLoading"
              class="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all text-sm disabled:opacity-60 disabled:bg-gray-100 resize-none"
            ></textarea>
          </div>
        </div>
      </div>

      <!-- Tab Content: Keamanan -->
      <div v-if="activeTab === 'keamanan'" class="p-6 sm:p-8">
        <div v-if="!isEditing" class="text-center py-12">
          <Shield class="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 class="text-lg font-bold text-gray-800">Ubah Kata Sandi</h3>
          <p class="text-sm text-gray-500 mt-2">Klik tombol "Ubah Profil" di atas untuk memperbarui kata sandi Anda.</p>
        </div>
        
        <div v-else class="max-w-md mx-auto space-y-5 py-4">
          <div class="space-y-1">
            <label class="text-xs font-bold text-gray-500 uppercase tracking-wider">Password Saat Ini</label>
            <input 
              v-model="securityData.oldPassword" 
              type="password" 
              :disabled="isLoading"
              class="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all text-sm"
            />
          </div>
          
          <div class="space-y-1">
            <label class="text-xs font-bold text-gray-500 uppercase tracking-wider">Password Baru</label>
            <input 
              v-model="securityData.newPassword" 
              @input="validatePassword"
              type="password" 
              :disabled="isLoading"
              class="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all text-sm"
            />
          </div>

          <div class="space-y-1">
            <label class="text-xs font-bold text-gray-500 uppercase tracking-wider">Konfirmasi Password Baru</label>
            <input 
              v-model="securityData.confirmPassword" 
              @input="validatePassword"
              type="password" 
              :disabled="isLoading"
              class="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all text-sm"
              :class="{'border-red-300 focus:ring-red-500': errors.password}"
            />
            <p v-if="errors.password" class="text-xs text-red-500 mt-1 flex items-center">
              <AlertCircle class="w-3 h-3 mr-1" /> {{ errors.password }}
            </p>
          </div>
        </div>
      </div>
    </div>

    <!-- Maintenance Zone -->
    <div class="mt-8 bg-red-50/50 border border-red-100 rounded-3xl p-6 sm:p-8">
      <h3 class="text-lg font-bold text-red-800 mb-2">Bantuan & Pemeliharaan</h3>
      <p class="text-sm text-red-600/80 mb-6">Tombol ini akan menghapus sisa memori browser untuk mengoptimalkan tampilan aplikasi. Data akun Anda di server akan tetap aman.</p>
      
      <button 
        @click="performDeepClean" 
        class="px-6 py-3 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl shadow-sm transition-all flex items-center justify-center sm:justify-start w-full sm:w-auto"
      >
        <Trash2 class="w-5 h-5 mr-2" /> 🧹 Bersihkan Cache Aplikasi (Deep Clean)
      </button>
    </div>
  </div>

  <!-- ✅ SAFETY: Fallback if profile is somehow null -->
  <div v-else class="flex flex-col items-center justify-center min-h-[60vh] text-center">
    <div class="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4 animate-pulse">
      <User class="w-8 h-8 text-gray-300" />
    </div>
    <p class="text-gray-500 font-medium">Memuat data profil...</p>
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
