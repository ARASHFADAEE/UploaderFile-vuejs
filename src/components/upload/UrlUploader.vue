<script setup lang="ts">
import { ref } from 'vue'
import { useFilesStore } from '../../stores/files'
import { useAuthStore } from '../../stores/auth'
import { UploadCloud, Link, X, Check, Copy, Loader2, AlertCircle } from 'lucide-vue-next'

const filesStore = useFilesStore()
const authStore = useAuthStore()

const url = ref('')
const customFilename = ref('')
const uploadResult = ref<{ download_url: string; filename: string } | null>(null)
const error = ref('')

const handleUpload = async () => {
  error.value = ''
  uploadResult.value = null

  if (!url.value) {
    error.value = 'لطفاً لینک فایل را وارد کنید'
    return
  }

  if (!authStore.user) {
    error.value = 'برای آپلود فایل لطفاً ابتدا وارد شوید یا ثبت‌نام کنید'
    return
  }

  // Basic URL validation
  try {
    new URL(url.value)
  } catch (e) {
    error.value = 'لینک وارد شده نامعتبر است'
    return
  }

  try {
    const result = await filesStore.uploadFromUrl(url.value, customFilename.value)
    uploadResult.value = {
      download_url: `${window.location.origin}/download/${result.id}`,
      filename: result.filename
    }
    url.value = ''
    customFilename.value = ''
  } catch (err: any) {
    console.error(err)
    if (err.message && err.message.includes('Failed to fetch')) {
      error.value = 'خطا در دریافت فایل. ممکن است سرور مبدا اجازه دسترسی مستقیم (CORS) را نداده باشد.'
    } else {
      error.value = 'خطا در آپلود فایل. لطفاً لینک را بررسی کنید و مجدداً تلاش کنید.'
    }
  }
}

const copyLink = async () => {
  if (uploadResult.value) {
    try {
      await navigator.clipboard.writeText(uploadResult.value.download_url)
    } catch (err) {
      console.error('Failed to copy', err)
    }
  }
}
</script>

<template>
  <div class="w-full">
    <!-- Success Result -->
    <div v-if="uploadResult" class="bg-green-50 border border-green-200 rounded-xl p-6 mb-6 text-center animate-fade-in">
      <div class="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
        <Check class="w-8 h-8" />
      </div>
      <h3 class="text-lg font-bold text-green-800 mb-2">آپلود با موفقیت انجام شد!</h3>
      <p class="text-green-700 mb-6">فایل شما آماده اشتراک‌گذاری است</p>
      
      <div class="flex items-center gap-2 bg-white border border-green-200 rounded-lg p-2 max-w-lg mx-auto">
        <input 
          readonly 
          :value="uploadResult.download_url" 
          class="flex-1 bg-transparent border-none focus:ring-0 text-sm text-gray-600 px-2 dir-ltr"
          dir="ltr"
        />
        <button 
          @click="copyLink"
          class="bg-green-100 hover:bg-green-200 text-green-700 p-2 rounded-md transition"
          title="کپی لینک"
        >
          <Copy class="w-5 h-5" />
        </button>
      </div>
      
      <button 
        @click="uploadResult = null" 
        class="mt-6 text-green-600 hover:text-green-700 text-sm font-medium"
      >
        آپلود فایل جدید
      </button>
    </div>

    <!-- Upload Form -->
    <div v-else>
      <div class="bg-gray-50 rounded-xl p-8 border border-gray-200">
        <div class="w-16 h-16 bg-white text-primary-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-sm border border-gray-100">
          <Link class="w-8 h-8" />
        </div>
        
        <h3 class="text-lg font-medium text-gray-900 mb-6 text-center">آپلود مستقیم از طریق لینک</h3>

        <div class="space-y-4 max-w-lg mx-auto">
          <div>
            <label for="url" class="block text-sm font-medium text-gray-700 mb-1">لینک فایل</label>
            <div class="relative">
              <input
                id="url"
                v-model="url"
                type="url"
                class="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition dir-ltr text-left"
                placeholder="https://example.com/file.pdf"
                dir="ltr"
                :disabled="filesStore.uploading"
              />
              <Link class="w-5 h-5 text-gray-400 absolute left-3 top-3.5" />
            </div>
            <p class="text-xs text-gray-500 mt-1">لینک باید مستقیم و عمومی باشد (بدون نیاز به لاگین)</p>
          </div>

          <div>
            <label for="filename" class="block text-sm font-medium text-gray-700 mb-1">نام فایل (اختیاری)</label>
            <input
              id="filename"
              v-model="customFilename"
              type="text"
              class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition"
              placeholder="نام دلخواه برای ذخیره فایل"
              :disabled="filesStore.uploading"
            />
          </div>

          <button 
            @click="handleUpload"
            :disabled="filesStore.uploading || !url"
            class="w-full bg-primary-600 text-white py-3 rounded-lg hover:bg-primary-700 transition font-medium shadow-sm hover:shadow-md flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Loader2 v-if="filesStore.uploading" class="w-5 h-5 animate-spin" />
            <UploadCloud v-else class="w-5 h-5" />
            <span>{{ filesStore.uploading ? 'در حال دریافت و آپلود...' : 'آپلود فایل' }}</span>
          </button>
        </div>

        <!-- Error Message -->
        <div v-if="error" class="mt-6 bg-red-50 text-red-600 p-4 rounded-lg text-sm flex items-start gap-2 max-w-lg mx-auto">
          <AlertCircle class="w-5 h-5 shrink-0 mt-0.5" />
          <div class="flex-1">{{ error }}</div>
        </div>

        <!-- Progress Bar -->
        <div v-if="filesStore.uploading" class="mt-6 max-w-lg mx-auto">
          <div class="flex items-center justify-between text-sm text-gray-600 mb-2">
            <span class="flex items-center gap-2">
              <Loader2 class="w-4 h-4 animate-spin" />
              {{ filesStore.uploadProgress < 50 ? 'در حال دریافت فایل...' : 'در حال آپلود به سرور...' }}
            </span>
            <span>{{ Math.round(filesStore.uploadProgress) }}%</span>
          </div>
          <div class="h-2 bg-gray-200 rounded-full overflow-hidden">
            <div 
              class="h-full bg-primary-600 transition-all duration-300 rounded-full"
              :style="{ width: `${filesStore.uploadProgress}%` }"
            ></div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
