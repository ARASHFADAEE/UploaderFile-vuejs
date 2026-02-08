<script setup lang="ts">
import { onMounted } from 'vue'
import { useFilesStore } from '../../stores/files'
import { File as FileIcon, Trash2, Copy, Download, Loader2, Calendar } from 'lucide-vue-next'

const filesStore = useFilesStore()

onMounted(() => {
  filesStore.fetchUserFiles()
})

const copyLink = async (id: string) => {
  const url = `${window.location.origin}/download/${id}`
  try {
    await navigator.clipboard.writeText(url)
    // Toast would be nice
  } catch (err) {
    console.error('Failed to copy', err)
  }
}

const handleDelete = async (id: string, path: string) => {
  if (confirm('آیا از حذف این فایل اطمینان دارید؟')) {
    await filesStore.deleteFile(id, path)
  }
}

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString('fa-IR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  })
}

const formatSize = (bytes: number) => {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}
</script>

<template>
  <div class="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
    <div v-if="filesStore.loading" class="p-12 text-center text-gray-500">
      <Loader2 class="w-8 h-8 animate-spin mx-auto mb-2" />
      <p>در حال بارگذاری فایل‌ها...</p>
    </div>

    <div v-else-if="filesStore.files.length === 0" class="p-12 text-center text-gray-500">
      <div class="w-16 h-16 bg-gray-50 text-gray-400 rounded-full flex items-center justify-center mx-auto mb-4">
        <FileIcon class="w-8 h-8" />
      </div>
      <h3 class="text-lg font-medium text-gray-900 mb-1">هیچ فایلی یافت نشد</h3>
      <p class="mb-6">شما هنوز هیچ فایلی آپلود نکرده‌اید</p>
      <router-link to="/" class="text-primary-600 hover:text-primary-700 font-medium">
        آپلود اولین فایل
      </router-link>
    </div>

    <div v-else class="overflow-x-auto">
      <table class="w-full text-right">
        <thead class="bg-gray-50 text-gray-500 text-sm">
          <tr>
            <th class="px-6 py-4 font-medium">نام فایل</th>
            <th class="px-6 py-4 font-medium">حجم</th>
            <th class="px-6 py-4 font-medium">تاریخ آپلود</th>
            <th class="px-6 py-4 font-medium text-center">عملیات</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-gray-100">
          <tr v-for="file in filesStore.files" :key="file.id" class="hover:bg-gray-50 transition">
            <td class="px-6 py-4">
              <div class="flex items-center gap-3">
                <div class="w-10 h-10 bg-primary-50 text-primary-600 rounded-lg flex items-center justify-center shrink-0">
                  <FileIcon class="w-5 h-5" />
                </div>
                <div class="min-w-0">
                  <p class="font-medium text-gray-900 truncate max-w-[200px]" :title="file.original_name">
                    {{ file.original_name }}
                  </p>
                  <p class="text-xs text-gray-400 truncate max-w-[200px]" dir="ltr">{{ file.filename }}</p>
                </div>
              </div>
            </td>
            <td class="px-6 py-4 text-gray-600 dir-ltr text-right">
              {{ formatSize(file.size) }}
            </td>
            <td class="px-6 py-4 text-gray-600">
              <div class="flex items-center gap-2">
                <Calendar class="w-4 h-4 text-gray-400" />
                {{ formatDate(file.created_at) }}
              </div>
            </td>
            <td class="px-6 py-4">
              <div class="flex items-center justify-center gap-2">
                <button 
                  @click="copyLink(file.id)"
                  class="p-2 text-gray-500 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition"
                  title="کپی لینک دانلود"
                >
                  <Copy class="w-4 h-4" />
                </button>
                <a 
                  :href="file.download_url" 
                  target="_blank"
                  class="p-2 text-gray-500 hover:text-green-600 hover:bg-green-50 rounded-lg transition"
                  title="دانلود مستقیم"
                >
                  <Download class="w-4 h-4" />
                </a>
                <button 
                  @click="handleDelete(file.id, file.storage_path)"
                  class="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
                  title="حذف فایل"
                >
                  <Trash2 class="w-4 h-4" />
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>
