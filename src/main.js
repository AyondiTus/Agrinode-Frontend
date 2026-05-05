import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './router'
import './style.css'

const app = createApp(App)

app.config.errorHandler = (err, instance, info) => {
  console.error('🚨 [VUE ERROR]:', err, info)
  // Global error notification logic could be hooked here
}

app.use(createPinia())
app.use(router)

app.mount('#app')
