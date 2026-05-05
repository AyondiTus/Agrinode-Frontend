<script setup>
import { ref, computed, nextTick } from 'vue'
import { Send, CheckCircle2, ArrowLeft, MoreVertical, MessageSquare, Handshake, Sparkles, X, Zap, TrendingDown } from 'lucide-vue-next'
import { useRouter } from 'vue-router'
import { useAppStore } from '@/stores/appStore'

const router = useRouter()
const appStore = useAppStore()

// State
const selectedChat = ref(null)
const newMessage = ref('')
const isSending = ref(false)
const isDeal = ref(false)
const chatContainer = ref(null)

// AI Copilot State
const isCopilotAnalyzing = ref(false)
const copilotSuggestion = ref(null)
const showCopilotPanel = ref(false)

const inboxList = computed(() => {
  return appStore.masterNegotiations.filter(chat => chat.role_lawan !== appStore.userRole)
})

const messages = ref([
  { id: 1, text: 'Tawaran awal: Rp 4.500/kg untuk keseluruhan stok.', sender: 'lawan', time: '10:00' },
  { id: 2, text: 'Maaf, harga dasar kami Rp 4.900/kg karena kualitas super.', sender: 'saya', time: '10:15' },
  { id: 3, text: 'Bagaimana kalau kita sepakat di Rp 4.800/kg?', sender: 'lawan', time: '10:30' }
])

// Actions
const selectChat = (chat) => {
  selectedChat.value = chat
  isDeal.value = false
  copilotSuggestion.value = null
  isCopilotAnalyzing.value = false
  setTimeout(scrollToBottom, 100)
}

const unselectChat = () => {
  selectedChat.value = null
  copilotSuggestion.value = null
}

const scrollToBottom = async () => {
  await nextTick()
  if (chatContainer.value) {
    chatContainer.value.scrollTop = chatContainer.value.scrollHeight
  }
}

// AI Copilot Mock Logic
const triggerCopilotAnalysis = (offerPrice) => {
  isCopilotAnalyzing.value = true
  showCopilotPanel.value = true
  copilotSuggestion.value = null

  setTimeout(() => {
    isCopilotAnalyzing.value = false
    const marketPrice = 5000
    const diff = marketPrice - offerPrice
    const trend = diff > 0 ? 'Turun' : 'Naik'
    
    copilotSuggestion.value = {
      verdict: diff > 500 ? 'danger' : diff > 0 ? 'warning' : 'safe',
      marketPrice: marketPrice,
      diff: Math.abs(diff),
      trend: trend,
      message: diff > 500
        ? `Tawaran ini Rp ${Math.abs(diff).toLocaleString('id-ID')} di bawah harga pasar (Tren: ${trend}). Saran: Tolak dan counter di Rp ${(offerPrice + Math.round(diff / 2)).toLocaleString('id-ID')}/kg.`
        : diff > 0
          ? `Tawaran ini Rp ${Math.abs(diff).toLocaleString('id-ID')} di bawah harga pasar (Tren: ${trend}). Saran: Terima tawaran dengan syarat Delivery Type 'Bertahap'.`
          : `Tawaran ini di atas harga pasar. Saran: Terima segera untuk mengunci keuntungan.`,
      suggestedReply: diff > 500
        ? offerPrice + Math.round(diff / 2)
        : offerPrice
    }
  }, 1800)
}

const useCopilotSuggestion = () => {
  if (copilotSuggestion.value) {
    newMessage.value = copilotSuggestion.value.suggestedReply
    copilotSuggestion.value = null
    showCopilotPanel.value = false
  }
}

const dismissCopilot = () => {
  copilotSuggestion.value = null
  showCopilotPanel.value = false
  isCopilotAnalyzing.value = false
}

const sendOffer = () => {
  if (!newMessage.value) return
  isSending.value = true
  const offerVal = Number(newMessage.value)

  setTimeout(() => {
    messages.value.push({
      id: Date.now(),
      text: `Saya menawarkan Rp ${offerVal.toLocaleString('id-ID')}/kg`,
      sender: 'saya',
      time: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
    })
    newMessage.value = ''
    isSending.value = false
    scrollToBottom()

    // Trigger AI Copilot analysis on the offer
    triggerCopilotAnalysis(offerVal)
  }, 1000)
}

const acceptOffer = () => {
  isSending.value = true
  setTimeout(() => {
    messages.value.push({
      id: Date.now(),
      text: 'Deal! Harga telah disepakati.',
      sender: 'system',
      time: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
    })
    isSending.value = false
    isDeal.value = true
    copilotSuggestion.value = null
    showCopilotPanel.value = false
    scrollToBottom()
  }, 1000)
}
</script>

<template>
  <!-- Full height container taking available space minus topbar and padding -->
  <div class="h-[calc(100vh-8rem)] flex bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden relative">
    
    <!-- LEFT COLUMN: INBOX (Hidden on Mobile if Chat Selected) -->
    <div 
      class="w-full md:w-80 flex-shrink-0 flex flex-col border-r border-gray-100 bg-white transition-all duration-300"
      :class="selectedChat ? 'hidden md:flex' : 'flex'"
    >
      <!-- Header Inbox -->
      <div class="h-16 flex items-center px-6 border-b border-gray-100 bg-gray-50/50">
        <h2 class="font-bold text-gray-800 flex items-center">
          <MessageSquare class="w-5 h-5 mr-2 text-primary" />
          {{ appStore.userRole === 'petani' ? 'Tawaran Masuk' : 'Penawaran Saya' }}
        </h2>
      </div>

      <!-- List Inbox -->
      <div class="flex-1 overflow-y-auto custom-scrollbar">
        <div 
          v-for="chat in inboxList" 
          :key="chat.id" 
          @click="selectChat(chat)"
          class="p-4 border-b border-gray-50 cursor-pointer hover:bg-gray-50 transition-colors relative"
          :class="{ 'bg-green-50/50 border-l-4 border-primary': selectedChat?.id === chat.id }"
        >
          <div class="flex justify-between items-start mb-1">
            <h3 class="font-bold text-gray-900 truncate pr-4">{{ chat.opponent }}</h3>
            <span class="text-[10px] text-gray-400 whitespace-nowrap">{{ chat.time }}</span>
          </div>
          <p class="text-xs font-semibold text-primary mb-1">{{ chat.commodity }}</p>
          <p class="text-xs text-gray-500 truncate pr-4">{{ chat.lastMsg }}</p>
          
          <!-- Status Indicator -->
          <div class="absolute right-4 bottom-4 flex items-center space-x-1">
            <span class="w-2.5 h-2.5 rounded-full" :class="chat.isWaitingOpponent ? 'bg-yellow-400' : 'bg-green-500'"></span>
          </div>
        </div>
      </div>
    </div>

    <!-- RIGHT COLUMN: CHAT AREA (Hidden on Mobile if No Chat Selected) -->
    <div 
      class="flex-1 flex flex-col bg-slate-50 relative w-full h-full"
      :class="!selectedChat ? 'hidden md:flex md:items-center md:justify-center' : 'flex'"
    >
      <!-- Empty State / No Chat Selected -->
      <div v-if="!selectedChat" class="text-center p-8 hidden md:block">
        <div class="w-24 h-24 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-4">
          <Handshake class="w-12 h-12 text-primary opacity-50" />
        </div>
        <h3 class="text-xl font-bold text-gray-800 mb-2">Pusat Negosiasi B2B</h3>
        <p class="text-gray-500 text-sm max-w-sm mx-auto">Pilih tawaran dari daftar di samping untuk memulai tawar-menawar harga komoditas.</p>
      </div>

      <!-- Active Chat Area -->
      <template v-else>
        <!-- Header Ruang Nego -->
        <div class="h-16 px-4 md:px-6 py-3 border-b border-gray-200 bg-white flex items-center justify-between shadow-sm z-10">
          <div class="flex items-center space-x-4">
            <button @click="unselectChat" class="md:hidden p-2 -ml-2 text-gray-600 hover:bg-gray-100 rounded-full">
              <ArrowLeft class="w-5 h-5" />
            </button>
            <div class="w-10 h-10 bg-gradient-to-br from-primary to-primary-dark text-white rounded-full flex items-center justify-center font-bold text-sm">
              {{ selectedChat.opponent.charAt(0) }}
            </div>
            <div>
              <h2 class="font-bold text-gray-800 leading-tight">{{ selectedChat.opponent }}</h2>
              <p class="text-xs text-gray-500">{{ selectedChat.commodity }}</p>
            </div>
          </div>
          <div class="flex items-center space-x-2">
            <!-- AI Copilot Toggle -->
            <button 
              @click="showCopilotPanel = !showCopilotPanel" 
              class="p-2 rounded-full transition-all duration-300 relative"
              :class="showCopilotPanel 
                ? 'bg-gradient-to-br from-violet-500 to-purple-600 text-white shadow-lg shadow-purple-500/30' 
                : 'text-gray-400 hover:bg-purple-50 hover:text-purple-500'"
            >
              <Sparkles class="w-5 h-5" :class="isCopilotAnalyzing ? 'animate-spin' : ''" />
              <span v-if="copilotSuggestion" class="absolute -top-0.5 -right-0.5 w-3 h-3 bg-amber-400 rounded-full animate-ping"></span>
              <span v-if="copilotSuggestion" class="absolute -top-0.5 -right-0.5 w-3 h-3 bg-amber-400 rounded-full"></span>
            </button>
            <button class="p-2 text-gray-400 hover:bg-gray-100 rounded-full">
              <MoreVertical class="w-5 h-5" />
            </button>
          </div>
        </div>

        <!-- Chat Bubbles Area -->
        <div ref="chatContainer" class="flex-1 p-4 md:p-6 overflow-y-auto custom-scrollbar space-y-4 pb-4">
          <!-- Notification Toast overlay if deal -->
          <div v-if="isDeal" class="sticky top-2 z-20 mx-auto max-w-md bg-green-100 border border-green-300 text-green-800 p-4 rounded-2xl shadow-lg flex flex-col items-center justify-center text-center animate-in slide-in-from-top-4 fade-in duration-500">
            <CheckCircle2 class="w-8 h-8 text-green-600 mb-2" />
            <h3 class="font-bold text-lg">Kesepakatan Tercapai!</h3>
            <p class="text-sm text-green-700 mb-4 mt-1">Kontrak jual beli sedang disiapkan sistem.</p>
            <button @click="router.push('/shared/contract')" class="px-6 py-2 bg-green-600 hover:bg-green-700 text-white font-bold rounded-xl text-sm transition-colors shadow-sm">
              Lihat di Buku Kontrak
            </button>
          </div>

          <!-- Messages -->
          <div v-for="msg in messages" :key="msg.id" class="flex flex-col" :class="msg.sender === 'saya' ? 'items-end' : (msg.sender === 'system' ? 'items-center' : 'items-start')">
            <div v-if="msg.sender === 'system'" class="bg-gray-200/80 backdrop-blur-sm text-gray-600 text-xs px-4 py-1.5 rounded-full font-medium my-4 shadow-sm border border-gray-300">
              {{ msg.text }}
            </div>
            
            <div v-else class="max-w-[85%] md:max-w-[70%] group">
              <div class="px-4 py-3 rounded-2xl shadow-sm text-sm break-words relative" :class="msg.sender === 'saya' ? 'bg-[#005626] text-white rounded-tr-sm' : 'bg-white text-gray-800 border border-gray-100 rounded-tl-sm'">
                {{ msg.text }}
              </div>
              <p class="text-[10px] text-gray-400 mt-1 px-1 opacity-80" :class="msg.sender === 'saya' ? 'text-right' : 'text-left'">
                {{ msg.time }}
              </p>
            </div>
          </div>
        </div>

        <!-- ✨ AI COPILOT PANEL (Slide-up from bottom of chat) -->
        <transition 
          enter-active-class="transition-all duration-500 ease-out" 
          enter-from-class="translate-y-full opacity-0" 
          enter-to-class="translate-y-0 opacity-100" 
          leave-active-class="transition-all duration-300 ease-in" 
          leave-from-class="translate-y-0 opacity-100" 
          leave-to-class="translate-y-full opacity-0"
        >
          <div v-if="showCopilotPanel && (isCopilotAnalyzing || copilotSuggestion)" class="mx-4 mb-2 rounded-2xl border overflow-hidden shadow-xl z-20 relative"
            :class="copilotSuggestion?.verdict === 'danger' 
              ? 'bg-gradient-to-br from-red-50 to-orange-50 border-red-200' 
              : copilotSuggestion?.verdict === 'warning'
                ? 'bg-gradient-to-br from-amber-50 to-yellow-50 border-amber-200'
                : 'bg-gradient-to-br from-purple-50 to-indigo-50 border-purple-200'"
          >
            <!-- Analyzing State -->
            <div v-if="isCopilotAnalyzing" class="p-5 flex items-center space-x-4">
              <div class="w-10 h-10 bg-gradient-to-br from-violet-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg shadow-purple-500/20 flex-shrink-0">
                <Sparkles class="w-5 h-5 text-white animate-pulse" />
              </div>
              <div class="flex-1">
                <p class="text-sm font-bold text-purple-800">AI Co-Pilot Menganalisis...</p>
                <div class="flex space-x-1.5 mt-2">
                  <div class="w-2 h-2 bg-purple-400 rounded-full animate-bounce" style="animation-delay: 0ms"></div>
                  <div class="w-2 h-2 bg-purple-400 rounded-full animate-bounce" style="animation-delay: 150ms"></div>
                  <div class="w-2 h-2 bg-purple-400 rounded-full animate-bounce" style="animation-delay: 300ms"></div>
                </div>
              </div>
            </div>

            <!-- Suggestion Result -->
            <div v-else-if="copilotSuggestion" class="p-5">
              <div class="flex items-start justify-between mb-3">
                <div class="flex items-center space-x-3">
                  <div class="w-10 h-10 bg-gradient-to-br from-violet-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg shadow-purple-500/20 flex-shrink-0">
                    <Sparkles class="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <p class="text-sm font-extrabold text-gray-800">AI Negotiation Co-Pilot</p>
                    <p class="text-[10px] text-gray-500 font-medium">Analisis Real-time • Harga Pasar Terkini</p>
                  </div>
                </div>
                <button @click="dismissCopilot" class="p-1.5 rounded-lg text-gray-400 hover:bg-white/50 hover:text-gray-600 transition-colors">
                  <X class="w-4 h-4" />
                </button>
              </div>

              <div class="bg-white/60 backdrop-blur-sm rounded-xl p-4 border border-white/80 mb-4">
                <div class="flex items-center space-x-2 mb-2">
                  <TrendingDown class="w-4 h-4" :class="copilotSuggestion.verdict === 'safe' ? 'text-green-500' : 'text-amber-500'" />
                  <span class="text-xs font-bold px-2 py-0.5 rounded-full"
                    :class="copilotSuggestion.verdict === 'danger' 
                      ? 'bg-red-100 text-red-700'
                      : copilotSuggestion.verdict === 'warning' 
                        ? 'bg-amber-100 text-amber-700'
                        : 'bg-green-100 text-green-700'"
                  >
                    {{ copilotSuggestion.verdict === 'danger' ? 'Risiko Tinggi' : copilotSuggestion.verdict === 'warning' ? 'Perlu Pertimbangan' : 'Aman' }}
                  </span>
                  <span class="text-[10px] text-gray-400">Harga Pasar: Rp {{ copilotSuggestion.marketPrice.toLocaleString('id-ID') }}/kg</span>
                </div>
                <p class="text-sm text-gray-700 leading-relaxed">{{ copilotSuggestion.message }}</p>
              </div>

              <button 
                @click="useCopilotSuggestion"
                class="w-full py-3 bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 text-white rounded-xl font-bold text-sm shadow-lg shadow-purple-500/20 transition-all duration-300 hover:-translate-y-0.5 flex items-center justify-center space-x-2"
              >
                <Zap class="w-4 h-4" />
                <span>Gunakan Saran Ini</span>
              </button>
            </div>
          </div>
        </transition>

        <!-- Action Panel (Bottom) -->
        <div class="bg-white border-t border-gray-200 p-4 relative z-10">
          <div v-if="isDeal" class="absolute inset-0 bg-gray-50/80 backdrop-blur-[2px] z-20 flex items-center justify-center">
            <p class="text-sm font-bold text-gray-500">Negosiasi telah ditutup.</p>
          </div>

          <form @submit.prevent="sendOffer" class="flex flex-col sm:flex-row items-center gap-3">
            <div class="relative w-full sm:flex-1">
              <span class="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 font-medium font-mono">Rp</span>
              <input 
                v-model.number="newMessage" 
                type="number" 
                placeholder="Masukkan harga baru..." 
                :disabled="isDeal"
                class="w-full pl-11 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all text-sm font-medium"
              />
            </div>
            
            <div class="flex w-full sm:w-auto space-x-2">
              <button 
                type="submit" 
                :disabled="!newMessage || isSending || isDeal" 
                class="flex-1 sm:flex-none px-6 py-3 bg-[#F5B041] hover:bg-yellow-500 text-white font-bold rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-sm flex items-center justify-center whitespace-nowrap"
              >
                <Send v-if="!isSending || !newMessage" class="w-4 h-4 mr-2" />
                <span v-if="isSending && newMessage" class="animate-pulse flex items-center"><Send class="w-4 h-4 mr-2 opacity-50"/> Mengirim...</span>
                <span v-else>Kirim Tawaran</span>
              </button>
              
              <button 
                type="button"
                @click="acceptOffer" 
                :disabled="isSending || isDeal" 
                class="flex-1 sm:flex-none px-6 py-3 bg-primary hover:bg-primary-dark text-white font-bold rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-sm flex items-center justify-center whitespace-nowrap"
              >
                <Handshake class="w-4 h-4 mr-2" />
                <span v-if="isSending && !newMessage" class="animate-pulse">Memproses...</span>
                <span v-else>Sepakat / Deal</span>
              </button>
            </div>
          </form>
        </div>
      </template>
    </div>
  </div>
</template>

<style scoped>
/* Custom Scrollbar for modern messaging feel */
.custom-scrollbar::-webkit-scrollbar {
  width: 5px;
}
.custom-scrollbar::-webkit-scrollbar-track {
  background: transparent;
}
.custom-scrollbar::-webkit-scrollbar-thumb {
  background-color: rgba(156, 163, 175, 0.5);
  border-radius: 20px;
}
.custom-scrollbar:hover::-webkit-scrollbar-thumb {
  background-color: rgba(107, 114, 128, 0.8);
}
</style>
