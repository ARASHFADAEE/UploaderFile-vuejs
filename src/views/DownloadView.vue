<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import api from '../services/api'
import { File as FileIcon, Download, Calendar, HardDrive, Loader2, AlertCircle } from 'lucide-vue-next'
import type { FileRecord } from '../stores/files'

const route = useRoute()
const file = ref<FileRecord | null>(null)
const loading = ref(true)
const error = ref('')

onMounted(async () => {
  const fileId = route.params.id as string
  if (!fileId) {
    error.value = 'شناسه فایل نامعتبر است'
    loading.value = false
    return
  }

  try {
    const { data } = await api.get(`/files/${fileId}`)
    file.value = data
  } catch (err) {
    console.error(err)
    error.value = 'فایل مورد نظر یافت نشد یا حذف شده است'
  } finally {
    loading.value = false
  }
})

const formatSize = (bytes: number) => {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString('fa-IR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  })
}

const handleDownload = () => {
  if (file.value) {
    window.location.href = file.value.download_url
  }
}
</script>

<template>
  <div class="max-w-md mx-auto mt-16">
    <div v-if="loading" class="text-center">
      <Loader2 class="w-10 h-10 animate-spin text-primary-600 mx-auto mb-4" />
      <p class="text-gray-500">در حال دریافت اطلاعات فایل...</p>
    </div>

    <div v-else-if="error" class="bg-white p-8 rounded-xl shadow-sm border border-red-100 text-center">
      <div class="w-16 h-16 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-4">
        <AlertCircle class="w-8 h-8" />
      </div>
      <h1 class="text-xl font-bold text-gray-900 mb-2">خطا</h1>
      <p class="text-gray-500 mb-6">{{ error }}</p>
      <router-link to="/" class="text-primary-600 hover:text-primary-700 font-medium">
        بازگشت به صفحه اصلی
      </router-link>
    </div>

    <div v-else-if="file" class="bg-white p-8 rounded-xl shadow-lg border border-gray-100 text-center relative overflow-hidden">
      <!-- Decorative background pattern -->
      <div class="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-primary-400 to-primary-600"></div>

      <div class="w-20 h-20 bg-primary-50 text-primary-600 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-inner">
        <FileIcon class="w-10 h-10" />
      </div>

      <h1 class="text-xl font-bold text-gray-900 mb-2 break-words" dir="ltr">{{ file.original_name }}</h1>
      <p class="text-gray-500 text-sm mb-8">این فایل برای دانلود در دسترس است</p>

      <div class="grid grid-cols-2 gap-4 mb-8">
        <div class="bg-gray-50 p-4 rounded-xl border border-gray-100">
          <div class="flex items-center justify-center gap-2 text-gray-500 mb-1 text-xs">
            <HardDrive class="w-4 h-4" />
            حجم فایل
          </div>
          <div class="font-bold text-gray-900 dir-ltr">{{ formatSize(file.size) }}</div>
        </div>
        <div class="bg-gray-50 p-4 rounded-xl border border-gray-100">
          <div class="flex items-center justify-center gap-2 text-gray-500 mb-1 text-xs">
            <Calendar class="w-4 h-4" />
            تاریخ آپلود
          </div>
          <div class="font-bold text-gray-900">{{ formatDate(file.created_at) }}</div>
        </div>
      </div>

      <button 
        @click="handleDownload"
        class="w-full bg-primary-600 text-white py-4 rounded-xl hover:bg-primary-700 transition shadow-lg hover:shadow-xl hover:-translate-y-1 transform duration-200 flex items-center justify-center gap-3 font-bold text-lg"
      >
        <Download class="w-6 h-6" />
        دانلود فایل
      </button>

      <p class="mt-6 text-xs text-gray-400">
        با دانلود این فایل، شرایط و قوانین سایت را می‌پذیرید.
      </p>
    </div>
  </div>
</template>
