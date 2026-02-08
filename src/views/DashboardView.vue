<script setup lang="ts">
import FileList from '../components/file/FileList.vue'
import { UploadCloud } from 'lucide-vue-next'
</script>

<template>
  <div class="max-w-5xl mx-auto">
    <div class="flex items-center justify-between mb-8">
      <div>
        <h1 class="text-2xl font-bold text-gray-900 mb-1">داشبورد</h1>
        <p class="text-gray-500">مدیریت فایل‌های آپلود شده</p>
      </div>
      
      <router-link 
        to="/" 
        class="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 transition flex items-center gap-2 text-sm font-medium shadow-sm"
      >
        <UploadCloud class="w-4 h-4" />
        آپلود فایل جدید
      </router-link>
    </div>

    <FileList />
  </div>
</template>
