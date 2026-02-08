<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../../stores/auth'
import { Loader2 } from 'lucide-vue-next'

const email = ref('')
const password = ref('')
const confirmPassword = ref('')
const error = ref('')
const authStore = useAuthStore()
const router = useRouter()

const handleSubmit = async () => {
  error.value = ''
  if (!email.value || !password.value) {
    error.value = 'لطفاً تمام فیلدها را پر کنید'
    return
  }
  
  if (password.value !== confirmPassword.value) {
    error.value = 'رمز عبور و تکرار آن مطابقت ندارند'
    return
  }

  if (password.value.length < 6) {
    error.value = 'رمز عبور باید حداقل ۶ کاراکتر باشد'
    return
  }

  try {
    const data = await authStore.signUp(email.value, password.value)
    
    // Check if session is null, which usually means email confirmation is required
    if (data && !data.session && data.user) {
      alert('ثبت‌نام با موفقیت انجام شد! لطفاً برای تکمیل ثبت‌نام، ایمیل خود را تایید کنید.\n\nنکته برای مدیر سایت: اگر سرویس ایمیل فعال نیست، لطفاً گزینه "Confirm email" را در داشبورد Supabase غیرفعال کنید.')
      router.push('/login')
    } else {
      router.push('/dashboard')
    }
  } catch (err: any) {
    error.value = err.message || 'خطا در ثبت‌نام'
  }
}
</script>

<template>
  <form @submit.prevent="handleSubmit" class="space-y-4">
    <div v-if="error" class="bg-red-50 text-red-600 p-3 rounded-lg text-sm">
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

    <div>
      <label for="confirm-password" class="block text-sm font-medium text-gray-700 mb-1">تکرار رمز عبور</label>
      <input
        id="confirm-password"
        v-model="confirmPassword"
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
      <span>{{ authStore.loading ? 'در حال ثبت‌نام...' : 'ثبت‌نام' }}</span>
    </button>
  </form>
</template>
