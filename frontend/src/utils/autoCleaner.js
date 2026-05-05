export const runSmartAutoClean = async () => {
  try {
    const lastCleanStr = localStorage.getItem('agrinode_last_clean')
    const now = Date.now()

    // 12 hours in milliseconds = 43200000
    if (lastCleanStr) {
      const lastClean = parseInt(lastCleanStr, 10)
      if (now - lastClean < 43200000) {
        // Less than 12 hours have passed, abort clean to save memory/cpu
        return
      }
    }

    // --- Safe Wipe Logic ---
    
    // 1. Clear SessionStorage (temporary session data)
    sessionStorage.clear()
    
    // 2. Clear PWA Caches (Vite assets)
    if ('caches' in window) {
      const keys = await caches.keys()
      for (const key of keys) {
        await caches.delete(key)
      }
    }
    
    // Note: LocalStorage is INTENTIONALLY NOT fully cleared to preserve Pinia auth states.
    // Update the timestamp of the last clean
    localStorage.setItem('agrinode_last_clean', now.toString())
    
    console.log('✨ [Auto-Cleaner]: Cache sampah berhasil dibersihkan di latar belakang.')
  } catch (error) {
    console.error('🚨 [Auto-Cleaner ERROR]:', error)
  }
}
