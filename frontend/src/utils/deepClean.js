export const performDeepClean = async () => {
  try {
    // 1. Clear LocalStorage
    localStorage.clear()
    
    // 2. Clear SessionStorage
    sessionStorage.clear()
    
    // 3. Clear PWA Caches
    if ('caches' in window) {
      const keys = await caches.keys()
      for (const key of keys) {
        await caches.delete(key)
      }
    }
    
    // 4. Unregister Service Workers
    if ('serviceWorker' in navigator) {
      const registrations = await navigator.serviceWorker.getRegistrations()
      for (const reg of registrations) {
        await reg.unregister()
      }
    }
    
    console.log('🧹 [DEEP CLEAN]: LocalStorage, SessionStorage, Caches, and Service Workers wiped.')
    
    // 5. Hard Reload
    // Note: reload(true) is deprecated in some modern browsers but still acts as standard reload.
    // For a true hard reload, standard location.reload() works fine when caches are wiped.
    window.location.reload(true)
  } catch (error) {
    console.error('🚨 [DEEP CLEAN ERROR]: Failed to wipe browser caches:', error)
  }
}
