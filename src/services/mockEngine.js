// src/services/mockEngine.js
export const fakeApiCall = (data, delay = 800) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve(data);
    }, delay);
  });
};

export const mockDashboard = {
  revenue: "$1.2M",
  activeContracts: 45,
  pendingNegotiations: 12,
  weather: {
    status: "Cerah",
    temp: "28°C",
    humidity: "65%",
    alert: null // or "Hujan Ekstrem"
  },
  priceChart: {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul'],
    data: [65, 59, 80, 81, 56, 55, 40]
  }
};

export const mockCommodities = [
  { id: 1, name: "Urea Granule 46%", price: "$400/MT", stock: "10,000 MT", origin: "Pupuk Kaltim", image: "https://via.placeholder.com/150/005626/FFFFFF?text=Urea" },
  { id: 2, name: "NPK 15-15-15", price: "$450/MT", stock: "5,000 MT", origin: "Petrokimia Gresik", image: "https://via.placeholder.com/150/F5B041/FFFFFF?text=NPK" },
  { id: 3, name: "KCl Muriate of Potash", price: "$380/MT", stock: "8,000 MT", origin: "Canpotex", image: "https://via.placeholder.com/150/005626/FFFFFF?text=KCl" },
  { id: 4, name: "DAP Diammonium Phosphate", price: "$520/MT", stock: "3,000 MT", origin: "Ma'aden", image: "https://via.placeholder.com/150/F5B041/FFFFFF?text=DAP" },
];

export const mockContracts = [
  { id: "CTX-2026-001", buyer: "AgriCorp Sejahtera", commodity: "Urea Granule 46%", volume: "500 MT", price: "$200,000", status: "Terkunci", date: "2026-04-15" },
  { id: "CTX-2026-002", buyer: "Tani Makmur Group", commodity: "NPK 15-15-15", volume: "1,000 MT", price: "$450,000", status: "Menunggu", date: "2026-04-28" },
  { id: "CTX-2026-003", buyer: "Global Farmindo", commodity: "KCl Muriate of Potash", volume: "250 MT", price: "$95,000", status: "Terkunci", date: "2026-04-10" },
];

export const mockChatHistory = [
  { sender: 'ai', text: 'Halo! Saya AgriNode AI Assistant. Ada yang bisa saya bantu terkait kontrak atau analisis harga hari ini?', time: '10:00 AM' }
];
