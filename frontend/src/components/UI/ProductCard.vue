<script setup>
import { defineProps } from 'vue'
import { Package, MapPin } from 'lucide-vue-next'

const props = defineProps({
  product: {
    type: Object,
    required: true
  }
})

const emit = defineEmits(['negotiate'])
</script>

<template>
  <div class="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow border border-gray-100 group">
    <div class="h-40 bg-gray-100 relative overflow-hidden flex items-center justify-center">
      <img :src="product.image" :alt="product.name" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
      <div class="absolute top-3 right-3 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-bold text-primary shadow-sm">
        {{ product.price }}
      </div>
    </div>
    <div class="p-5">
      <h3 class="font-bold text-lg text-gray-800 mb-2 truncate">{{ product.name }}</h3>
      <div class="space-y-2 mb-4">
        <div class="flex items-center text-sm text-gray-500">
          <Package class="w-4 h-4 mr-2 text-gray-400" />
          <span>Stok: <strong class="text-gray-700">{{ product.stock }}</strong></span>
        </div>
        <div class="flex items-center text-sm text-gray-500">
          <MapPin class="w-4 h-4 mr-2 text-gray-400" />
          <span>Asal: <strong class="text-gray-700">{{ product.origin }}</strong></span>
        </div>
      </div>
      <button 
        @click="emit('negotiate', product)"
        class="w-full bg-primary hover:bg-primary-dark text-white font-medium py-2 rounded-2xl transition-colors"
      >
        Ajukan Negosiasi
      </button>
    </div>
  </div>
</template>
