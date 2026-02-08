import { defineStore } from 'pinia'
import { ref } from 'vue'
import api from '../services/api'

interface User {
  id: string
  email: string
}

export const useAuthStore = defineStore('auth', () => {
  const user = ref<User | null>(null)
  const session = ref<any | null>(null)
  const loading = ref(false)

  const initializeAuth = () => {
    const storedUser = localStorage.getItem('user')
    if (storedUser) {
      user.value = JSON.parse(storedUser)
      session.value = { access_token: 'dummy' } // Mock session
    }
  }

  const signIn = async (email: string, password: string) => {
    loading.value = true
    try {
      const { data } = await api.post('/auth/login', { email, password })
      user.value = data.user
      session.value = data.session
      localStorage.setItem('user', JSON.stringify(data.user))
      return data
    } catch (err: any) {
      throw new Error(err.response?.data?.message || 'خطا در ورود')
    } finally {
      loading.value = false
    }
  }

  const signUp = async (email: string, password: string) => {
    loading.value = true
    try {
      const { data } = await api.post('/auth/register', { email, password })
      user.value = data.user
      session.value = data.session
      localStorage.setItem('user', JSON.stringify(data.user))
      return data
    } catch (err: any) {
      throw new Error(err.response?.data?.message || 'خطا در ثبت‌نام')
    } finally {
      loading.value = false
    }
  }

  const signOut = async () => {
    user.value = null
    session.value = null
    localStorage.removeItem('user')
  }

  return {
    user,
    session,
    loading,
    initializeAuth,
    signIn,
    signUp,
    signOut,
  }
})
