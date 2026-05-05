<script setup>
import { onMounted } from 'vue'
import { RouterView } from 'vue-router'
import { useAppStore } from '@/stores/appStore'
import { runSmartAutoClean } from '@/utils/autoCleaner'
import Sidebar from './components/Layout/Sidebar.vue'
import Topbar from './components/Layout/Topbar.vue'
import OfflineBanner from './components/UI/OfflineBanner.vue'

const appStore = useAppStore()

onMounted(() => {
  // Anti-Lag Logic: Delay execution for 10 seconds to not block initial render
  setTimeout(() => {
    // Use requestIdleCallback if supported by the browser, fallback to normal execution
    if ('requestIdleCallback' in window) {
      requestIdleCallback(() => runSmartAutoClean())
    } else {
      runSmartAutoClean()
    }
  }, 10000)
})
</script>

<template>
  <div class="flex h-screen bg-gray-50 overflow-hidden font-sans">
    <OfflineBanner />
    
    <!-- Render Layout only if Authenticated -->
    <template v-if="appStore.isAuthenticated">
      <Sidebar />
      <div class="flex-1 flex flex-col overflow-hidden">
        <Topbar />
        <main class="flex-1 overflow-x-hidden overflow-y-auto bg-gray-50 p-6">
          <router-view v-slot="{ Component }">
            <transition name="fade" mode="out-in">
              <component :is="Component" />
            </transition>
          </router-view>
        </main>
      </div>
    </template>

    <!-- Full Screen View for Auth Routes -->
    <template v-else>
      <main class="flex-1 h-full w-full overflow-y-auto">
        <router-view v-slot="{ Component }">
          <transition name="fade" mode="out-in">
            <component :is="Component" />
          </transition>
        </router-view>
      </main>
    </template>
    
  </div>
</template>

<style scoped>
/* Ensure smooth fade transition between routes */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
