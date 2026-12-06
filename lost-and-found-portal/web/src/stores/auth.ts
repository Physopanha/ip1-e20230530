import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import axios from 'axios'

export type UserRole = 'REQUESTER' | 'AGENT' | 'ADMIN'

export interface User {
  id: string
  fullName: string
  email: string
  telephone: string
  role: UserRole
}

const API_URL = 'http://localhost:3000'
const STORAGE_KEY = 'itc_portal_user'

export const useAuthStore = defineStore('auth', () => {
  const savedUser = localStorage.getItem(STORAGE_KEY)
  const user = ref<User | null>(savedUser ? JSON.parse(savedUser) : null)

  const isAuthenticated = computed(() => !!user.value)
  const isStaffOrAdmin = computed(
    () => user.value?.role === 'AGENT' || user.value?.role === 'ADMIN'
  )

  const login = async (userId: string, password: string) => {
    const cleanId = userId.trim().toLowerCase()
    const res = await axios.get(`${API_URL}/users`)
    const found = res.data.find(
      (u: User & { password: string }) =>
        (u.id.toLowerCase() === cleanId || u.email.toLowerCase() === cleanId) &&
        u.password === password
    )

    if (!found) {
      throw new Error('Invalid Student/Staff ID or password.')
    }

    // Never store the password in state or localStorage
    const { password: _, ...safeUser } = found
    user.value = safeUser
    localStorage.setItem(STORAGE_KEY, JSON.stringify(safeUser))
    return safeUser
  }

  const logout = () => {
    user.value = null
    localStorage.removeItem(STORAGE_KEY)
  }

  const updateProfile = async (updates: { fullName: string; email: string; telephone: string }) => {
    if (!user.value) throw new Error('Not logged in.')

    const res = await axios.patch(`${API_URL}/users/${user.value.id}`, updates)
    const { password: _, ...safeUser } = res.data
    user.value = safeUser
    localStorage.setItem(STORAGE_KEY, JSON.stringify(safeUser))
    return safeUser
  }

  const changePassword = async (currentPassword: string, newPassword: string) => {
    if (!user.value) throw new Error('Not logged in.')

    // Verify current password against db.json
    const res = await axios.get(`${API_URL}/users/${user.value.id}`)
    if (res.data.password !== currentPassword) {
      throw new Error('Current password is incorrect.')
    }

    // Save new password to db.json
    await axios.patch(`${API_URL}/users/${user.value.id}`, {
      password: newPassword,
    })
  }

  const getUserById = async (id: string): Promise<User | null> => {
    try {
      const res = await axios.get(`${API_URL}/users/${id}`)
      const { password: _, ...safeUser } = res.data
      return safeUser
    } catch {
      return null
    }
  }

  return {
    user,
    isAuthenticated,
    isStaffOrAdmin,
    login,
    logout,
    updateProfile,
    changePassword,
    getUserById,
  }
})