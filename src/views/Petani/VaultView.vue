<script setup>
import { ref, computed } from 'vue'
import { HardDrive, Plus, Save, FileSpreadsheet, Image as ImageIcon, X, Upload, FileUp, AlertTriangle, CheckCircle2, Trash2, Download } from 'lucide-vue-next'
import * as XLSX from 'xlsx'

// State: Apakah sudah ada data Excel yang dimuat
const hasData = ref(false)
const fileName = ref('')

// Baris pertama adalah Header (string array)
// Baris berikutnya adalah Data Row (object array) untuk menampung teks & foto
const headers = ref([])
const bodyData = ref([])

const isSaving = ref(false)
const isUploading = ref(false)
const isDragging = ref(false)
const showToast = ref(false)
const toastMessage = ref('')
const toastType = ref('success') // 'success' or 'error'
const fileInput = ref(null)

// Validasi file Excel
const ALLOWED_TYPES = [
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', // .xlsx
  'application/vnd.ms-excel', // .xls
  '.xlsx', '.xls'
]
const MAX_FILE_SIZE = 10 * 1024 * 1024 // 10MB max for Excel files

const triggerFileInput = () => {
  fileInput.value?.click()
}

const processExcelFile = (file) => {
  // Validasi tipe file
  const ext = file.name.split('.').pop().toLowerCase()
  if (ext !== 'xlsx' && ext !== 'xls') {
    showNotification('error', '❌ Format file tidak didukung! Hanya file .xlsx dan .xls yang diperbolehkan.')
    return
  }

  // Validasi ukuran
  if (file.size > MAX_FILE_SIZE) {
    showNotification('error', '❌ File terlalu besar! Maksimal 10MB.')
    return
  }

  isUploading.value = true
  fileName.value = file.name

  const reader = new FileReader()
  reader.onload = (e) => {
    try {
      const data = new Uint8Array(e.target.result)
      const workbook = XLSX.read(data, { type: 'array' })

      // Ambil sheet pertama
      const firstSheetName = workbook.SheetNames[0]
      const worksheet = workbook.Sheets[firstSheetName]

      // Convert ke JSON array (header: 1 = array of arrays)
      const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1, defval: '' })

      if (!jsonData || jsonData.length === 0) {
        showNotification('error', '❌ File Excel kosong! Tidak ada data untuk ditampilkan.')
        isUploading.value = false
        return
      }

      // Baris pertama = header
      const rawHeaders = jsonData[0].map(h => String(h || '').trim())
      headers.value = rawHeaders.length > 0 ? rawHeaders : ['Kolom 1']

      // Baris selanjutnya = data
      const rawBody = jsonData.slice(1).filter(row => row.some(cell => cell !== ''))
      bodyData.value = rawBody.map(row => {
        // Pastikan setiap baris memiliki jumlah kolom yang sama dengan header
        const normalizedRow = []
        for (let i = 0; i < headers.value.length; i++) {
          normalizedRow.push({
            text: row[i] !== undefined ? String(row[i]) : '',
            image: null
          })
        }
        return normalizedRow
      })

      hasData.value = true
      isUploading.value = false
      showNotification('success', `✅ File "${file.name}" berhasil dimuat! ${headers.value.length} kolom, ${bodyData.value.length} baris data.`)
    } catch (err) {
      console.error('Excel parse error:', err)
      isUploading.value = false
      showNotification('error', '❌ Gagal membaca file Excel. Pastikan file tidak rusak atau terenkripsi.')
    }
  }
  reader.onerror = () => {
    isUploading.value = false
    showNotification('error', '❌ Terjadi kesalahan saat membaca file.')
  }
  reader.readAsArrayBuffer(file)
}

const handleExcelUpload = (event) => {
  const file = event.target.files[0]
  if (file) processExcelFile(file)
  // Reset input agar bisa upload file yang sama lagi
  event.target.value = ''
}

// Drag & Drop handlers
const onDragOver = (e) => {
  e.preventDefault()
  isDragging.value = true
}
const onDragLeave = () => {
  isDragging.value = false
}
const onDrop = (e) => {
  e.preventDefault()
  isDragging.value = false
  const file = e.dataTransfer.files[0]
  if (file) processExcelFile(file)
}

const showNotification = (type, message) => {
  toastType.value = type
  toastMessage.value = message
  showToast.value = true
  setTimeout(() => showToast.value = false, 4000)
}

const addKolom = () => {
  headers.value.push('')
  bodyData.value.forEach(row => {
    row.push({ text: '', image: null })
  })
}

const addBaris = () => {
  const colCount = headers.value.length
  const newRow = Array.from({ length: colCount }, () => ({ text: '', image: null }))
  bodyData.value.push(newRow)
}

const saveExcel = () => {
  isSaving.value = true
  setTimeout(() => {
    isSaving.value = false
    showNotification('success', '✅ Data berhasil disimpan!')
    console.log('Data Tersimpan:', { headers: headers.value, data: bodyData.value })
  }, 1500)
}

const exportExcel = () => {
  const exportData = [headers.value]
  bodyData.value.forEach(row => {
    exportData.push(row.map(cell => cell.text))
  })
  const ws = XLSX.utils.aoa_to_sheet(exportData)
  const wb = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(wb, ws, 'Data Panen')
  XLSX.writeFile(wb, `AgriNode_Export_${new Date().toISOString().slice(0,10)}.xlsx`)
  showNotification('success', '📥 File Excel berhasil diunduh!')
}

const resetData = () => {
  hasData.value = false
  headers.value = []
  bodyData.value = []
  fileName.value = ''
}

const handleImageUpload = (event, rowIndex, colIndex) => {
  const file = event.target.files[0]
  if (file) {
    // Validasi 2MB Limit
    if (file.size > 2 * 1024 * 1024) {
      showNotification('error', '❌ Ukuran foto maksimal 2MB!')
      event.target.value = ''
      return
    }

    const reader = new FileReader()
    reader.onload = (e) => {
      bodyData.value[rowIndex][colIndex].image = e.target.result
    }
    reader.readAsDataURL(file)
  }
}

const removeImage = (rowIndex, colIndex) => {
  bodyData.value[rowIndex][colIndex].image = null
}
</script>

<template>
  <div class="space-y-6 max-w-7xl mx-auto pb-20">
    <!-- Header -->
    <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
      <div>
        <h1 class="text-2xl font-bold text-gray-800 flex items-center">
          <HardDrive class="w-6 h-6 mr-2 text-primary" /> Brankas Excel (Vault)
        </h1>
        <p class="text-gray-500 text-sm mt-1">Upload file Excel dari luar, lalu edit langsung di browser. Format akan mengikuti struktur file Anda.</p>
      </div>
      <div v-if="hasData" class="flex items-center space-x-2">
        <button @click="resetData" class="px-4 py-2 bg-white border border-red-200 text-red-600 hover:bg-red-50 rounded-xl text-sm font-medium transition-colors shadow-sm flex items-center">
          <Trash2 class="w-4 h-4 mr-1" /> Ganti File
        </button>
        <button @click="addKolom" class="px-4 py-2 bg-white border border-gray-200 text-gray-700 hover:bg-gray-50 rounded-xl text-sm font-medium transition-colors shadow-sm flex items-center">
          <Plus class="w-4 h-4 mr-1" /> Kolom
        </button>
        <button @click="exportExcel" class="px-4 py-2 bg-white border border-blue-200 text-blue-600 hover:bg-blue-50 rounded-xl text-sm font-medium transition-colors shadow-sm flex items-center">
          <Download class="w-4 h-4 mr-1" /> Export
        </button>
      </div>
    </div>

    <!-- ========================================== -->
    <!-- UPLOAD ZONE (Tampil jika belum ada data) -->
    <!-- ========================================== -->
    <div v-if="!hasData" class="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
      <div class="p-4 border-b border-gray-50 bg-gray-50/50 flex items-center">
        <Upload class="w-5 h-5 text-primary mr-2" />
        <h3 class="font-semibold text-gray-700 text-sm">Upload File Excel</h3>
      </div>

      <div 
        class="p-8 md:p-12"
        @dragover="onDragOver"
        @dragleave="onDragLeave"
        @drop="onDrop"
      >
        <div 
          class="border-2 border-dashed rounded-3xl p-10 md:p-16 text-center transition-all duration-300 cursor-pointer"
          :class="isDragging 
            ? 'border-primary bg-green-50 scale-[1.01] shadow-lg shadow-green-500/10' 
            : 'border-gray-200 hover:border-primary hover:bg-green-50/30'"
          @click="triggerFileInput"
        >
          <input 
            ref="fileInput"
            type="file" 
            accept=".xlsx,.xls" 
            class="hidden" 
            @change="handleExcelUpload" 
          />

          <!-- Upload Icon -->
          <div v-if="!isUploading" class="flex flex-col items-center">
            <div class="w-20 h-20 bg-gradient-to-br from-green-50 to-emerald-100 rounded-3xl flex items-center justify-center mb-6 shadow-inner border border-white">
              <FileUp class="w-10 h-10 text-primary" />
            </div>
            <h3 class="text-xl font-bold text-gray-800 mb-2">Drag & Drop file Excel Anda di sini</h3>
            <p class="text-gray-500 text-sm mb-6 max-w-md">
              Atau klik untuk memilih file. Format yang didukung: <strong>.xlsx</strong> dan <strong>.xls</strong>. 
              Maksimal <strong>10MB</strong>.
            </p>
            <div class="flex items-center space-x-3 text-xs text-gray-400">
              <span class="px-3 py-1.5 bg-gray-100 rounded-full font-medium">.xlsx</span>
              <span class="px-3 py-1.5 bg-gray-100 rounded-full font-medium">.xls</span>
              <span class="px-3 py-1.5 bg-gray-100 rounded-full font-medium">Max 10MB</span>
            </div>
          </div>

          <!-- Uploading Indicator -->
          <div v-else class="flex flex-col items-center">
            <div class="w-20 h-20 bg-gradient-to-br from-green-100 to-emerald-200 rounded-3xl flex items-center justify-center mb-6 animate-pulse">
              <FileSpreadsheet class="w-10 h-10 text-primary" />
            </div>
            <h3 class="text-xl font-bold text-gray-800 mb-2">Membaca file Excel...</h3>
            <p class="text-gray-500 text-sm">{{ fileName }}</p>
            <div class="flex space-x-1.5 mt-4">
              <div class="w-2.5 h-2.5 bg-primary rounded-full animate-bounce" style="animation-delay: 0ms"></div>
              <div class="w-2.5 h-2.5 bg-primary rounded-full animate-bounce" style="animation-delay: 150ms"></div>
              <div class="w-2.5 h-2.5 bg-primary rounded-full animate-bounce" style="animation-delay: 300ms"></div>
            </div>
          </div>
        </div>

        <!-- Format Guide -->
        <div class="mt-6 bg-amber-50 border border-amber-200 rounded-2xl p-5">
          <div class="flex items-start space-x-3">
            <AlertTriangle class="w-5 h-5 text-amber-600 mt-0.5 flex-shrink-0" />
            <div>
              <h4 class="font-bold text-amber-800 text-sm mb-1">Panduan Format File</h4>
              <ul class="text-xs text-amber-700 space-y-1 list-disc list-inside">
                <li><strong>Baris pertama</strong> file Excel Anda akan dijadikan sebagai <strong>Header kolom</strong> secara otomatis.</li>
                <li><strong>Baris kedua dan seterusnya</strong> akan ditampilkan sebagai data yang bisa diedit.</li>
                <li>Semua format kolom (teks, angka, tanggal) akan mengikuti struktur file asli Anda.</li>
                <li>Anda bisa menambahkan <strong>foto</strong> di setiap sel setelah file dimuat.</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- ========================================== -->
    <!-- SPREADSHEET EDITOR (Tampil setelah upload) -->
    <!-- ========================================== -->
    <template v-if="hasData">
      <!-- File Info Bar -->
      <div class="bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 rounded-2xl px-5 py-3 flex items-center justify-between">
        <div class="flex items-center space-x-3">
          <div class="w-9 h-9 bg-white border border-green-200 rounded-xl flex items-center justify-center shadow-sm">
            <FileSpreadsheet class="w-5 h-5 text-green-600" />
          </div>
          <div>
            <p class="text-sm font-bold text-gray-800">{{ fileName }}</p>
            <p class="text-[11px] text-gray-500">{{ headers.length }} kolom • {{ bodyData.length }} baris data</p>
          </div>
        </div>
        <div class="flex items-center space-x-1">
          <CheckCircle2 class="w-4 h-4 text-green-600" />
          <span class="text-xs font-bold text-green-700">Berhasil Dimuat</span>
        </div>
      </div>

      <!-- Spreadsheet Table -->
      <div class="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
        <div class="p-4 border-b border-gray-50 bg-gray-50/50 flex items-center justify-between">
          <div class="flex items-center">
            <FileSpreadsheet class="w-5 h-5 text-green-600 mr-2" />
            <h3 class="font-semibold text-gray-700 text-sm">Editor Spreadsheet (Mendukung Foto per Sel)</h3>
          </div>
          <span class="text-[10px] text-gray-400 font-medium">Foto maks. 2MB per sel</span>
        </div>
        
        <div class="p-0 overflow-x-auto">
          <table class="w-full text-left border-collapse min-w-max">
            <thead>
              <tr class="bg-gray-100/50 border-b border-gray-200">
                <th class="w-10 p-2 border-r border-gray-200 text-center text-gray-400 font-medium text-xs">#</th>
                <th v-for="(col, colIndex) in headers" :key="'header-' + colIndex" class="border-r border-gray-200 p-0 relative group min-w-[180px]">
                  <input 
                    type="text" 
                    v-model="headers[colIndex]" 
                    class="w-full bg-transparent border-transparent focus:border-green-600 focus:ring-0 outline-none px-4 py-3 text-sm font-bold text-gray-700 placeholder-gray-300"
                    placeholder="Nama Kolom..."
                  />
                </th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(row, rowIndex) in bodyData" :key="'row-' + rowIndex" class="border-b border-gray-100 hover:bg-gray-50/50 transition-colors">
                <td class="w-10 p-2 border-r border-gray-100 text-center text-gray-400 font-medium text-xs bg-gray-50/30 align-top pt-4">
                  {{ rowIndex + 1 }}
                </td>
                <td v-for="(cell, colIndex) in row" :key="'cell-' + rowIndex + '-' + colIndex" class="border-r border-gray-100 p-0 relative group align-top">
                  <div class="flex flex-col h-full min-h-[60px]">
                    <!-- Input Teks & Upload Icon -->
                    <div class="flex items-start w-full relative">
                      <textarea 
                        v-model="cell.text" 
                        rows="2"
                        placeholder="Ketik data..."
                        class="w-full bg-transparent border-transparent focus:border-green-600 focus:ring-0 outline-none px-4 py-3 text-sm text-gray-600 resize-none overflow-hidden"
                      ></textarea>
                      
                      <label class="cursor-pointer text-gray-300 hover:text-green-600 p-2 absolute right-1 top-1 transition-colors rounded-lg hover:bg-green-50" title="Unggah Foto (Maks 2MB)">
                        <ImageIcon class="w-4 h-4" />
                        <input type="file" accept="image/*" class="hidden" @change="(e) => handleImageUpload(e, rowIndex, colIndex)" />
                      </label>
                    </div>
                    
                    <!-- Preview Gambar Jika Ada -->
                    <div v-if="cell.image" class="px-4 pb-3 pt-1">
                      <div class="relative inline-block group/image rounded-lg border border-gray-200 shadow-sm overflow-hidden">
                        <img :src="cell.image" class="h-20 w-auto object-cover" />
                        <!-- Overlay Hapus -->
                        <div class="absolute inset-0 bg-black/40 opacity-0 group-hover/image:opacity-100 transition-opacity flex items-center justify-center">
                          <button @click="removeImage(rowIndex, colIndex)" class="bg-red-500 text-white p-1.5 rounded-full hover:bg-red-600 transition-colors shadow-lg transform scale-90 group-hover/image:scale-100">
                            <X class="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        
        <div class="p-4 bg-gray-50/50 border-t border-gray-100">
          <button @click="addBaris" class="text-sm font-medium text-primary hover:text-primary-dark flex items-center transition-colors">
            <Plus class="w-4 h-4 mr-1" /> Tambah Baris Baru
          </button>
        </div>
      </div>

      <!-- Actions -->
      <div class="flex justify-end space-x-3">
        <button 
          @click="saveExcel" 
          :disabled="isSaving"
          class="px-8 py-3 bg-green-600 hover:bg-green-700 text-white font-bold rounded-xl shadow-md shadow-green-600/20 transition-all flex items-center disabled:opacity-70"
          :class="{ 'animate-pulse': isSaving }"
        >
          <Save class="w-5 h-5 mr-2" />
          {{ isSaving ? 'Menyimpan...' : 'Simpan Data' }}
        </button>
      </div>
    </template>
    
    <!-- Toast Notification -->
    <transition enter-active-class="transition duration-300 ease-out" enter-from-class="transform translate-y-2 opacity-0" enter-to-class="transform translate-y-0 opacity-100" leave-active-class="transition duration-200 ease-in" leave-from-class="transform translate-y-0 opacity-100" leave-to-class="transform translate-y-2 opacity-0">
      <div v-if="showToast" :class="[
        'fixed bottom-6 left-1/2 -translate-x-1/2 px-6 py-3 rounded-full shadow-2xl flex items-center font-medium z-50 text-white transition-all max-w-lg',
        toastType === 'error' ? 'bg-red-600' : 'bg-green-800'
      ]">
        <div :class="[
          'w-2 h-2 rounded-full mr-3 animate-pulse',
          toastType === 'error' ? 'bg-red-300' : 'bg-green-400'
        ]"></div>
        {{ toastMessage }}
      </div>
    </transition>
  </div>
</template>
