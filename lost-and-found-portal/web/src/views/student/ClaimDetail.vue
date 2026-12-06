<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useClaimStore, type ClaimStatus } from '@/stores/claims'
import { useAuthStore, type User } from '@/stores/auth'
import ProfileMenu from '@/components/ProfileMenu.vue'

const route = useRoute()
const router = useRouter()
const claimStore = useClaimStore()
const authStore = useAuthStore()
const poster = ref<User | null>(null)

const claimId = route.params.id as string

onMounted(() => {
  if (claimStore.claims.length === 0) {
    claimStore.fetchClaims()
  }
})

const claim = computed(() => {
  return claimStore.claims.find((c) => c.id === claimId)
})
watch(
  () => claim.value?.requesterId,
  async (requesterId) => {
    if (requesterId) {
      poster.value = await authStore.getUserById(requesterId)
    } else {
      poster.value = null
    }
  },
  { immediate: true },
)
// Only true if the logged-in user created this post
const isOwner = computed(() => {
  return !!claim.value && claim.value.requesterId === authStore.user?.id
})

// Edit mode state
const isEditing = ref(false)
const isSaving = ref(false)
const editTitle = ref('')
const editDescription = ref('')
const editCategory = ref('')
const editLastSeen = ref('')
const editStatus = ref<ClaimStatus>('LOST')

const startEdit = () => {
  if (!claim.value) return
  editTitle.value = claim.value.title
  editDescription.value = claim.value.description
  editCategory.value = claim.value.category || 'Personal Items'
  editLastSeen.value = claim.value.lastSeen || 'Campus'
  editStatus.value = claim.value.status
  isEditing.value = true
}

const cancelEdit = () => {
  isEditing.value = false
}

const saveEdit = async () => {
  if (!claim.value || !editTitle.value.trim() || !editDescription.value.trim()) return
  isSaving.value = true
  try {
    await claimStore.updateClaim(claim.value.id, {
      title: editTitle.value.trim(),
      description: editDescription.value.trim(),
      category: editCategory.value,
      lastSeen: editLastSeen.value,
      status: editStatus.value,
    })
    isEditing.value = false
  } catch {
    alert('Failed to save changes.')
  } finally {
    isSaving.value = false
  }
}

const handleDelete = async () => {
  if (!claim.value) return
  if (!confirm('Are you sure you want to delete this item?')) return
  try {
    await claimStore.deleteClaim(claim.value.id)
    router.push('/claims')
  } catch {
    alert('Failed to delete claim.')
  }
}
</script>

<template>
  <div class="min-h-screen bg-white flex flex-col">
    <!-- Top Navigation Bar -->
    <header
      class="sticky top-0 z-40 bg-blue-900 text-white p-4 flex justify-between items-center shadow-md shrink-0"
    >
      <div class="flex items-center gap-3 cursor-pointer" @click="router.push('/claims')">
        <img
          src="@/assets/Logo.png"
          alt="ITC Logo"
          class="w-11 h-11 rounded-full bg-white object-contain shadow-sm"
        />
        <h1 class="text-xl font-bold tracking-wider">ITC</h1>
      </div>
      <ProfileMenu />
    </header>

    <!-- Full Screen Main Content -->
    <main class="grow p-8 w-full flex flex-col relative">
      <!-- Back Navigation -->
      <button
        @click="router.push('/claims')"
        class="cursor-pointer mb-8 flex items-center text-gray-500 hover:text-blue-700 hover:bg-blue-50 px-3 py-2 -ml-3 rounded-md font-medium transition-all duration-200 w-fit"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          class="h-6 w-6 mr-2"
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
        Back to Claims
      </button>

      <!-- Loading / Error States -->
      <div v-if="claimStore.isLoading" class="flex justify-center p-12">
        <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-900"></div>
      </div>

      <div
        v-else-if="!claim"
        class="bg-red-50 text-red-600 p-8 rounded-lg text-center shadow-sm border border-red-100"
      >
        <h2 class="text-2xl font-bold mb-2">Claim Not Found</h2>
        <p>The requested item could not be found or has been removed.</p>
      </div>

      <!-- Detail Content -->
      <div v-else class="w-full flex flex-col">
        <!-- Top Section: Image & Details -->
        <div class="flex flex-col md:flex-row gap-8 relative">
          <!-- Edit Button -->
          <button
            v-if="isOwner && !isEditing"
            @click="startEdit"
            class="absolute top-0 right-0 cursor-pointer px-4 py-1.5 border border-blue-300 bg-blue-50 text-blue-700 rounded-md text-sm font-medium hover:bg-blue-100 transition-colors"
          >
            Edit
          </button>

          <!-- Image or Placeholder -->
          <img
            v-if="claim.imageUrl"
            :src="claim.imageUrl"
            :alt="claim.title"
            class="w-full md:w-100 aspect-square object-cover bg-gray-50 border-2 border-gray-400 shrink-0"
          />
          <div
            v-else
            class="w-full md:w-100 aspect-square bg-gray-50 border-2 border-gray-400 border-solid flex items-center justify-center relative overflow-hidden shrink-0"
          >
            <svg
              class="absolute inset-0 w-full h-full text-gray-400"
              preserveAspectRatio="none"
              viewBox="0 0 100 100"
            >
              <line x1="0" y1="0" x2="100" y2="100" stroke="currentColor" stroke-width="1.5" />
              <line x1="100" y1="0" x2="0" y2="100" stroke="currentColor" stroke-width="1.5" />
            </svg>
          </div>

          <!-- Right Side Details: View Mode -->
          <div v-if="!isEditing" class="flex flex-col pt-2 pr-24">
            <h2 class="text-4xl font-normal text-gray-900 mb-2">{{ claim.title }}</h2>
            <p class="text-sm text-gray-500 mb-4">
              Posted by:
              <span class="font-medium text-gray-700">
                {{ poster?.fullName || claim.requesterName || claim.requesterId || 'Unknown' }}
              </span>
            </p>
            <p class="text-gray-700 text-lg leading-relaxed mb-6 max-w-2xl font-serif italic">
              {{ claim.description }}
            </p>
            <div class="mb-8">
              <span class="text-lg text-gray-800">Status: </span>
              <span class="text-lg font-serif italic text-gray-700">{{ claim.status }}</span>
            </div>

            <div>
              <button
                class="cursor-pointer px-6 py-2 border-2 border-gray-300 rounded-lg text-gray-800 font-medium hover:bg-blue-50 hover:text-blue-700 hover:border-blue-300 hover:shadow-md transition-all duration-200"
              >
                Contact Poster
              </button>
            </div>
          </div>

          <!-- Right Side Details: Edit Mode (Owner Only) -->
          <form v-else @submit.prevent="saveEdit" class="flex flex-col gap-4 w-full max-w-md pt-2">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Title</label>
              <input
                v-model="editTitle"
                type="text"
                required
                class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:border-blue-900"
              />
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Description</label>
              <textarea
                v-model="editDescription"
                rows="3"
                required
                class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:border-blue-900"
              ></textarea>
            </div>

            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">Category</label>
                <select
                  v-model="editCategory"
                  class="w-full px-3 py-2 border border-gray-300 rounded-md bg-white"
                >
                  <option value="Electronic">Electronic</option>
                  <option value="Personal Items">Personal Items</option>
                  <option value="School property">School property</option>
                </select>
              </div>

              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">Last Seen</label>
                <select
                  v-model="editLastSeen"
                  class="w-full px-3 py-2 border border-gray-300 rounded-md bg-white"
                >
                  <option value="Library">Library</option>
                  <option value="Canteen">Canteen</option>
                  <option value="Building A">Building A</option>
                  <option value="Building B">Building B</option>
                  <option value="Building F">Building F</option>
                  <option value="Parking Lot">Parking Lot</option>
                </select>
              </div>
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Status</label>
              <select
                v-model="editStatus"
                class="w-full px-3 py-2 border border-gray-300 rounded-md bg-white"
              >
                <option value="LOST">Lost</option>
                <option value="FOUND">Found</option>
                <option value="CLAIMED">Claimed</option>
              </select>
            </div>

            <div class="flex gap-3 mt-2">
              <button
                type="submit"
                :disabled="isSaving"
                class="cursor-pointer px-4 py-2 bg-blue-900 text-white rounded-md text-sm font-medium hover:bg-blue-800 disabled:opacity-50"
              >
                {{ isSaving ? 'Saving...' : 'Save Changes' }}
              </button>
              <button
                type="button"
                @click="cancelEdit"
                class="cursor-pointer px-4 py-2 border border-gray-300 text-gray-700 rounded-md text-sm font-medium hover:bg-gray-100"
              >
                Cancel
              </button>
              <!-- Delete Button -->
              <button
                v-if="isOwner"
                type="button"
                @click="handleDelete"
                class="cursor-pointer px-6 py-2 border-2 border-gray-300 rounded-md text-sm font-bold text-gray-700 hover:bg-red-50 hover:text-red-700 hover:border-red-300 hover:shadow-md transition-all duration-200 mb-1"
              >
                Delete
              </button>
            </div>
          </form>
        </div>
        <!-- Full Width Divider -->
        <hr class="border-t-2 border-gray-400 my-10 w-full" />

        <!-- Bottom Section: Contact Info -->
        <div class="flex justify-between items-end w-full pb-8">
          <div class="flex flex-col gap-2">
            <div class="text-2xl text-gray-900 mb-1">
              <span class="font-normal">Telephone:</span><br />
              <span class="text-xl">{{ poster?.telephone || 'Not provided' }}</span>
            </div>
            <div class="text-2xl text-gray-900 mb-6">
              <span class="font-normal">Email:</span><br />
              <span class="text-xl">{{ poster?.email || 'Not provided' }}</span>
            </div>

            <div>
              <button
                class="cursor-pointer px-6 py-2 border-2 border-gray-300 rounded-lg text-gray-800 font-medium hover:bg-blue-50 hover:text-blue-700 hover:border-blue-300 hover:shadow-md transition-all duration-200"
              >
                Contact SA Staff
              </button>
            </div>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>
