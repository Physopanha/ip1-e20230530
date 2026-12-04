<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useClaimStore } from '@/stores/claims'
import ProfileMenu from '@/components/ProfileMenu.vue'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const claimStore = useClaimStore()
const authStore = useAuthStore()

const itemTitle = ref('')
const category = ref('')
const lastSeen = ref('')
const description = ref('')
const reportType = ref('') // 'lost' or 'found'
const errorMessage = ref('')
const isSubmitting = ref(false)
const imageUrl = ref('')
const imageError = ref('')

const handleImageUpload = (event: Event) => {
  imageError.value = ''
  const target = event.target as HTMLInputElement
  const file = target.files?.[0]

  if (!file) return

  if (!file.type.startsWith('image/')) {
    imageError.value = 'Please upload a valid image file (PNG, JPG, WEBP).'
    target.value = ''
    return
  }

  // Validate 2 MB limit (FR-04)
  if (file.size > 2 * 1024 * 1024) {
    imageError.value = 'Image must be smaller than 2 MB.'
    target.value = ''
    return
  }

  const reader = new FileReader()
  reader.onload = () => {
    imageUrl.value = reader.result as string
  }
  reader.readAsDataURL(file)
}

const removeImage = () => {
  imageUrl.value = ''
  imageError.value = ''
}

const handleSubmit = async () => {
  errorMessage.value = ''

  if (!itemTitle.value.trim()) {
    errorMessage.value = 'Item Title is required.'
    return
  }
  if (!category.value) {
    errorMessage.value = 'Please select a Category.'
    return
  }
  if (!description.value.trim()) {
    errorMessage.value = 'Description & Details are required.'
    return
  }
  if (!reportType.value) {
    errorMessage.value = 'Please select if this is a lost or found item.'
    return
  }

  isSubmitting.value = true

  try {
    await claimStore.createClaim({
      title: itemTitle.value.trim(),
      description: description.value.trim(),
      category: category.value,
      lastSeen: lastSeen.value || 'Campus',
      status: reportType.value === 'found' ? 'FOUND' : 'LOST',
      requesterId: authStore.user?.id || 'unknown',
      requesterName: authStore.user?.fullName || 'Unknown',
      imageUrl: imageUrl.value,
    })

    // Goes back to /claims for students, or /admin/inbox for staff
    router.back()
  } catch (err) {
    errorMessage.value = 'Failed to submit report. Make sure json-server is running.'
  } finally {
    isSubmitting.value = false
  }
}
</script>

<template>
  <div class="min-h-screen bg-white flex flex-col">
    <!-- Top Navigation Bar -->
    <header class="sticky top-0 z-40 bg-blue-900 text-white p-4 flex justify-between items-center shadow-md shrink-0">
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

    <main class="grow flex justify-center p-8 w-full">
      <div class="w-full max-w-4xl">
        <!-- Main Title -->
        <h2 class="text-3xl font-normal text-gray-900 text-center mb-10">
          Report Lost / Claim Found Item
        </h2>

        <!-- Error Message Banner -->
        <div
          v-if="errorMessage"
          class="mb-6 p-3 bg-red-50 text-red-700 text-sm rounded-md border border-red-200"
        >
          {{ errorMessage }}
        </div>

        <form @submit.prevent="handleSubmit" class="flex flex-col gap-6 w-full">
          <!-- Item Title -->
          <div class="flex flex-col gap-1">
            <label for="itemTitle" class="text-gray-800 text-lg">Item Title</label>
            <input
              id="itemTitle"
              v-model="itemTitle"
              type="text"
              class="w-full px-4 py-2 border-2 border-gray-400 rounded-md focus:outline-none focus:border-blue-900 transition-colors text-gray-900"
            />
          </div>

          <!-- Category -->
          <div class="flex flex-col gap-1">
            <label for="category" class="text-gray-800 text-lg">Category</label>
            <select
              id="category"
              v-model="category"
              class="w-full px-4 py-2 border-2 border-gray-400 rounded-md focus:outline-none focus:border-blue-900 transition-colors text-gray-900 cursor-pointer bg-white"
            >
              <option value="" disabled>---</option>
              <option value="Electronic">Electronic</option>
              <option value="Personal Items">Personal Items</option>
              <option value="School property">School property</option>
            </select>
          </div>

          <!-- Last Seen Location -->
          <div class="flex flex-col gap-1">
            <label for="lastSeen" class="text-gray-800 text-lg">Last Seen Location</label>
            <select
              id="lastSeen"
              v-model="lastSeen"
              class="w-full px-4 py-2 border-2 border-gray-400 rounded-md focus:outline-none focus:border-blue-900 transition-colors text-gray-900 cursor-pointer bg-white"
            >
              <option value="" disabled>---</option>
              <option value="Library">Library</option>
              <option value="Canteen">Canteen</option>
              <option value="Building A">Building A</option>
              <option value="Building B">Building B</option>
              <option value="Building F">Building F</option>
              <option value="Parking Lot">Parking Lot</option>
            </select>
          </div>

          <!-- Description & Details -->
          <div class="flex flex-col gap-1">
            <label for="description" class="text-gray-800 text-lg">Description & Details</label>
            <textarea
              id="description"
              v-model="description"
              rows="6"
              class="w-full px-4 py-2 border-2 border-gray-400 rounded-md focus:outline-none focus:border-blue-900 transition-colors text-gray-900 resize-y"
            ></textarea>
          </div>

          <!-- Report Type (Lost / Found) -->
          <div class="flex flex-col gap-3">
            <span class="text-gray-800 text-lg">Report:</span>
            <div class="flex gap-8">
              <label class="flex items-center gap-3 cursor-pointer group">
                <input
                  type="radio"
                  value="lost"
                  v-model="reportType"
                  name="reportType"
                  class="w-5 h-5 text-blue-900 focus:ring-blue-900 border-gray-400 cursor-pointer"
                />
                <span class="text-gray-800 group-hover:text-blue-800 transition-colors">
                  A lost Item
                </span>
              </label>
              <label class="flex items-center gap-3 cursor-pointer group">
                <input
                  type="radio"
                  value="found"
                  v-model="reportType"
                  name="reportType"
                  class="w-5 h-5 text-blue-900 focus:ring-blue-900 border-gray-400 cursor-pointer"
                />
                <span class="text-gray-800 group-hover:text-blue-800 transition-colors">
                  A found Item
                </span>
              </label>
            </div>
          </div>

          <!-- Image Upload Box -->
          <div class="flex flex-col gap-2 mt-2">
            <span class="text-gray-800 text-lg">
              Attach image for proof of ownership (optional, max 2 MB)
            </span>

            <p v-if="imageError" class="text-red-600 text-sm font-medium">
              {{ imageError }}
            </p>

            <div class="flex items-center gap-4">
              <label
                class="w-full border-2 border-gray-400 rounded-md p-4 flex items-center gap-6 cursor-pointer hover:bg-gray-50 transition-colors group"
              >
                <!-- Uploaded Image -->
                <img
                  v-if="imageUrl"
                  :src="imageUrl"
                  alt="Uploaded preview"
                  class="w-24 h-24 object-cover rounded-md border border-gray-200 shrink-0"
                />
                <div
                  v-else
                  class="w-24 h-24 bg-gray-100 rounded-md border border-gray-300 flex items-center justify-center relative overflow-hidden shrink-0"
                >
                  <svg
                    class="absolute inset-0 w-full h-full text-gray-300"
                    preserveAspectRatio="none"
                    viewBox="0 0 100 100"
                  >
                    <line
                      x1="0"
                      y1="0"
                      x2="100"
                      y2="100"
                      stroke="currentColor"
                      stroke-width="1.5"
                    />
                    <line
                      x1="100"
                      y1="0"
                      x2="0"
                      y2="100"
                      stroke="currentColor"
                      stroke-width="1.5"
                    />
                  </svg>
                </div>

                <span class="text-gray-600 group-hover:text-blue-700 transition-colors text-lg">
                  {{ imageUrl ? 'Click to change image' : 'Click to upload image (optional)' }}
                </span>

                <input type="file" accept="image/*" @change="handleImageUpload" class="hidden" />
              </label>

              <button
                v-if="imageUrl"
                type="button"
                @click="removeImage"
                class="cursor-pointer px-4 py-2 bg-red-50 text-red-600 border border-red-300 rounded-md text-sm font-medium hover:bg-red-100 shrink-0"
              >
                Remove
              </button>
            </div>
          </div>

          <!-- Footer Buttons -->
          <div class="flex justify-end gap-4 mt-8">
            <button
              type="button"
              @click="router.back()"
              class="cursor-pointer px-6 py-2 border-2 border-gray-400 rounded-md text-gray-800 font-medium hover:bg-gray-100 hover:border-gray-500 transition-all duration-200 shadow-sm"
            >
              Cancel
            </button>
            <button
              type="submit"
              :disabled="isSubmitting"
              class="cursor-pointer px-6 py-2 border-2 border-gray-400 rounded-md text-gray-800 font-medium hover:bg-blue-50 hover:text-blue-700 hover:border-blue-400 hover:shadow-md transition-all duration-200 disabled:opacity-50 shadow-sm"
            >
              <span v-if="isSubmitting">Submitting...</span>
              <span v-else>Submit Report</span>
            </button>
          </div>
        </form>
      </div>
    </main>
  </div>
</template>
