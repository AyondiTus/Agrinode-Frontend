# 🌾 AgriNode Enterprise - Deep Technical Analysis & Master Setup Guide

Dokumen ini adalah **Single Source of Truth (SSOT)** untuk arsitektur frontend AgriNode. Dokumen ini menyajikan analisis teknis mendalam (Deep Dive) untuk pembaruan dari segala aspek, visualisasi arsitektur, serta panduan *setup* lokal tingkat lanjut untuk menjamin lingkungan pengembangan yang konsisten, berkinerja tinggi, dan siap *production*.

---

## 🏗️ 1. Analisis Arsitektur & Strategi Pembaruan Menyeluruh

AgriNode mengadopsi pola **Modular Monolith** dengan ekosistem **Vue 3 (Composition API)**, **Vite**, dan **Tailwind CSS**. Analisis di bawah ini merumuskan pembaruan di setiap aspek kritikal untuk mencapai standar aplikasi *Enterprise B2B*.

### 1.1. Core Engine & Rendering (Vue 3 + Vite)
*   **Analisis Kondisi**: Aplikasi membutuhkan waktu muat (load time) yang sangat cepat meskipun memiliki komponen antarmuka yang kompleks seperti dashboard analitik dan spreadsheet.
*   **Pembaruan & Eksekusi**:
    *   **Route-Level Code Splitting**: Menerapkan fungsi `defineAsyncComponent` dan pemisahan *chunk* Vite untuk rute berat. 
    *   **DOM Virtualization**: Halaman katalog komoditas dan *Ledger* (Riwayat Transaksi) menggunakan `vue-virtual-scroller` untuk merender ribuan baris data tanpa mengorbankan FPS browser.
    *   **Pre-fetching**: Menggunakan strategi *prefetch* pada rute-rute utama setelah otentikasi berhasil.

### 1.2. State Management (Pinia)
*   **Analisis Kondisi**: Data global seperti profil pengguna, status negosiasi, dan cache komoditas butuh sentralisasi yang persisten dan terisolasi.
*   **Pembaruan & Eksekusi**:
    *   **Strict Modularization**: Pemecahan *store* menjadi entitas tunggal (`useAuthStore`, `useVaultStore`, `useLedgerStore`) untuk mencegah *state leakage* dan mempermudah unit testing.
    *   **Secure Persistence**: Implementasi `pinia-plugin-persistedstate` dengan algoritma enkripsi/dekripsi ringan (Secure Local Storage) untuk melindungi token JWT dan data sensitif pengguna.

### 1.3. UI/UX, Styling & PWA (Tailwind + Glassmorphism)
*   **Analisis Kondisi**: Antarmuka harus premium, responsif, dan dapat diakses saat koneksi internet tidak stabil (Khas wilayah agrikultur).
*   **Pembaruan & Eksekusi**:
    *   **Design System**: Sentralisasi token warna (berbasis HSL untuk tema terang/gelap) dan komponen *utility* di `index.css` dan `tailwind.config.js`. Penggunaan efek *Glassmorphism* harus mematuhi panduan performa (menghindari `backdrop-filter` berlebihan di animasi).
    *   **PWA Resilience**: Setup *Service Worker* (via `vite-plugin-pwa`) dengan strategi *Cache-First* untuk aset statis dan *Network-First* untuk pemanggilan API operasional.

### 1.4. Security, Routing & Geofencing (Jawa Timur)
*   **Analisis Kondisi**: AgriNode dikhususkan untuk ekosistem agrikultur di Provinsi Jawa Timur. Akses di luar cakupan harus dibatasi di level frontend sebelum API call.
*   **Pembaruan & Eksekusi**:
    *   **Geo-Fencing Guards**: Vue Router `beforeEach` mengevaluasi atribut data profil (`province_code`). Jika tidak sesuai (bukan wilayah Jatim), sistem merender halaman blokir (*Access Denied*).
    *   **Strict Auth Pipeline**: Implementasi pemeriksaan masa kedaluwarsa JWT secara proaktif sebelum navigasi rute (*pre-flight auth check*).

---

## 🚀 2. Evaluasi Modul Krusial (Feature Deep Dive)

### 2.1. Brankas Excel (Vault) & In-Cell Photo Upload
Modul ini menggabungkan pengalaman spreadsheet (mirip Excel) dengan unggahan berkas per-sel.
*   **Titik Pembaruan**:
    *   **Client-Side Compression**: File gambar (foto komoditas/bukti) dikompresi menggunakan *Canvas API* atau library `compressorjs` di browser **sebelum** dikonversi ke *Base64* atau dikirim via `FormData`. Ini krusial untuk menghemat bandwidth.
    *   **Strict Validation**: Pengecekan limit *Max 2MB* per foto dilakukan secara sinkronous. Validasi tipe MIME juga diperketat hanya untuk `image/jpeg` dan `image/png`.

### 2.2. Enterprise Authentication & Fallback
Sistem otentikasi B2B dengan toleransi kesalahan.
*   **Titik Pembaruan**:
    *   **Split-Screen UI**: Antarmuka *login* modern dengan pemisahan visual (kiri untuk form, kanan untuk *branding/carousel*).
    *   **Mock Fallback Mechanism**: Jika server Core API *down* (Timeout/500), sistem otomatis beralih menggunakan data otentikasi *mock* lokal khusus untuk keperluan *Demo Day* agar aplikasi tetap berjalan lancar tanpa interupsi.

### 2.3. Negosiasi & Smart Contract (Event-Driven Preparedness)
*   **Titik Pembaruan**:
    *   **Optimistic UI**: Pembaruan status (Tawaran Diterima/Ditolak) direfleksikan seketika di UI, dengan *background synchronization* berjalan di belakang.
    *   Struktur komponen telah disiapkan untuk integrasi *WebSocket*, beralih dari pola *Polling* REST konvensional.

---

## 📊 3. Visualisasi Arsitektur & Alur Data

Diagram berikut merepresentasikan aliran data dan arsitektur ketahanan (*Resilience Architecture*) AgriNode.

```mermaid
graph TD
    subgraph Frontend_App [AgriNode Vue 3 Client]
        Router[Vue Router & Guards]
        UI[Pages & Components]
        Store[(Pinia Stores)]
        
        Router -->|1. Validate Auth & Geo| UI
        UI <-->|2. State Binding| Store
    end

    subgraph Security_Performance_Layer [Middleware & Workers]
        GeoFence{Geo-Fencing Check}
        Compressor[Image Compressor Engine]
        Mock[Mock Fallback API]
        
        UI -->|Upload Image| Compressor
        Compressor -->|Compressed Blob/Base64| Store
        Store -->|Geo Validation| GeoFence
        GeoFence -->|Pass (Jatim)| Backend
        GeoFence -->|Fail| Deny[Block Access]
    end

    subgraph External [External Services]
        Backend[(Core Backend API)]
        Store -.->|Fetch Data| Backend
        Backend -.->|Timeout / Error| Mock
        Mock -.->|Inject Demo Data| Store
    end
```

---

## 💻 4. Panduan Setup Lokal (Deep & Clean Installation Guide)

Panduan ini menjamin instalasi yang identik antar-developer, meminimalisir masalah *cache* basi, dan memaksimalkan performa *development server*. Ikuti langkah-langkah ini secara berurutan.

### Tahap 1: Persyaratan Sistem (Prerequisites)
Pastikan spesifikasi mesin pengembangan Anda memenuhi standar:
1.  **Node.js**: Wajib versi **v18.17.0+** atau **v20.x (LTS)**. (Gunakan NVM/NVM-Windows untuk manajemen versi).
2.  **Package Manager**: `npm` (terbawa oleh Node.js). Disarankan `npm v9+`.
3.  **Editor**: Visual Studio Code dengan ekstensi:
    *   `Vue.volar` (Vue Language Features)
    *   `Vue.vscode-typescript-vue-plugin`
    *   `esbenp.prettier-vscode`
    *   `dbaeumer.vscode-eslint`
4.  **Browser**: Google Chrome / Microsoft Edge (terbaru) dengan **Vue DevTools Extension** terinstal.

### Tahap 2: Pembersihan Cache Total (Clean Slate)
Langkah wajib bagi developer yang berpindah *branch* atau mengalami *bug* aneh (Vite caching issues). Buka terminal di *root directory* proyek (`AgriNode-Frontend`):

**Untuk Pengguna Windows (PowerShell/CMD):**
```cmd
rmdir /s /q node_modules
rmdir /s /q dist
del package-lock.json
npm cache clean --force
```

**Untuk Pengguna macOS / Linux:**
```bash
rm -rf node_modules dist package-lock.json
npm cache clean --force
```

### Tahap 3: Instalasi Dependensi Terkalibrasi
Lakukan instalasi secara bersih.
```bash
npm install
```
*(Catatan: Jika terjadi konflik antar dependensi karena plugin tertentu (misal: PWA), gunakan `npm install --legacy-peer-deps`. Namun hindari jika tidak mendesak).*

### Tahap 4: Konfigurasi Environment (.env)
Aplikasi membutuhkan variabel lingkungan untuk berjalan.
1.  Duplikat file `.env.example` menjadi `.env.development` (atau buat baru di direktori *root*).
2.  Isi dengan konfigurasi mendalam berikut:

```env
# Mode Aplikasi
VITE_APP_ENV=development

# URL Backend Core API (Gunakan Localhost atau Staging URL)
VITE_API_BASE_URL=http://localhost:3000/api/v1

# Konfigurasi Fitur Vault/Brankas
VITE_MAX_UPLOAD_SIZE_MB=2

# Feature Flags (Untuk mengaktifkan/mematikan fitur saat Demo)
VITE_ENABLE_MOCK_FALLBACK=true
VITE_ENABLE_GEO_FENCING=true
VITE_ALLOWED_PROVINCE_CODE=35 # 35 adalah kode area Jawa Timur
```

### Tahap 5: Menjalankan Development Server (High-Performance Mode)
Gunakan perintah pengembangan khusus untuk memaksa Vite melakukan rekalkulasi dan *Pre-Bundling* (Dependency Optimization) ulang. Ini menjamin kestabilan HMR (Hot Module Replacement).

```bash
npm run dev -- --force
```
*   Tunggu hingga Vite menginformasikan bahwa *server* siap.
*   Buka browser dan navigasikan ke: `http://localhost:5173/`
*   Buka tab **Console (F12)** untuk melihat log *booting* aplikasi.

### Tahap 6: Prosedur Build Production & Analisis Bundling
Sebelum membuat *Pull Request* atau mendeliver aplikasi, selalu pastikan proses *build* berhasil dan optimal tanpa *memory leak*.

1.  **Lakukan Type-Checking dan Build:**
    ```bash
    npm run build
    ```
    *Proses ini menjalankan `vue-tsc --noEmit` untuk validasi tipe TypeScript (jika ada), lalu melakukan minifikasi dengan Rollup.*

2.  **Preview Hasil Build (Lokal):**
    Jalankan server statis ringan untuk menguji aplikasi seolah-olah sudah berada di server produksi.
    ```bash
    npm run preview
    ```
    *Akses URL preview yang diberikan terminal untuk menguji fitur Service Worker (PWA) yang tidak aktif di mode `dev`.*

---

**🔥 Panduan Penyelesaian Masalah (Troubleshooting Cepat)**
*   **Error "Cannot find module..." saat npm run dev**: Hapus folder `.vite` di dalam `node_modules` dan jalankan ulang `npm run dev -- --force`.
*   **Perubahan UI (Tailwind) tidak muncul**: Pastikan file Anda terdaftar di `content` array pada `tailwind.config.js`. Simpan ulang file untuk memicu HMR Vite.
*   **Akses Ditolak (Geofencing Aktif)**: Jika Anda menguji di luar area, ubah sementara `VITE_ENABLE_GEO_FENCING=false` di file `.env.development` Anda.
