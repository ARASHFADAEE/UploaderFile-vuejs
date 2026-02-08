<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../../stores/auth'
import { LogOut, User, UploadCloud } from 'lucide-vue-next'

const router = useRouter()
const authStore = useAuthStore()

const isAuthenticated = computed(() => !!authStore.user)
const userEmail = computed(() => authStore.user?.email)

const handleLogout = async () => {
  await authStore.signOut()
  router.push('/')
}
</script>

<template>
  <header class="bg-white border-b border-gray-100 sticky top-0 z-50">
    <div class="container mx-auto px-4 h-16 flex items-center justify-between">
      <!-- Logo / Brand -->
      <router-link to="/" class="flex items-center gap-2 text-primary-600 hover:text-primary-700 transition">
        <UploadCloud class="w-8 h-8" />
        <span class="text-xl font-bold tracking-tight">آپلودر فایل</span>
      </router-link>

      <!-- Navigation -->
      <nav class="flex items-center gap-4">
        <template v-if="isAuthenticated">
          <router-link 
            to="/dashboard" 
            class="text-gray-600 hover:text-primary-600 font-medium transition"
            active-class="text-primary-600"
          >
            داشبورد
          </router-link>
          
          <div class="h-6 w-px bg-gray-200 mx-1"></div>
          
          <div class="flex items-center gap-3">
            <span class="text-sm text-gray-500 hidden sm:block">{{ userEmail }}</span>
            <button 
              @click="handleLogout"
              class="flex items-center gap-2 text-gray-500 hover:text-red-500 transition"
              title="خروج"
            >
              <LogOut class="w-5 h-5" />
            </button>
          </div>
        </template>
        
        <template v-else>
          <router-link 
            to="/login" 
            class="text-gray-600 hover:text-primary-600 font-medium transition"
          >
            ورود
          </router-link>
          <router-link 
            to="/register" 
            class="bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-lg font-medium transition shadow-sm hover:shadow-md"
          >
            ثبت‌نام
          </router-link>
        </template>
      </nav>
    </div>
  </header>
</template>
