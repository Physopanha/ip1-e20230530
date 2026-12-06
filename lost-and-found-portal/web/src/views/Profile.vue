<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import ProfileMenu from '@/components/ProfileMenu.vue'

defineOptions({ name: 'UserProfile' })

const router = useRouter()
const authStore = useAuthStore()

// Profile Form State (loaded from logged-in user)
const fullName = ref(authStore.user?.fullName || '')
const userID = ref(authStore.user?.id || '')
const email = ref(authStore.user?.email || '')
const telephone = ref(authStore.user?.telephone || '')
const savedMessage = ref(false)
const errors = ref({
  fullName: '',
  email: '',
  telephone: '',
})

const handleSave = async () => {
  savedMessage.value = false
  errors.value = { fullName: '', email: '', telephone: '' }

  let hasError = false

  if (!fullName.value.trim()) {
    errors.value.fullName = 'Full Name cannot be empty.'
    hasError = true
  }
  if (!email.value.trim()) {
    errors.value.email = 'Email cannot be empty.'
    hasError = true
  }
  if (!telephone.value.trim()) {
    errors.value.telephone = 'Telephone cannot be empty.'
    hasError = true
  }

  if (hasError) return

  try {
    await authStore.updateProfile({
      fullName: fullName.value.trim(),
      email: email.value.trim(),
      telephone: telephone.value.trim(),
    })

    savedMessage.value = true
    setTimeout(() => {
      savedMessage.value = false
    }, 2000)
  } catch (err: unknown) {
    errors.value.fullName = err instanceof Error ? err.message : 'Failed to save profile changes.'
  }
}

// Change Password Modal State
const showPasswordModal = ref(false)
const currentPassword = ref('')
const newPassword = ref('')
const confirmPassword = ref('')
const passwordSuccess = ref(false)
const passwordErrors = ref({
  current: '',
  new: '',
  confirm: '',
})

const openPasswordModal = () => {
  currentPassword.value = ''
  newPassword.value = ''
  confirmPassword.value = ''
  passwordSuccess.value = false
  passwordErrors.value = { current: '', new: '', confirm: '' }
  showPasswordModal.value = true
}

const closePasswordModal = () => {
  showPasswordModal.value = false
}

const handleChangePassword = async () => {
  passwordSuccess.value = false
  passwordErrors.value = { current: '', new: '', confirm: '' }

  let hasError = false

  if (!currentPassword.value.trim()) {
    passwordErrors.value.current = 'Current password is required.'
    hasError = true
  }
  if (newPassword.value.length < 6) {
    passwordErrors.value.new = 'New password must be at least 6 characters.'
    hasError = true
  }
  if (confirmPassword.value !== newPassword.value) {
    passwordErrors.value.confirm = 'Passwords do not match.'
    hasError = true
  }

  if (hasError) return

  try {
    await authStore.changePassword(currentPassword.value, newPassword.value)

    passwordSuccess.value = true
    setTimeout(() => {
      showPasswordModal.value = false
    }, 1500)
  } catch (err: unknown) {
    passwordErrors.value.current =
      err instanceof Error ? err.message : 'Current password is incorrect.'
  }
}
</script>

<template>
  <div class="min-h-screen bg-gray-50 flex flex-col">
    <header class="bg-blue-900 text-white p-4 flex justify-between items-center shadow-md shrink-0">
      <div class="flex items-center gap-3 cursor-pointer" @click="router.back()">
        <img
          src="@/assets/Logo.png"
          alt="ITC Logo"
          class="w-11 h-11 rounded-full bg-white object-contain shadow-sm"
        />
        <h1 class="text-xl font-bold tracking-wider">ITC</h1>
      </div>
      <ProfileMenu />
    </header>

    <main class="grow flex justify-center items-start p-8">
      <div class="w-full max-w-2xl bg-white rounded-xl shadow-sm border border-gray-200 p-8">
        <button
          @click="router.back()"
          class="cursor-pointer mb-6 flex items-center text-gray-500 hover:text-blue-700 hover:bg-blue-50 px-3 py-1.5 -ml-3 rounded-md font-medium transition-all duration-200 w-fit"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            class="h-5 w-5 mr-1.5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M10 19l-7-7m0 0l7-7m-7 7h18"
            />
          </svg>
          Back
        </button>

        <h2 class="text-2xl font-bold text-gray-900 mb-6">Edit Profile</h2>

        <form @submit.prevent="handleSave" class="space-y-5">
          <div>
            <label class="block text-sm font-semibold text-gray-700 mb-1">ID</label>
            <input
              type="text"
              v-model="userID"
              disabled
              class="w-full px-4 py-2 bg-gray-100 border border-gray-300 rounded-md text-gray-500 cursor-not-allowed"
            />
          </div>

          <div>
            <label class="block text-sm font-semibold text-gray-700 mb-1">Full Name</label>
            <p v-if="errors.fullName" class="text-red-600 text-xs font-medium mb-1">
              {{ errors.fullName }}
            </p>
            <input
              type="text"
              v-model="fullName"
              @input="errors.fullName = ''"
              :class="
                errors.fullName
                  ? 'border-red-500 focus:ring-red-400'
                  : 'border-gray-300 focus:ring-blue-500'
              "
              class="w-full px-4 py-2 border rounded-md text-gray-900 focus:outline-none focus:ring-2"
            />
          </div>

          <div>
            <label class="block text-sm font-semibold text-gray-700 mb-1">Email</label>
            <p v-if="errors.email" class="text-red-600 text-xs font-medium mb-1">
              {{ errors.email }}
            </p>
            <input
              type="email"
              v-model="email"
              @input="errors.email = ''"
              :class="
                errors.email
                  ? 'border-red-500 focus:ring-red-400'
                  : 'border-gray-300 focus:ring-blue-500'
              "
              class="w-full px-4 py-2 border rounded-md text-gray-900 focus:outline-none focus:ring-2"
            />
          </div>

          <div>
            <label class="block text-sm font-semibold text-gray-700 mb-1">Telephone</label>
            <p v-if="errors.telephone" class="text-red-600 text-xs font-medium mb-1">
              {{ errors.telephone }}
            </p>
            <input
              type="tel"
              v-model="telephone"
              @input="errors.telephone = ''"
              :class="
                errors.telephone
                  ? 'border-red-500 focus:ring-red-400'
                  : 'border-gray-300 focus:ring-blue-500'
              "
              class="w-full px-4 py-2 border rounded-md text-gray-900 focus:outline-none focus:ring-2"
            />
          </div>

          <div class="flex items-center justify-between pt-4">
            <button
              type="button"
              @click="openPasswordModal"
              class="cursor-pointer px-4 py-2 border border-blue-900 text-blue-900 font-medium rounded-md hover:bg-blue-50 transition-colors"
            >
              Change Password
            </button>

            <div class="flex items-center gap-3">
              <span v-if="savedMessage" class="text-sm font-medium text-green-600">
                Profile updated!
              </span>
              <button
                type="button"
                @click="router.back()"
                class="cursor-pointer px-5 py-2 border border-gray-300 rounded-md text-gray-700 font-medium hover:bg-gray-100 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                class="cursor-pointer px-6 py-2 bg-blue-900 text-white font-semibold rounded-md hover:bg-blue-800 hover:shadow-md transition-all duration-200"
              >
                Save Changes
              </button>
            </div>
          </div>
        </form>
      </div>
    </main>

    <!-- Change Password Modal -->
    <div
      v-if="showPasswordModal"
      @click.self="closePasswordModal"
      class="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
    >
      <div class="bg-white rounded-xl shadow-lg border border-gray-200 w-full max-w-md p-6">
        <h3 class="text-xl font-bold text-gray-900 mb-5">Change Password</h3>

        <form @submit.prevent="handleChangePassword" class="space-y-4">
          <div>
            <label class="block text-sm font-semibold text-gray-700 mb-1">Current Password</label>
            <p v-if="passwordErrors.current" class="text-red-600 text-xs font-medium mb-1">
              {{ passwordErrors.current }}
            </p>
            <input
              type="password"
              v-model="currentPassword"
              @input="passwordErrors.current = ''"
              :class="
                passwordErrors.current
                  ? 'border-red-500 focus:ring-red-400'
                  : 'border-gray-300 focus:ring-blue-500'
              "
              class="w-full px-4 py-2 border rounded-md text-gray-900 focus:outline-none focus:ring-2"
            />
          </div>

          <div>
            <label class="block text-sm font-semibold text-gray-700 mb-1">New Password</label>
            <p v-if="passwordErrors.new" class="text-red-600 text-xs font-medium mb-1">
              {{ passwordErrors.new }}
            </p>
            <input
              type="password"
              v-model="newPassword"
              @input="passwordErrors.new = ''"
              :class="
                passwordErrors.new
                  ? 'border-red-500 focus:ring-red-400'
                  : 'border-gray-300 focus:ring-blue-500'
              "
              class="w-full px-4 py-2 border rounded-md text-gray-900 focus:outline-none focus:ring-2"
            />
          </div>

          <div>
            <label class="block text-sm font-semibold text-gray-700 mb-1"
              >Confirm New Password</label
            >
            <p v-if="passwordErrors.confirm" class="text-red-600 text-xs font-medium mb-1">
              {{ passwordErrors.confirm }}
            </p>
            <input
              type="password"
              v-model="confirmPassword"
              @input="passwordErrors.confirm = ''"
              :class="
                passwordErrors.confirm
                  ? 'border-red-500 focus:ring-red-400'
                  : 'border-gray-300 focus:ring-blue-500'
              "
              class="w-full px-4 py-2 border rounded-md text-gray-900 focus:outline-none focus:ring-2"
            />
          </div>

          <div class="flex items-center justify-end gap-3 pt-3">
            <span v-if="passwordSuccess" class="text-sm font-medium text-green-600 mr-auto">
              Password updated!
            </span>
            <button
              type="button"
              @click="closePasswordModal"
              class="cursor-pointer px-4 py-2 border border-gray-300 rounded-md text-gray-700 font-medium hover:bg-gray-100 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              class="cursor-pointer px-5 py-2 bg-blue-900 text-white font-semibold rounded-md hover:bg-blue-800 hover:shadow-md transition-all duration-200"
            >
              Update Password
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>
