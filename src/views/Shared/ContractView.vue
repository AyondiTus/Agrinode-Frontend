<script setup>
import { ref, computed, nextTick } from 'vue'
import { Sparkles, Download, FileText, CheckCircle2, ShieldCheck, PenTool, FileX, MessageCircle, X, Send, Bot, User } from 'lucide-vue-next'
import { useRouter } from 'vue-router'
import { useAppStore } from '@/stores/appStore'

const router = useRouter()
const appStore = useAppStore()

// ✅ SAFETY: Defensive computed — always return an array, never crash on .length
const contracts = computed(() => appStore.masterContracts || [])
const isEmpty = computed(() => !contracts.value || contracts.value.length === 0)

// ✅ SAFETY: Per-contract PDF state (instead of single global ref which caused scoping issue)
const generatingId = ref(null)
const generatedPdfs = ref({}) // { 'CTR-001': { hash: '...', timestamp: '...' } }

// Legal RAG Assistant State
const showLegalChat = ref(false)
const isAiThinking = ref(false)
const chatInput = ref('')
const legalChatMessages = ref([])
const legalChatContainer = ref(null)

const suggestedPrompts = [
  'Berapa sisa volume yang harus dikirim?',
  'Apakah ada denda keterlambatan?',
  'Kapan batas waktu pengiriman?',
  'Siapa pihak yang bertanggung jawab atas kerusakan barang?',
  'Bagaimana mekanisme pembayaran?'
]

// Legal RAG Mock Responses
const legalResponses = {
  'Berapa sisa volume yang harus dikirim?': 'Berdasarkan **Pasal 2 Ayat 1** kontrak ini, total volume yang disepakati adalah **50.000 Kg** Padi Ciherang Premium. Catatan pengiriman menunjukkan **35.000 Kg** telah diterima oleh pembeli. \n\n📊 **Sisa volume Anda adalah 15.000 Kg (15 Ton)** yang harus diselesaikan sebelum batas waktu kontrak.',
  'Apakah ada denda keterlambatan?': 'Ya. Berdasarkan **Pasal 5 Ayat 3 (Klausul Penalti)**, denda keterlambatan pengiriman ditetapkan sebesar **2% dari nilai total kontrak per minggu** keterlambatan, dengan batas maksimum penalti **10%**.\n\n💰 Dengan nilai kontrak **Rp 310.000.000**, denda per minggu adalah **Rp 6.200.000**.',
  'Kapan batas waktu pengiriman?': 'Berdasarkan **Pasal 4 Ayat 1 (Jadwal Logistik)**, batas waktu pengiriman terakhir adalah **30 hari kalender** sejak tanggal penandatanganan kontrak.\n\n📅 Kontrak ditandatangani pada **2 Mei 2026**, sehingga batas akhir pengiriman adalah **1 Juni 2026**.',
  'Siapa pihak yang bertanggung jawab atas kerusakan barang?': 'Berdasarkan **Pasal 6 Ayat 2 (Klausul Force Majeure & Risiko)**, tanggung jawab kerusakan barang ditanggung oleh:\n\n1. **Pihak Pengirim (Petani)** — selama barang masih dalam proses pengiriman dan belum diterima oleh pembeli.\n2. **Pihak Penerima (Pembeli)** — setelah barang dinyatakan diterima dan Berita Acara Serah Terima (BAST) ditandatangani.\n\n⚖️ Klaim kerusakan harus diajukan dalam **3x24 jam** setelah penerimaan.',
  'Bagaimana mekanisme pembayaran?': 'Berdasarkan **Pasal 7 (Skema Pembayaran)**, mekanisme pembayaran adalah sebagai berikut:\n\n1. **Down Payment (DP) 30%** — dibayarkan dalam 7 hari setelah kontrak ditandatangani.\n2. **Pelunasan 70%** — dibayarkan dalam 14 hari setelah seluruh barang diterima dan BAST ditandatangani.\n\n🏦 Pembayaran melalui rekening escrow AgriNode untuk keamanan kedua belah pihak.'
}

const generateContract = (contractId) => {
  if (!contractId) return // ✅ SAFETY: guard against null id
  generatingId.value = contractId
  setTimeout(() => {
    generatedPdfs.value[contractId] = {
      hash: '0x3a9b...f8c2',
      timestamp: new Date().toLocaleString()
    }
    generatingId.value = null
  }, 2000)
}

// ✅ SAFETY: Null-safe currency formatter
const formatCurrency = (value) => {
  if (value === null || value === undefined || isNaN(value)) return 'Rp 0'
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(value)
}

const scrollLegalChat = async () => {
  await nextTick()
  if (legalChatContainer.value) {
    legalChatContainer.value.scrollTop = legalChatContainer.value.scrollHeight
  }
}

const openLegalChat = () => {
  showLegalChat.value = true
  if (legalChatMessages.value.length === 0) {
    legalChatMessages.value.push({
      id: 1,
      sender: 'ai',
      text: 'Halo! Saya adalah **Legal AI Assistant** AgriNode. Saya telah membaca seluruh dokumen kontrak Anda. Silakan tanya apa saja tentang pasal, klausul, atau ketentuan dalam kontrak ini. 📄'
    })
  }
}

const askLegalQuestion = (question) => {
  // Add user message
  legalChatMessages.value.push({
    id: Date.now(),
    sender: 'user',
    text: question
  })
  chatInput.value = ''
  isAiThinking.value = true
  scrollLegalChat()

  // Simulate AI response
  setTimeout(() => {
    isAiThinking.value = false
    const response = legalResponses[question] || 'Berdasarkan analisis dokumen kontrak ini, saya memerlukan informasi lebih spesifik. Silakan coba pertanyaan yang lebih detail terkait pasal atau klausul tertentu.'
    legalChatMessages.value.push({
      id: Date.now() + 1,
      sender: 'ai',
      text: response
    })
    scrollLegalChat()
  }, 2500)
}

const sendCustomQuestion = () => {
  if (!chatInput.value.trim()) return
  askLegalQuestion(chatInput.value.trim())
}
</script>

<template>
  <div class="space-y-6 max-w-5xl mx-auto pb-20 relative">
    <div>
      <h1 class="text-2xl font-bold text-gray-800">Persetujuan Kontrak</h1>
      <p class="text-gray-500 text-sm mt-1">Buat dokumen legal mengikat dari kesepakatan negosiasi.</p>
    </div>

    <!-- Contract List -->
    <div class="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
      <div class="p-4 border-b border-gray-50 bg-gray-50/50">
        <h3 class="font-semibold text-gray-700 text-sm">Kesepakatan Menunggu Kontrak</h3>
      </div>
      
      <!-- ✅ SAFETY: Empty State guarded with null check -->
      <div v-if="isEmpty" class="p-12 flex flex-col items-center justify-center text-center">
        <div class="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mb-4">
          <FileX class="w-10 h-10 text-gray-400" />
        </div>
        <h3 class="text-lg font-bold text-gray-900 mb-1">Belum Ada Data Tersedia</h3>
        <p class="text-sm text-gray-500 mb-6 max-w-sm">Anda belum memiliki kesepakatan harga. Mulailah negosiasi untuk membuat kontrak jual beli.</p>
        <button @click="router.push('/shared/negotiation')" class="px-6 py-2.5 bg-primary text-white font-medium rounded-xl hover:bg-primary-dark transition-colors shadow-sm">
          Menuju Negosiasi
        </button>
      </div>

      <!-- ✅ SAFETY: v-else with additional null guard on v-for -->
      <div v-else class="p-6">
        <template v-for="c in contracts" :key="c?.id || Math.random()">
          <!-- ✅ SAFETY: Skip rendering if contract item is null/undefined -->
          <div v-if="c" class="border border-gray-100 rounded-2xl p-5 mb-4 bg-white">
            <div class="flex justify-between items-start mb-4">
              <div>
                <h4 class="font-bold text-lg text-gray-900">{{ c.commodity || '-' }}</h4>
                <p class="text-sm text-gray-500">{{ c.id || '-' }} • Disepakati: {{ c.date || '-' }}</p>
              </div>
              <span class="px-3 py-1 bg-green-100 text-green-700 text-xs font-bold rounded-lg flex items-center">
                <CheckCircle2 class="w-3 h-3 mr-1" /> {{ c.status || 'N/A' }}
              </span>
            </div>
            
            <div class="flex space-x-6 mb-6 text-sm">
              <div>
                <p class="text-gray-500">Volume</p>
                <p class="font-bold text-gray-800">{{ c.qty || '-' }}</p>
              </div>
              <div>
                <p class="text-gray-500">Harga Satuan</p>
                <p class="font-bold text-gray-800">{{ c.price || '-' }}</p>
              </div>
              <div>
                <p class="text-gray-500">Total Nilai</p>
                <p class="font-bold text-primary">{{ formatCurrency(c.total) }}</p>
              </div>
            </div>

            <!-- Generate Button — only if PDF not yet generated and not currently generating -->
            <div v-if="!generatedPdfs[c.id] && generatingId !== c.id">
              <button @click="generateContract(c.id)" class="w-full py-3 bg-gradient-to-r from-primary to-primary-dark hover:from-primary-dark hover:to-primary text-white rounded-xl font-medium shadow-md shadow-primary/20 transition-all flex items-center justify-center group">
                <Sparkles class="w-5 h-5 mr-2 group-hover:animate-pulse text-accent" />
                Generate Kontrak PDF (AI Gemini)
              </button>
            </div>

            <!-- Skeleton Loading (AI Generation) — per contract -->
            <div v-if="generatingId === c.id" class="w-full p-6 border border-gray-100 rounded-xl bg-gray-50 animate-pulse relative overflow-hidden">
              <div class="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent translate-x-[-100%] animate-[shimmer_1.5s_infinite]"></div>
              <div class="flex items-center space-x-3 mb-4">
                <div class="w-10 h-10 bg-primary/20 rounded-full flex items-center justify-center">
                  <Sparkles class="w-5 h-5 text-primary" />
                </div>
                <div class="h-4 bg-gray-200 rounded w-1/3"></div>
              </div>
              <div class="space-y-3">
                <div class="h-3 bg-gray-200 rounded w-full"></div>
                <div class="h-3 bg-gray-200 rounded w-5/6"></div>
                <div class="h-3 bg-gray-200 rounded w-4/6"></div>
                <div class="h-3 bg-gray-200 rounded w-3/4"></div>
              </div>
              <p class="text-center text-xs text-primary mt-6 font-medium">AI sedang menyusun pasal-pasal kontrak hukum...</p>
            </div>

            <!-- ✅ SAFETY: Generated Result PDF — guarded with v-if on the PDF data for THIS contract -->
            <div v-if="generatedPdfs[c.id]" class="w-full mt-4 border border-gray-200 rounded-xl bg-gray-100 p-4 animate-in fade-in zoom-in-95 duration-500">
              <div class="flex items-center justify-between mb-4">
                <h3 class="font-bold text-gray-700 flex items-center">
                  <FileText class="w-5 h-5 mr-2 text-primary" /> Pratinjau Dokumen
                </h3>
                <button class="px-4 py-2 bg-primary text-white hover:bg-primary-dark rounded-lg text-sm font-bold flex items-center transition-colors shadow-sm">
                  <Download class="w-4 h-4 mr-2" />
                  Unduh PDF
                </button>
              </div>
              
              <!-- A4 PDF Mockup -->
              <div class="bg-white shadow-sm border border-gray-200 rounded-lg p-8 mx-auto w-full max-w-lg font-serif text-sm relative">
                <div class="text-center mb-6">
                  <h2 class="text-lg font-bold border-b pb-2 mb-2">SURAT PERJANJIAN JUAL BELI</h2>
                  <p class="text-xs text-gray-500">No: AGRINODE/{{ c.id || 'XXX' }}/2026</p>
                </div>
                <p class="mb-4 text-justify">Pada hari ini, disepakati perjanjian jual beli komoditas pertanian antara pihak Petani dan Mitra Pembeli melalui platform AgriNode, dengan rincian sebagai berikut:</p>
                
                <ul class="list-disc pl-5 mb-4 text-gray-800">
                  <li><strong>Komoditas:</strong> {{ c.commodity || '-' }}</li>
                  <li><strong>Volume:</strong> {{ c.qty || '-' }}</li>
                  <li><strong>Harga Kesepakatan:</strong> {{ c.price || '-' }} (Total: {{ formatCurrency(c.total) }})</li>
                </ul>
                
                <p class="mb-8 text-justify">Para pihak sepakat untuk tunduk pada hukum yang berlaku. Dokumen ini sah dan mengikat secara hukum.</p>

                <div class="flex justify-between items-end mt-12 pt-4 border-t border-gray-100">
                  <div class="text-center">
                    <p class="mb-8 text-xs">Pihak Pertama</p>
                    <div class="text-primary/20 flex justify-center mb-1"><PenTool class="w-6 h-6"/></div>
                    <p class="font-bold">PETANI</p>
                  </div>
                  <div class="text-center">
                    <p class="mb-8 text-xs">Pihak Kedua</p>
                    <div class="text-blue-500/20 flex justify-center mb-1"><ShieldCheck class="w-6 h-6"/></div>
                    <p class="font-bold">PEMBELI</p>
                  </div>
                </div>

                <!-- Digital Signature Stamp -->
                <div class="absolute -bottom-3 -right-3 transform rotate-[-15deg] opacity-80">
                  <div class="border-2 border-red-500 text-red-500 font-bold p-1 px-3 rounded-md text-[10px] tracking-widest uppercase">
                    Digital<br/>Signed
                  </div>
                </div>
              </div>

              <!-- Hash -->
              <div class="bg-slate-900 text-slate-300 p-3 rounded-lg text-xs font-mono break-all flex items-center mt-4">
                <span class="mr-2 opacity-50">Blockchain Hash:</span>
                <span class="text-accent">{{ generatedPdfs[c.id]?.hash || '-' }}</span>
              </div>
            </div>

          </div>
        </template>
      </div>
    </div>

    <!-- ✨ LEGAL RAG ASSISTANT FLOATING BUTTON -->
    <button 
      v-if="!showLegalChat"
      @click="openLegalChat"
      class="fixed bottom-8 right-8 w-16 h-16 bg-gradient-to-br from-indigo-500 to-purple-600 text-white rounded-2xl shadow-2xl shadow-purple-500/30 flex items-center justify-center hover:scale-110 hover:shadow-purple-500/40 transition-all duration-300 z-40 group"
    >
      <MessageCircle class="w-7 h-7 group-hover:hidden" />
      <Sparkles class="w-7 h-7 hidden group-hover:block animate-pulse" />
      <span class="absolute -top-2 -left-2 px-2 py-0.5 bg-amber-400 text-amber-900 text-[9px] font-extrabold rounded-full shadow-sm">AI</span>
    </button>

    <!-- ✨ LEGAL RAG CHAT SLIDE-OVER -->
    <transition
      enter-active-class="transition-all duration-500 ease-out"
      enter-from-class="translate-x-full opacity-0"
      enter-to-class="translate-x-0 opacity-100"
      leave-active-class="transition-all duration-300 ease-in"
      leave-from-class="translate-x-0 opacity-100"
      leave-to-class="translate-x-full opacity-0"
    >
      <div v-if="showLegalChat" class="fixed bottom-8 right-8 w-[420px] h-[600px] bg-white rounded-3xl shadow-2xl border border-gray-200 flex flex-col z-50 overflow-hidden">
        <!-- Chat Header -->
        <div class="px-6 py-4 bg-gradient-to-r from-indigo-600 to-purple-600 text-white flex items-center justify-between flex-shrink-0">
          <div class="flex items-center space-x-3">
            <div class="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-sm">
              <Bot class="w-6 h-6" />
            </div>
            <div>
              <p class="font-bold text-sm">Legal AI Assistant</p>
              <p class="text-[10px] text-indigo-200">RAG • Membaca Kontrak Anda</p>
            </div>
          </div>
          <button @click="showLegalChat = false" class="p-2 rounded-xl hover:bg-white/10 transition-colors">
            <X class="w-5 h-5" />
          </button>
        </div>

        <!-- Chat Messages -->
        <div ref="legalChatContainer" class="flex-1 p-4 overflow-y-auto space-y-4 bg-gray-50/50">
          <div v-for="msg in legalChatMessages" :key="msg.id" class="flex" :class="msg.sender === 'user' ? 'justify-end' : 'justify-start'">
            <div class="flex items-start space-x-2 max-w-[90%]" :class="msg.sender === 'user' ? 'flex-row-reverse space-x-reverse' : ''">
              <div class="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 shadow-sm"
                :class="msg.sender === 'user' ? 'bg-primary text-white' : 'bg-gradient-to-br from-indigo-500 to-purple-500 text-white'"
              >
                <User v-if="msg.sender === 'user'" class="w-4 h-4" />
                <Bot v-else class="w-4 h-4" />
              </div>
              <div class="px-4 py-3 rounded-2xl text-sm leading-relaxed shadow-sm"
                :class="msg.sender === 'user' 
                  ? 'bg-primary text-white rounded-tr-sm' 
                  : 'bg-white text-gray-700 border border-gray-100 rounded-tl-sm'"
              >
                <span v-html="msg.text.replace(/\*\*(.*?)\*\*/g, '<strong class=\'text-indigo-700\'>$1</strong>').replace(/\n/g, '<br/>')"></span>
              </div>
            </div>
          </div>

          <!-- AI Thinking Indicator -->
          <div v-if="isAiThinking" class="flex justify-start">
            <div class="flex items-start space-x-2 max-w-[90%]">
              <div class="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-500 text-white flex items-center justify-center flex-shrink-0 shadow-sm">
                <Bot class="w-4 h-4 animate-pulse" />
              </div>
              <div class="bg-white border border-gray-100 rounded-2xl rounded-tl-sm px-4 py-3 shadow-sm">
                <div class="flex items-center space-x-2">
                  <Sparkles class="w-4 h-4 text-indigo-500 animate-spin" />
                  <span class="text-sm text-indigo-600 font-medium">Membaca dokumen kontrak...</span>
                </div>
                <div class="flex space-x-1.5 mt-2">
                  <div class="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style="animation-delay: 0ms"></div>
                  <div class="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style="animation-delay: 150ms"></div>
                  <div class="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style="animation-delay: 300ms"></div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Suggested Prompts -->
        <div v-if="legalChatMessages.length <= 1 && !isAiThinking" class="px-4 py-3 border-t border-gray-100 bg-white flex-shrink-0">
          <p class="text-[10px] text-gray-400 font-bold uppercase tracking-wider mb-2">Pertanyaan Populer</p>
          <div class="flex flex-wrap gap-2">
            <button 
              v-for="prompt in suggestedPrompts" 
              :key="prompt" 
              @click="askLegalQuestion(prompt)"
              class="px-3 py-1.5 bg-indigo-50 text-indigo-700 text-xs font-semibold rounded-full border border-indigo-100 hover:bg-indigo-100 hover:border-indigo-200 transition-colors"
            >
              {{ prompt }}
            </button>
          </div>
        </div>

        <!-- Chat Input -->
        <div class="px-4 py-3 border-t border-gray-100 bg-white flex-shrink-0">
          <form @submit.prevent="sendCustomQuestion" class="flex items-center space-x-2">
            <input 
              v-model="chatInput" 
              type="text" 
              placeholder="Tanyakan tentang kontrak Anda..."
              :disabled="isAiThinking"
              class="flex-1 px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all disabled:opacity-50"
            />
            <button 
              type="submit" 
              :disabled="!chatInput.trim() || isAiThinking"
              class="p-2.5 bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-xl hover:shadow-lg hover:shadow-indigo-500/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Send class="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </transition>
  </div>
</template>
