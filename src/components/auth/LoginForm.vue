<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../../stores/auth'
import { Loader2 } from 'lucide-vue-next'

const email = ref('')
const password = ref('')
const error = ref('')
const authStore = useAuthStore()
const router = useRouter()

const handleSubmit = async () => {
  error.value = ''
  if (!email.value || !password.value) {
    error.value = 'لطفاً ایمیل و رمز عبور را وارد کنید'
    return
  }

  try {
    await authStore.signIn(email.value, password.value)
    router.push('/dashboard')
  } catch (err: any) {
    console.error('Login error:', err)
    if (err.message && err.message.includes('Email not confirmed')) {
      error.value = 'ایمیل شما هنوز تایید نشده است. لطفاً ایمیل خود را چک کنید. (اگر سرویس ایمیل ندارید، لطفاً در تنظیمات Supabase تایید ایمیل را غیرفعال کنید)'
    } else if (err.message && err.message.includes('Invalid login credentials')) {
      error.value = 'ایمیل یا رمز عبور اشتباه است'
    } else {
      error.value = err.message || 'خطا در ورود به سیستم'
    }
  }
}
</script>

<template>
  <form @submit.prevent="handleSubmit" class="space-y-4">
    <div v-if="error" class="bg-red-50 text-red-600 p-3 rounded-lg text-sm text-right dir-rtl">
      {{ error }}
    </div>

    <div>
      <label for="email" class="block text-sm font-medium text-gray-700 mb-1">ایمیل</label>
      <input
        id="email"
        v-model="email"
        type="email"
        class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition"
        placeholder="example@mail.com"
        dir="ltr"
        required
      />
    </div>

    <div>
      <label for="password" class="block text-sm font-medium text-gray-700 mb-1">رمز عبور</label>
      <input
        id="password"
        v-model="password"
        type="password"
        class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition"
        dir="ltr"
        required
      />
    </div>

    <button
      type="submit"
      :disabled="authStore.loading"
      class="w-full bg-primary-600 text-white py-2 px-4 rounded-lg hover:bg-primary-700 transition focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
    >
      <Loader2 v-if="authStore.loading" class="w-5 h-5 animate-spin" />
      <span>{{ authStore.loading ? 'در حال ورود...' : 'ورود' }}</span>
    </button>
  </form>
</template>
