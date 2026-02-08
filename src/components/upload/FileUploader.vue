<script setup lang="ts">
import { ref } from 'vue'
import { useFilesStore } from '../../stores/files'
import { useAuthStore } from '../../stores/auth'
import { UploadCloud, File as FileIcon, X, Check, Copy, Loader2 } from 'lucide-vue-next'

const filesStore = useFilesStore()
const authStore = useAuthStore()

const isDragging = ref(false)
const selectedFile = ref<File | null>(null)
const uploadResult = ref<{ download_url: string; filename: string } | null>(null)
const error = ref('')

const handleDragOver = (e: DragEvent) => {
  e.preventDefault()
  isDragging.value = true
}

const handleDragLeave = (e: DragEvent) => {
  e.preventDefault()
  isDragging.value = false
}

const handleDrop = (e: DragEvent) => {
  e.preventDefault()
  isDragging.value = false
  const files = e.dataTransfer?.files
  if (files && files.length > 0) {
    selectedFile.value = files[0]
    error.value = ''
    uploadResult.value = null
  }
}

const handleFileSelect = (e: Event) => {
  const input = e.target as HTMLInputElement
  if (input.files && input.files.length > 0) {
    selectedFile.value = input.files[0]
    error.value = ''
    uploadResult.value = null
  }
}

const clearSelection = () => {
  selectedFile.value = null
  error.value = ''
  uploadResult.value = null
}

const uploadFile = async () => {
  if (!selectedFile.value) return
  if (!authStore.user) {
    error.value = 'برای آپلود فایل لطفاً ابتدا وارد شوید یا ثبت‌نام کنید'
    return
  }

  try {
    error.value = ''
    const result = await filesStore.uploadFile(selectedFile.value)
    uploadResult.value = {
      download_url: `${window.location.origin}/download/${result.id}`,
      filename: result.filename
    }
    selectedFile.value = null
  } catch (err: any) {
    console.error(err)
    error.value = 'خطا در آپلود فایل. لطفاً مجدداً تلاش کنید.'
  }
}

const copyLink = async () => {
  if (uploadResult.value) {
    try {
      await navigator.clipboard.writeText(uploadResult.value.download_url)
      // Could show a toast here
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

    <!-- Upload Area -->
    <div v-else>
      <div 
        class="relative border-2 border-dashed rounded-xl p-8 transition-all duration-200 text-center"
        :class="[
          isDragging ? 'border-primary-500 bg-primary-50' : 'border-gray-300 hover:border-primary-400 hover:bg-gray-50',
          filesStore.uploading ? 'opacity-50 pointer-events-none' : ''
        ]"
        @dragover="handleDragOver"
        @dragleave="handleDragLeave"
        @drop="handleDrop"
      >
        <input 
          type="file" 
          class="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          @change="handleFileSelect"
          :disabled="filesStore.uploading"
        />
        
        <div v-if="selectedFile" class="py-4">
          <div class="w-16 h-16 bg-primary-100 text-primary-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <FileIcon class="w-8 h-8" />
          </div>
          <h3 class="text-lg font-medium text-gray-900 mb-1">{{ selectedFile.name }}</h3>
          <p class="text-sm text-gray-500 mb-4">{{ (selectedFile.size / 1024 / 1024).toFixed(2) }} MB</p>
          
          <div class="flex justify-center gap-3 relative z-10">
            <button 
              @click.stop="clearSelection"
              class="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition text-sm font-medium"
            >
              تغییر فایل
            </button>
            <button 
              @click.stop="uploadFile"
              class="px-6 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition text-sm font-medium shadow-sm hover:shadow-md flex items-center gap-2"
            >
              <span>آپلود فایل</span>
              <UploadCloud class="w-4 h-4" />
            </button>
          </div>
        </div>

        <div v-else class="py-8">
          <div class="w-20 h-20 bg-gray-100 text-gray-400 rounded-full flex items-center justify-center mx-auto mb-4">
            <UploadCloud class="w-10 h-10" />
          </div>
          <h3 class="text-lg font-medium text-gray-900 mb-2">فایل خود را اینجا رها کنید</h3>
          <p class="text-gray-500 mb-6">یا برای انتخاب فایل کلیک کنید</p>
          <p class="text-xs text-gray-400">حداکثر حجم فایل: ۵۰ مگابایت</p>
        </div>
      </div>

      <!-- Error Message -->
      <div v-if="error" class="mt-4 bg-red-50 text-red-600 p-3 rounded-lg text-sm flex items-center gap-2">
        <X class="w-4 h-4" />
        {{ error }}
      </div>

      <!-- Progress Bar -->
      <div v-if="filesStore.uploading" class="mt-6">
        <div class="flex items-center justify-between text-sm text-gray-600 mb-2">
          <span class="flex items-center gap-2">
            <Loader2 class="w-4 h-4 animate-spin" />
            در حال آپلود...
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
</template>
