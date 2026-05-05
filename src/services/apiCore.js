import axios from 'axios'

const apiCore = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json'
  }
})

apiCore.interceptors.response.use(
  (response) => {
    return response
  },
  (error) => {
    if (!error.response) {
      console.error('🚨 [NETWORK ERROR]: Koneksi internet terputus')
    } else {
      const status = error.response.status
      if (status === 401 || status === 403) {
        console.error('🚨 [AUTH ERROR]: Akses Ditolak dari Backend')
      } else if (status === 500) {
        console.error('🚨 [SERVER ERROR]: Server Backend sedang gangguan')
      } else {
        console.error(`🚨 [API ERROR ${status}]:`, error.response.data)
      }
    }
    
    // Return Promise.reject so local components can stop loading states
    return Promise.reject(error)
  }
)

export default apiCore
