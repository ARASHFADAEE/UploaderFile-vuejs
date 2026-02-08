<script setup lang="ts">
import LoginForm from '../components/auth/LoginForm.vue'
</script>

<template>
  <div class="max-w-md mx-auto mt-10">
    <div class="bg-white p-8 rounded-xl shadow-sm border border-gray-100">
      <div class="text-center mb-8">
        <h1 class="text-2xl font-bold text-gray-900 mb-2">خوش آمدید</h1>
        <p class="text-gray-500">برای مدیریت فایل‌های خود وارد شوید</p>
      </div>
      
      <LoginForm />
      
      <div class="mt-6 text-center text-sm text-gray-500">
        حساب کاربری ندارید؟
        <router-link to="/register" class="text-primary-600 hover:text-primary-700 font-medium">
          ثبت‌نام کنید
        </router-link>
      </div>
    </div>
  </div>
</template>
