import { defineStore } from 'pinia'

// === SAFE DEFAULT OBJECTS (Never Null) ===
const DEFAULT_PROFILE = {
  name: '',
  email: '',
  phone: '',
  address: '',
  company_name: '',
  role: '',
  company: '',
  avatar: 'https://ui-avatars.com/api/?name=User&background=005626&color=fff'
}

const PETANI_PROFILE = {
  name: 'Ahmad Tani',
  email: 'ahmad.tani@agrinode.com',
  phone: '081234567890',
  address: 'Jl. Pertanian No. 1, Surabaya, Jawa Timur',
  company_name: 'Gapoktan Sido Makmur',
  role: 'Petani Produsen',
  company: 'Gapoktan Sido Makmur',
  avatar: 'https://ui-avatars.com/api/?name=Ahmad+Tani&background=005626&color=fff'
}

const PEMBELI_PROFILE = {
  name: 'Budi Mitra',
  email: 'budi.mitra@suryapangan.co.id',
  phone: '081298765432',
  address: 'Jl. Industri No. 88, Jakarta Utara',
  company_name: 'PT Surya Pangan Nusantara',
  role: 'Pembeli B2B',
  company: 'PT Surya Pangan Nusantara',
  avatar: 'https://ui-avatars.com/api/?name=Budi+Mitra&background=F5B041&color=fff'
}

export const useAppStore = defineStore('app', {
  state: () => ({
    // ✅ SAFETY: userProfile is ALWAYS an object, never null/undefined
    userProfile: { ...DEFAULT_PROFILE },

    // ✅ SAFETY: Arrays are ALWAYS arrays, never null/undefined
    masterCatalog: [
      { id: 1, name: 'Jagung Hibrida Bisi-18', farmer: 'Gapoktan Sido Makmur', location: 'Jawa Timur', stock: 15000, price: 4500, rating: 4.8, harvestDate: 'Siap Kirim' },
      { id: 2, name: 'Cabai Rawit Merah Super', farmer: 'Kelompok Tani Mekar Jaya', location: 'Jawa Barat', stock: 2000, price: 35000, rating: 4.9, harvestDate: 'Siap Kirim' },
      { id: 3, name: 'Padi Ciherang Premium', farmer: 'KUD Tani Makmur', location: 'Jawa Tengah', stock: 50000, price: 6200, rating: 4.7, harvestDate: '2026-06-01' }
    ],

    masterNegotiations: [
      { id: 1, opponent: 'PT Surya Pangan Nusantara', role_lawan: 'pembeli', commodity: 'Jagung Hibrida Bisi-18', qty: '15 Ton', lastMsg: 'Kami sanggup di Rp 4.800/kg', time: '10:30', isWaitingOpponent: true, currentPrice: 4800 },
      { id: 2, opponent: 'Gapoktan Sido Makmur', role_lawan: 'petani', commodity: 'Jagung Hibrida Bisi-18', qty: '15 Ton', lastMsg: 'Tawaran Rp 4.800/kg telah dikirim', time: '10:30', isWaitingOpponent: false, currentPrice: 4800 }
    ],

    masterContracts: [
      { id: 'CTR-001', commodity: 'Padi Ciherang Premium', buyer: 'PT Surya Pangan', farmer: 'KUD Tani Makmur', qty: '50000 Kg', price: 'Rp 6.200/Kg', total: 310000000, status: 'Sedang Dikirim', date: '2026-05-02', expectedDate: 'Besok' },
      { id: 'CTR-002', commodity: 'Cabai Rawit Merah Super', buyer: 'CV Makmur Abadi', farmer: 'Kelompok Tani Mekar Jaya', qty: '2000 Kg', price: 'Rp 35.000/Kg', total: 70000000, status: 'Menunggu Pengiriman', date: '2026-05-01', expectedDate: 'Lusa' }
    ],

    transactionHistory: [
      { id: 'TRX-001', type: 'Jual', commodity: 'Jagung 10 Ton', date: '2026-04-20', status: 'Selesai', role_terkait: 'PT Semesta Pangan', amount: 45000000 },
      { id: 'TRX-002', type: 'Beli', commodity: 'Padi Ciherang 50 Ton', date: '2026-04-18', status: 'Selesai', role_terkait: 'KUD Tani Makmur', amount: 310000000 },
      { id: 'TRX-003', type: 'Jual', commodity: 'Cabai Merah 2 Ton', date: '2026-04-15', status: 'Selesai', role_terkait: 'CV Makmur Abadi', amount: 70000000 },
      { id: 'TRX-004', type: 'Nego', commodity: 'Bawang Merah', date: '2026-04-26', status: 'Dibatalkan', role_terkait: 'Pak Budi', note: 'Tidak sepakat harga' }
    ],

    isSidebarOpen: true,
    userRole: null,
    isAuthenticated: false,
  }),

  // ✅ SAFETY: Getters with null-safe access
  getters: {
    safeProfile: (state) => ({ ...DEFAULT_PROFILE, ...state.userProfile }),
    safeContracts: (state) => state.masterContracts || [],
    safeCatalog: (state) => state.masterCatalog || [],
    safeNegotiations: (state) => state.masterNegotiations || [],
    safeHistory: (state) => state.transactionHistory || [],
  },

  actions: {
    toggleSidebar() {
      this.isSidebarOpen = !this.isSidebarOpen;
    },

    setRole(role) {
      this.userRole = role;
      // ✅ SAFETY: Set profile based on role, never partial
      if (role === 'petani') {
        this.userProfile = { ...PETANI_PROFILE }
      } else if (role === 'pembeli') {
        this.userProfile = { ...PEMBELI_PROFILE }
      }
    },

    switchRole(newRole) {
      this.userRole = newRole;
      // ✅ SAFETY: Spread existing to preserve custom data, then override display
      if (newRole === 'petani') {
        this.userProfile = { ...this.userProfile, ...PETANI_PROFILE }
      } else {
        this.userProfile = { ...this.userProfile, ...PEMBELI_PROFILE }
      }
    },

    authenticate() {
      this.isAuthenticated = true;
    },

    completeLogin() {
      this.isAuthenticated = true;
    },

    logout() {
      this.isAuthenticated = false;
      this.userRole = null;
      // ✅ SAFETY: Reset to DEFAULT, never to null
      this.userProfile = { ...DEFAULT_PROFILE }
    }
  }
})
