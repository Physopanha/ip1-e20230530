<script setup lang="ts">
import { ref, onMounted, computed, watch } from 'vue'
import { useClaimStore, type ClaimStatus } from '@/stores/claims'
import ProfileMenu from '@/components/ProfileMenu.vue'
import router from '@/router'

defineOptions({ name: 'StaffInbox' })

const claimStore = useClaimStore()

// Sidebar Filter State
const searchQuery = ref('')
const selectedCategories = ref<string[]>([])
const selectedLocation = ref('All Locations')

const locations = [
  'All Locations',
  'Library',
  'Canteen',
  'Building A',
  'Building B',
  'Building C',
  'Building D',
  'Building E',
  'Building F',
  'Building G',
  'Building H',
  'Building I',
  'Building J',
  'Parking Lot',
]

// Pagination State
const currentPage = ref(1)
const itemsPerPage = 5

onMounted(() => {
  claimStore.fetchClaims()
})

const filteredClaims = computed(() => {
  return claimStore.claims.filter((c) => {
    const query = searchQuery.value.trim().toLowerCase()
    const matchesSearch =
      !query || c.title.toLowerCase().includes(query) || c.description.toLowerCase().includes(query)

    const matchesCategory =
      selectedCategories.value.length === 0 ||
      selectedCategories.value.some((cat) => cat.toLowerCase() === (c.category || '').toLowerCase())

    const matchesLocation =
      selectedLocation.value === 'All Locations' ||
      (c.lastSeen || '').toLowerCase() === selectedLocation.value.toLowerCase()

    return matchesSearch && matchesCategory && matchesLocation
  })
})

watch([searchQuery, selectedCategories, selectedLocation], () => {
  currentPage.value = 1
})

const totalPages = computed(() => {
  return Math.max(1, Math.ceil(filteredClaims.value.length / itemsPerPage))
})

const paginatedClaims = computed(() => {
  const start = (currentPage.value - 1) * itemsPerPage
  return filteredClaims.value.slice(start, start + itemsPerPage)
})

const prevPage = () => {
  if (currentPage.value > 1) currentPage.value--
}

const nextPage = () => {
  if (currentPage.value < totalPages.value) currentPage.value++
}

const updateStatus = async (claim: { id: string }, newStatus: string) => {
  try {
    await claimStore.updateClaimStatus(claim.id, newStatus as ClaimStatus)
  } catch {
    alert('Failed to update status.')
  }
}
</script>

<template>
  <div class="min-h-screen bg-gray-50 flex flex-col">
    <!-- Top Navigation Bar -->
    <header
      class="sticky top-0 z-40 bg-blue-900 text-white p-4 flex justify-between items-center shadow-md shrink-0"
    >
      <div
        class="flex items-center gap-3 w-1/4 cursor-pointer"
        @click="router.push('/admin/inbox')"
      >
        <img
          src="@/assets/Logo.png"
          alt="ITC Logo"
          class="w-11 h-11 rounded-full bg-white object-contain shadow-sm"
        />
        <h1 class="text-xl font-bold tracking-wider">ITC</h1>
      </div>

      <!-- Center Search Bar -->
      <div class="w-1/2 flex justify-center">
        <div class="relative w-full max-w-lg text-gray-900">
          <span class="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-500">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              class="h-5 w-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
          </span>
          <input
            v-model="searchQuery"
            type="text"
            placeholder="search"
            class="w-full pl-10 pr-4 py-2 rounded-full bg-white border border-gray-300 text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-400"
          />
        </div>
      </div>

      <!-- Staff Profile Dropdown -->
      <div class="w-1/4 flex justify-end">
        <ProfileMenu />
      </div>
    </header>

    <!-- Main Layout -->
    <div class="flex grow">
      <!-- Left Sidebar -->
      <aside
        class="sticky top-19 h-[calc(100vh-76px)] w-64 bg-white border-r border-gray-200 flex flex-col overflow-y-auto shrink-0 p-6"
      >
        <div class="mb-8">
          <h3 class="text-lg font-bold text-gray-800 mb-4">Category</h3>
          <div class="space-y-3">
            <label class="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                value="Electronic"
                v-model="selectedCategories"
                class="w-5 h-5 rounded border-gray-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
              />
              <span class="text-gray-700">Electronic</span>
            </label>
            <label class="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                value="Personal items"
                v-model="selectedCategories"
                class="w-5 h-5 rounded border-gray-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
              />
              <span class="text-gray-700">Personal items</span>
            </label>
            <label class="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                value="School property"
                v-model="selectedCategories"
                class="w-5 h-5 rounded border-gray-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
              />
              <span class="text-gray-700">School property</span>
            </label>
          </div>
        </div>

        <div>
          <h3 class="text-lg font-bold text-gray-800 mb-4">Last seen</h3>
          <select
            v-model="selectedLocation"
            class="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white text-gray-700"
          >
            <option v-for="loc in locations" :key="loc" :value="loc">
              {{ loc }}
            </option>
          </select>
        </div>
      </aside>

      <!-- Main Content Area -->
      <main class="grow p-6 overflow-y-auto flex flex-col">
        <!-- Top Right Post Button -->
        <div class="flex justify-end mb-4">
          <button
            @click="router.push('/report')"
            class="cursor-pointer bg-white border border-gray-300 shadow-sm text-gray-700 font-semibold py-2 px-6 rounded-md hover:bg-blue-50 hover:text-blue-700 hover:border-blue-300 hover:shadow-md transition-all duration-200"
          >
            Post
          </button>
        </div>

        <!-- Error / Loading / Empty States -->
        <div v-if="claimStore.error" class="bg-red-50 text-red-600 p-4 rounded-lg text-center mb-6">
          {{ claimStore.error }}
        </div>

        <div v-else-if="claimStore.isLoading" class="grow flex items-center justify-center">
          <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-900"></div>
        </div>

        <div
          v-else-if="filteredClaims.length === 0"
          class="grow flex flex-col items-center justify-center text-gray-500"
        >
          <p class="text-lg">No items found.</p>
        </div>

        <!-- Vertical List of Horizontal Cards -->
        <div v-else class="flex flex-col gap-4 mb-8">
          <div
            v-for="claim in paginatedClaims"
            :key="claim.id"
            @click="router.push(`/admin/claims/${claim.id}`)"
            class="bg-white border border-gray-300 rounded-lg p-4 shadow-sm hover:shadow-md hover:border-blue-300 transition-all duration-200 cursor-pointer flex items-center gap-5 relative"
          >
            <!-- Thumbnail Placeholder -->
            <img
              v-if="claim.imageUrl"
              :src="claim.imageUrl"
              :alt="claim.title"
              class="w-24 h-24 object-cover border-2 border-gray-300 rounded-md shrink-0"
            />
            <div
              v-else
              class="w-24 h-24 bg-gray-100 border-2 border-gray-300 rounded-md flex items-center justify-center relative overflow-hidden shrink-0"
            >
              <svg
                class="absolute inset-0 w-full h-full text-gray-300"
                preserveAspectRatio="none"
                viewBox="0 0 100 100"
              >
                <line x1="0" y1="0" x2="100" y2="100" stroke="currentColor" stroke-width="2" />
                <line x1="100" y1="0" x2="0" y2="100" stroke="currentColor" stroke-width="2" />
              </svg>
            </div>

            <!-- Item Details -->
            <div class="grow min-w-0 pr-10">
              <h4 class="font-bold text-gray-900 text-lg truncate">{{ claim.title }}</h4>
              <p class="text-sm text-gray-600 line-clamp-1 mb-3">{{ claim.description }}</p>

              <!-- Inline Status Dropdown (stopPropagation prevents opening detail page when changing status) -->
              <div class="flex items-center gap-2" @click.stop>
                <span class="text-sm font-medium text-gray-700">Status:</span>
                <select
                  :value="claim.status"
                  @change="updateStatus(claim, ($event.target as HTMLSelectElement).value)"
                  @click.stop
                  class="border border-gray-300 rounded px-2 py-1 text-sm bg-white"
                >
                  <option value="LOST">Lost</option>
                  <option value="FOUND">Found</option>
                  <option value="CLAIMED">Claimed</option>
                </select>
              </div>
            </div>

            <!-- Top-right "..." Menu Button -->
            <button
              @click.stop="router.push(`/admin/claims/${claim.id}`)"
              class="cursor-pointer absolute top-3 right-3 p-1.5 rounded-full text-gray-500 hover:bg-gray-100 hover:text-gray-800 transition-colors"
              title="View Details"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                class="h-5 w-5"
                fill="currentColor"
                viewBox="0 0 24 24"
              >
                <circle cx="5" cy="12" r="2" />
                <circle cx="12" cy="12" r="2" />
                <circle cx="19" cy="12" r="2" />
              </svg>
            </button>
          </div>
        </div>

        <!-- Pagination Footer -->
        <div
          class="mt-auto flex justify-between items-center pt-6 border-t border-gray-200 text-gray-600 font-medium"
        >
          <button
            @click="prevPage"
            :disabled="currentPage === 1"
            class="cursor-pointer disabled:cursor-not-allowed px-4 py-2 bg-white border border-gray-300 rounded-md hover:bg-blue-50 hover:text-blue-700 hover:border-blue-300 hover:shadow-md transition-all duration-200 disabled:opacity-50 disabled:hover:bg-white disabled:hover:text-gray-600 disabled:hover:border-gray-300 disabled:hover:shadow-sm"
          >
            &lt; Previous
          </button>
          <span>{{ currentPage }}/{{ totalPages }}</span>
          <button
            @click="nextPage"
            :disabled="currentPage === totalPages"
            class="cursor-pointer disabled:cursor-not-allowed px-4 py-2 bg-white border border-gray-300 rounded-md hover:bg-blue-50 hover:text-blue-700 hover:border-blue-300 hover:shadow-md transition-all duration-200 disabled:opacity-50 disabled:hover:bg-white disabled:hover:text-gray-600 disabled:hover:border-gray-300 disabled:hover:shadow-sm"
          >
            Next &gt;
          </button>
        </div>
      </main>
    </div>
  </div>
</template>
