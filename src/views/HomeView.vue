<script setup lang="ts">
import { ref } from 'vue'
import FileUploader from '../components/upload/FileUploader.vue'
import UrlUploader from '../components/upload/UrlUploader.vue'
import { useAuthStore } from '../stores/auth'

const authStore = useAuthStore()
const activeTab = ref<'file' | 'url'>('file')
</script>

<template>
  <div class="max-w-3xl mx-auto">
    <!-- Hero Section -->
    <div class="text-center mb-12 mt-8">
      <h1 class="text-4xl font-extrabold text-gray-900 mb-4 tracking-tight leading-tight">
        آپلود و اشتراک‌گذاری <span class="text-primary-600">سریع و امن</span> فایل‌ها
      </h1>
      <p class="text-lg text-gray-600 max-w-2xl mx-auto">
        فایل‌های خود را به سادگی آپلود کنید و لینک دانلود مستقیم دریافت کنید. 
        بدون محدودیت سرعت و با رابط کاربری مدرن.
      </p>
    </div>

    <!-- Main Card -->
    <div class="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
      <!-- Tabs -->
      <div class="flex border-b border-gray-100">
        <button 
          @click="activeTab = 'file'"
          class="flex-1 py-4 text-center font-medium transition relative"
          :class="activeTab === 'file' ? 'text-primary-600' : 'text-gray-500 hover:text-gray-700'"
        >
          آپلود فایل
          <div v-if="activeTab === 'file'" class="absolute bottom-0 left-0 right-0 h-0.5 bg-primary-600"></div>
        </button>
        <button 
          @click="activeTab = 'url'"
          class="flex-1 py-4 text-center font-medium transition relative"
          :class="activeTab === 'url' ? 'text-primary-600' : 'text-gray-500 hover:text-gray-700'"
        >
          آپلود از لینک
          <div v-if="activeTab === 'url'" class="absolute bottom-0 left-0 right-0 h-0.5 bg-primary-600"></div>
        </button>
      </div>

      <!-- Content -->
      <div class="p-6 md:p-8">
        <div v-if="activeTab === 'file'">
          <FileUploader />
        </div>
        <div v-else>
          <UrlUploader />
        </div>
      </div>
    </div>

    <!-- Features Grid -->
    <div class="grid md:grid-cols-3 gap-6 mt-16">
      <div class="bg-white p-6 rounded-xl border border-gray-100 shadow-sm text-center">
        <div class="w-12 h-12 bg-blue-50 text-blue-600 rounded-lg flex items-center justify-center mx-auto mb-4">
          <svg xmlns="http://www.w3.org/2000/svg" class="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
        </div>
        <h3 class="font-bold text-gray-900 mb-2">سرعت بالا</h3>
        <p class="text-sm text-gray-500">سرعت آپلود و دانلود بهینه شده برای بهترین تجربه</p>
      </div>

      <div class="bg-white p-6 rounded-xl border border-gray-100 shadow-sm text-center">
        <div class="w-12 h-12 bg-purple-50 text-purple-600 rounded-lg flex items-center justify-center mx-auto mb-4">
          <svg xmlns="http://www.w3.org/2000/svg" class="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
          </svg>
        </div>
        <h3 class="font-bold text-gray-900 mb-2">امنیت فایل‌ها</h3>
        <p class="text-sm text-gray-500">فایل‌های شما با بالاترین استانداردهای امنیتی نگهداری می‌شوند</p>
      </div>

      <div class="bg-white p-6 rounded-xl border border-gray-100 shadow-sm text-center">
        <div class="w-12 h-12 bg-green-50 text-green-600 rounded-lg flex items-center justify-center mx-auto mb-4">
          <svg xmlns="http://www.w3.org/2000/svg" class="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
          </svg>
        </div>
        <h3 class="font-bold text-gray-900 mb-2">مدیریت آسان</h3>
        <p class="text-sm text-gray-500">داشبورد اختصاصی برای مدیریت کامل فایل‌های آپلود شده</p>
      </div>
    </div>
  </div>
</template>
