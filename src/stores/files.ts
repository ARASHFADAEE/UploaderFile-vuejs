import { defineStore } from 'pinia'
import { ref } from 'vue'
import api from '../services/api'
import { useAuthStore } from './auth'

export interface FileRecord {
  id: string
  user_id: string
  filename: string
  original_name: string
  size: number
  mime_type: string
  storage_path: string
  download_url: string
  created_at: string
}

export const useFilesStore = defineStore('files', () => {
  const files = ref<FileRecord[]>([])
  const loading = ref(false)
  const uploading = ref(false)
  const uploadProgress = ref(0)

  const fetchUserFiles = async () => {
    const authStore = useAuthStore()
    if (!authStore.user) return

    loading.value = true
    try {
      const { data } = await api.get('/files')
      files.value = data
    } catch (err) {
      console.error('Error fetching files:', err)
    } finally {
      loading.value = false
    }
  }

  const uploadFile = async (file: File) => {
    const authStore = useAuthStore()
    if (!authStore.user) throw new Error('User must be logged in to upload')

    uploading.value = true
    uploadProgress.value = 0
    
    try {
      const formData = new FormData()
      formData.append('file', file)

      const { data } = await api.post('/files/upload', formData, {
        onUploadProgress: (progressEvent) => {
          if (progressEvent.total) {
            uploadProgress.value = Math.round((progressEvent.loaded * 100) / progressEvent.total)
          }
        }
      })

      files.value.unshift(data)
      return data
    } catch (err: any) {
      console.error('Upload failed:', err)
      throw new Error(err.response?.data?.message || 'آپلود ناموفق بود')
    } finally {
      uploading.value = false
      uploadProgress.value = 0
    }
  }

  const uploadFromUrl = async (url: string, customFilename?: string) => {
    const authStore = useAuthStore()
    if (!authStore.user) throw new Error('User must be logged in to upload')

    uploading.value = true
    uploadProgress.value = 20
    
    try {
      const { data } = await api.post('/files/upload-url', { url, filename: customFilename })
      uploadProgress.value = 100
      files.value.unshift(data)
      return data
    } catch (err: any) {
      console.error('Upload from URL failed:', err)
      throw new Error(err.response?.data?.message || 'آپلود از لینک ناموفق بود')
    } finally {
      uploading.value = false
      uploadProgress.value = 0
    }
  }

  const deleteFile = async (id: string, path: string) => {
    try {
      await api.delete(`/files/${id}`)
      files.value = files.value.filter(f => f.id !== id)
    } catch (err) {
      console.error('Delete failed:', err)
      throw err
    }
  }

  return {
    files,
    loading,
    uploading,
    uploadProgress,
    fetchUserFiles,
    uploadFile,
    uploadFromUrl,
    deleteFile
  }
})
