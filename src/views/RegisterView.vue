<script setup lang="ts">
import RegisterForm from '../components/auth/RegisterForm.vue'
</script>

<template>
  <div class="max-w-md mx-auto mt-10">
    <div class="bg-white p-8 rounded-xl shadow-sm border border-gray-100">
      <div class="text-center mb-8">
        <h1 class="text-2xl font-bold text-gray-900 mb-2">ایجاد حساب کاربری</h1>
        <p class="text-gray-500">برای استفاده از تمام امکانات ثبت‌نام کنید</p>
      </div>
      
      <RegisterForm />
      
      <div class="mt-6 text-center text-sm text-gray-500">
        قبلاً ثبت‌نام کرده‌اید؟
        <router-link to="/login" class="text-primary-600 hover:text-primary-700 font-medium">
          وارد شوید
        </router-link>
      </div>
    </div>
  </div>
</template>
