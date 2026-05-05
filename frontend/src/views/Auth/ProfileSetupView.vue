<script setup>
import { ref, computed, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useAppStore } from '@/stores/appStore'

const router = useRouter()
const appStore = useAppStore()

const formData = ref({
  phone: '',
  province: 'Jawa Timur',
  kabupaten: '',
  kota: '',
  kecamatan: '',
  address: ''
})

const isSubmitting = ref(false)

// =====================================================
// MASTER DATA WILAYAH JAWA TIMUR (Cascading Dropdown)
// =====================================================

const provinces = ['Jawa Timur']

// Kabupaten di Jawa Timur
const kabupatenList = [
  'Bangkalan', 'Banyuwangi', 'Blitar', 'Bojonegoro', 'Bondowoso',
  'Gresik', 'Jember', 'Jombang', 'Kediri', 'Lamongan',
  'Lumajang', 'Madiun', 'Magetan', 'Malang', 'Mojokerto',
  'Nganjuk', 'Ngawi', 'Pacitan', 'Pamekasan', 'Pasuruan',
  'Ponorogo', 'Probolinggo', 'Sampang', 'Sidoarjo', 'Situbondo',
  'Sumenep', 'Trenggalek', 'Tuban', 'Tulungagung'
]

// Kota per Kabupaten
const kotaMap = {
  'Bangkalan': ['Bangkalan', 'Kamal', 'Arosbaya', 'Tanah Merah'],
  'Banyuwangi': ['Banyuwangi', 'Genteng', 'Rogojampi', 'Muncar', 'Kalipuro'],
  'Blitar': ['Blitar', 'Wlingi', 'Kanigoro', 'Garum', 'Srengat'],
  'Bojonegoro': ['Bojonegoro', 'Padangan', 'Baureno', 'Sumberejo', 'Kapas'],
  'Bondowoso': ['Bondowoso', 'Tamanan', 'Tapen', 'Wonosari'],
  'Gresik': ['Gresik', 'Kebomas', 'Manyar', 'Driyorejo', 'Cerme', 'Menganti'],
  'Jember': ['Jember', 'Tanggul', 'Ambulu', 'Balung', 'Kencong', 'Rambipuji'],
  'Jombang': ['Jombang', 'Mojoagung', 'Ploso', 'Peterongan', 'Ngoro'],
  'Kediri': ['Kediri', 'Pare', 'Gampengrejo', 'Ngadiluwih', 'Wates'],
  'Lamongan': ['Lamongan', 'Babat', 'Paciran', 'Brondong', 'Sukodadi'],
  'Lumajang': ['Lumajang', 'Yosowilangun', 'Pasirian', 'Tempursari'],
  'Madiun': ['Madiun', 'Caruban', 'Mejayan', 'Saradan', 'Dolopo'],
  'Magetan': ['Magetan', 'Plaosan', 'Panekan', 'Kawedanan', 'Maospati'],
  'Malang': ['Malang', 'Batu', 'Kepanjen', 'Turen', 'Singosari', 'Lawang', 'Dampit', 'Gondanglegi'],
  'Mojokerto': ['Mojokerto', 'Mojosari', 'Sooko', 'Gedeg', 'Jetis', 'Trowulan'],
  'Nganjuk': ['Nganjuk', 'Kertosono', 'Baron', 'Tanjunganom', 'Berbek'],
  'Ngawi': ['Ngawi', 'Karangjati', 'Paron', 'Jogorogo', 'Kendal'],
  'Pacitan': ['Pacitan', 'Punung', 'Donorojo', 'Ngadirojo'],
  'Pamekasan': ['Pamekasan', 'Tlanakan', 'Pademawu', 'Waru'],
  'Pasuruan': ['Pasuruan', 'Bangil', 'Pandaan', 'Gempol', 'Beji', 'Purwosari'],
  'Ponorogo': ['Ponorogo', 'Jetis', 'Siman', 'Babadan', 'Slahung'],
  'Probolinggo': ['Probolinggo', 'Kraksaan', 'Tongas', 'Leces', 'Dringu'],
  'Sampang': ['Sampang', 'Camplong', 'Torjun', 'Omben'],
  'Sidoarjo': ['Sidoarjo', 'Waru', 'Taman', 'Gedangan', 'Candi', 'Buduran', 'Krian', 'Tanggulangin'],
  'Situbondo': ['Situbondo', 'Panji', 'Besuki', 'Asembagus'],
  'Sumenep': ['Sumenep', 'Kalianget', 'Ambunten', 'Lenteng'],
  'Trenggalek': ['Trenggalek', 'Pogalan', 'Tugu', 'Karangan'],
  'Tuban': ['Tuban', 'Jenu', 'Palang', 'Semanding', 'Merakurak'],
  'Tulungagung': ['Tulungagung', 'Boyolangu', 'Kedungwaru', 'Ngunut', 'Kalidawir']
}

// Kecamatan per Kota
const kecamatanMap = {
  // Surabaya area
  'Sidoarjo': ['Sidoarjo', 'Lemahputro', 'Magersari', 'Celep', 'Pucang'],
  'Waru': ['Waru', 'Pepelegi', 'Tropodo', 'Tambak Sumur', 'Medaeng'],
  'Taman': ['Taman', 'Sepanjang', 'Ngelom', 'Trosobo', 'Kletek'],
  'Gedangan': ['Gedangan', 'Sruni', 'Ketajen', 'Kragan'],
  'Candi': ['Candi', 'Sugihwaras', 'Durungbedug', 'Kedungpeluk'],
  'Buduran': ['Buduran', 'Siwalan Panji', 'Prasung', 'Wadungasri'],
  'Krian': ['Krian', 'Sidomulyo', 'Kemasan', 'Terung Wetan'],
  'Tanggulangin': ['Tanggulangin', 'Kedensari', 'Kludan', 'Banjar Panji'],
  // Malang area
  'Malang': ['Klojen', 'Blimbing', 'Lowokwaru', 'Sukun', 'Kedungkandang'],
  'Batu': ['Batu', 'Junrejo', 'Bumiaji'],
  'Kepanjen': ['Kepanjen', 'Ardirejo', 'Kedungpedaringan', 'Mangunrejo'],
  'Turen': ['Turen', 'Sanankerto', 'Talok', 'Sedayu'],
  'Singosari': ['Singosari', 'Pagentan', 'Candirenggo', 'Ardimulyo'],
  'Lawang': ['Lawang', 'Kalirejo', 'Turirejo', 'Ketindan'],
  'Dampit': ['Dampit', 'Pamotan', 'Srimulyo', 'Amadanom'],
  'Gondanglegi': ['Gondanglegi', 'Putat Lor', 'Panggungrejo'],
  // Gresik area
  'Gresik': ['Gresik', 'Kebungson', 'Pekelingan', 'Lumpur'],
  'Kebomas': ['Kebomas', 'Randuagung', 'Singorejo', 'Gending'],
  'Manyar': ['Manyar', 'Sukomulyo', 'Pongangan', 'Banyuwangi'],
  'Driyorejo': ['Driyorejo', 'Cangkir', 'Krikilan', 'Bambe'],
  'Cerme': ['Cerme', 'Morowudi', 'Tambakberas'],
  'Menganti': ['Menganti', 'Hulaan', 'Bringkang', 'Drancang'],
  // Jember area
  'Jember': ['Patrang', 'Sumbersari', 'Kaliwates', 'Ajung'],
  'Tanggul': ['Tanggul Kulon', 'Tanggul Wetan', 'Manggisan'],
  'Ambulu': ['Ambulu', 'Sabrang', 'Pontang', 'Tegalsari'],
  'Balung': ['Balung Kidul', 'Balung Lor', 'Curahlele'],
  'Kencong': ['Kencong', 'Cakru', 'Wonorejo'],
  'Rambipuji': ['Rambipuji', 'Pecoro', 'Rambigundam'],
  // Kediri area
  'Kediri': ['Mojoroto', 'Kota', 'Pesantren'],
  'Pare': ['Pare', 'Darungan', 'Sumberdadap', 'Tertek'],
  'Gampengrejo': ['Gampengrejo', 'Badas', 'Banaran'],
  'Ngadiluwih': ['Ngadiluwih', 'Manisrenggo', 'Wonorejo'],
  'Wates': ['Wates', 'Dandong', 'Tiripan'],
  // Pasuruan area
  'Pasuruan': ['Bugulkidul', 'Gadingrejo', 'Purworejo', 'Panggungrejo'],
  'Bangil': ['Bangil', 'Kersikan', 'Kalirejo', 'Kolursari'],
  'Pandaan': ['Pandaan', 'Jogosari', 'Kutorejo', 'Tawangsari'],
  'Gempol': ['Gempol', 'Watukosek', 'Kepulungan'],
  'Beji': ['Beji', 'Gununggangsir', 'Kedungringin'],
  'Purwosari': ['Purwosari', 'Cendono', 'Sengon'],
  // Banyuwangi area
  'Banyuwangi': ['Banyuwangi', 'Penganjuran', 'Tukangkayu', 'Sobo'],
  'Genteng': ['Genteng Kulon', 'Genteng Wetan', 'Setail'],
  'Rogojampi': ['Rogojampi', 'Gladag', 'Mangir'],
  'Muncar': ['Muncar', 'Kedungrejo', 'Sumberberas'],
  'Kalipuro': ['Kalipuro', 'Gombengsari', 'Bulusan'],
  // Bojonegoro area
  'Bojonegoro': ['Bojonegoro', 'Klangon', 'Mojokampung', 'Kadipaten'],
  'Padangan': ['Padangan', 'Kuncen', 'Dengok'],
  'Baureno': ['Baureno', 'Blongsong', 'Pasinan'],
  'Sumberejo': ['Sumberejo', 'Sumuragung', 'Margoagung'],
  'Kapas': ['Kapas', 'Tikusan', 'Mojodeso'],
  // Jombang area
  'Jombang': ['Jombang', 'Dapur Kejambon', 'Pulo Lor', 'Sengon'],
  'Mojoagung': ['Mojoagung', 'Miagan', 'Jatigedong'],
  'Ploso': ['Ploso', 'Losari', 'Rejoagung'],
  'Peterongan': ['Peterongan', 'Sumberagung', 'Morosunggingan'],
  'Ngoro': ['Ngoro', 'Pulorejo', 'Gdeg'],
  // Lamongan area
  'Lamongan': ['Lamongan', 'Jetis', 'Tumenggungan'],
  'Babat': ['Babat', 'Plaosan', 'Keyongan'],
  'Paciran': ['Paciran', 'Kranji', 'Sendangagung'],
  'Brondong': ['Brondong', 'Labuhan', 'Lohgung'],
  'Sukodadi': ['Sukodadi', 'Kedungpring', 'Tlogorejo'],
  // Fallback default
  'default': ['Kecamatan 1', 'Kecamatan 2', 'Kecamatan 3']
}

// Cascading computed
const availableKota = computed(() => {
  if (!formData.value.kabupaten) return []
  return kotaMap[formData.value.kabupaten] || []
})

const availableKecamatan = computed(() => {
  if (!formData.value.kota) return []
  return kecamatanMap[formData.value.kota] || kecamatanMap['default']
})

// Reset child when parent changes
watch(() => formData.value.kabupaten, () => {
  formData.value.kota = ''
  formData.value.kecamatan = ''
})

watch(() => formData.value.kota, () => {
  formData.value.kecamatan = ''
})

const handleSubmit = () => {
  isSubmitting.value = true
  setTimeout(() => {
    isSubmitting.value = false
    appStore.completeLogin()
    router.push('/dashboard')
  }, 1000)
}
</script>

<template>
  <div class="min-h-screen flex items-center justify-center relative overflow-hidden bg-slate-50 p-4 md:p-6">
    <!-- Mesh Gradient BG -->
    <div class="absolute top-0 left-0 w-80 h-80 bg-green-400 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob"></div>
    <div class="absolute bottom-0 right-0 w-80 h-80 bg-yellow-400 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000"></div>

    <div class="relative z-10 w-full max-w-2xl">
      <div class="bg-white/80 backdrop-blur-xl border border-white/60 rounded-[2.5rem] shadow-2xl overflow-hidden">
        <div class="p-8 md:p-10">
          <!-- Header -->
          <div class="mb-8">
            <div class="w-12 h-12 bg-gradient-to-br from-green-50 to-green-100 rounded-2xl flex items-center justify-center mb-6 shadow-inner border border-white">
              <span class="text-2xl">📝</span>
            </div>
            <h1 class="text-3xl font-extrabold text-gray-900 mb-2">Lengkapi Data Anda</h1>
            <p class="text-gray-500">
              Hanya butuh beberapa detail lagi agar pengalaman Anda di AgriNode maksimal.
            </p>
          </div>

          <form @submit.prevent="handleSubmit" class="space-y-5">
            <!-- Phone -->
            <div>
              <label class="block text-sm font-semibold text-gray-700 mb-1.5">Nomor WhatsApp Aktif</label>
              <div class="relative">
                <span class="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 font-medium">+62</span>
                <input 
                  v-model="formData.phone" 
                  type="tel" 
                  required
                  placeholder="81234567890"
                  class="w-full pl-12 pr-4 py-3 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all placeholder:text-gray-400 text-gray-900 bg-white"
                />
              </div>
            </div>

            <!-- Provinsi (Locked) -->
            <div>
              <label class="block text-sm font-semibold text-gray-700 mb-1.5">Provinsi</label>
              <div class="relative">
                <select 
                  v-model="formData.province"
                  disabled
                  class="w-full px-4 py-3 border border-gray-200 rounded-2xl text-gray-700 appearance-none bg-gray-50 cursor-not-allowed font-medium"
                >
                  <option v-for="prov in provinces" :key="prov" :value="prov">{{ prov }}</option>
                </select>
                <div class="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-gray-400">
                  <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"></path></svg>
                </div>
              </div>
            </div>

            <!-- Kabupaten -->
            <div>
              <label class="block text-sm font-semibold text-gray-700 mb-1.5">Kabupaten</label>
              <div class="relative">
                <select 
                  v-model="formData.kabupaten"
                  required
                  class="w-full px-4 py-3 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all text-gray-900 appearance-none bg-white"
                >
                  <option value="" disabled selected>Pilih Kabupaten</option>
                  <option v-for="kab in kabupatenList" :key="kab" :value="kab">{{ kab }}</option>
                </select>
                <div class="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-gray-500">
                  <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path></svg>
                </div>
              </div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
              <!-- Kota -->
              <div>
                <label class="block text-sm font-semibold text-gray-700 mb-1.5">Kota</label>
                <div class="relative">
                  <select 
                    v-model="formData.kota"
                    required
                    :disabled="!formData.kabupaten"
                    class="w-full px-4 py-3 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all text-gray-900 appearance-none bg-white disabled:bg-gray-50 disabled:text-gray-400 disabled:cursor-not-allowed"
                  >
                    <option value="" disabled selected>{{ formData.kabupaten ? 'Pilih Kota' : 'Pilih Kabupaten dulu' }}</option>
                    <option v-for="k in availableKota" :key="k" :value="k">{{ k }}</option>
                  </select>
                  <div class="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-gray-500">
                    <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path></svg>
                  </div>
                </div>
              </div>

              <!-- Kecamatan -->
              <div>
                <label class="block text-sm font-semibold text-gray-700 mb-1.5">Kecamatan</label>
                <div class="relative">
                  <select 
                    v-model="formData.kecamatan"
                    required
                    :disabled="!formData.kota"
                    class="w-full px-4 py-3 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all text-gray-900 appearance-none bg-white disabled:bg-gray-50 disabled:text-gray-400 disabled:cursor-not-allowed"
                  >
                    <option value="" disabled selected>{{ formData.kota ? 'Pilih Kecamatan' : 'Pilih Kota dulu' }}</option>
                    <option v-for="kec in availableKecamatan" :key="kec" :value="kec">{{ kec }}</option>
                  </select>
                  <div class="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-gray-500">
                    <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path></svg>
                  </div>
                </div>
              </div>
            </div>

            <!-- Address -->
            <div>
              <label class="block text-sm font-semibold text-gray-700 mb-1.5">Alamat Lengkap</label>
              <textarea 
                v-model="formData.address" 
                required
                rows="3"
                placeholder="Nama jalan, RT/RW, kelurahan, nomor rumah..."
                class="w-full px-4 py-3 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all placeholder:text-gray-400 text-gray-900 resize-none bg-white"
              ></textarea>
            </div>

            <button 
              type="submit" 
              :disabled="isSubmitting"
              class="w-full flex items-center justify-center bg-primary hover:bg-primary-dark text-white font-semibold py-4 px-4 rounded-2xl shadow-lg shadow-primary/30 transition-all transform hover:-translate-y-0.5 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary mt-6 disabled:opacity-70 disabled:transform-none"
            >
              <span v-if="!isSubmitting">Mulai Gunakan AgriNode 🚀</span>
              <span v-else class="flex items-center">
                <svg class="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                Menyiapkan Ruang Kerja...
              </span>
            </button>
          </form>

        </div>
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
.animate-blob {
  animation: blob 7s infinite;
}
.animation-delay-2000 {
  animation-delay: 2s;
}
</style>
