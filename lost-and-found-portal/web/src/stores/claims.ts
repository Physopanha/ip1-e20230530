import { ref } from 'vue'
import { defineStore } from 'pinia'
import axios from 'axios'

export type ClaimStatus = 'LOST' | 'FOUND' | 'CLAIMED'

// Define TypeScript interfaces based on your db.json
export interface Claim {
  id: string
  title: string
  description: string
  status: ClaimStatus
  category?: string
  lastSeen?: string
  imageUrl?: string
  requesterId?: string
  requesterName?: string
  isClosed?: boolean
  createdAt?: string
}

export const useClaimStore = defineStore('claims', () => {
  const claims = ref<Claim[]>([])
  const isLoading = ref(false)
  const error = ref<string | null>(null)

  const fetchClaims = async () => {
    isLoading.value = true
    error.value = null
    try {
      const response = await axios.get('http://localhost:3000/claims')
      claims.value = response.data
    } catch (err: unknown) {
    error.value = err instanceof Error ? err.message : 'An error occurred.'
    }   finally {
      isLoading.value = false
    }
  }

  const deleteClaim = async (id: string) => {
    isLoading.value = true
    error.value = null
    try {
      await axios.delete(`http://localhost:3000/claims/${id}`)
      claims.value = claims.value.filter((c) => c.id !== id)
    } catch (err: unknown) {
    error.value = err instanceof Error ? err.message : 'An error occurred.'
    } finally {
      isLoading.value = false
    }
  }

  const updateClaimStatus = async (id: string, status: ClaimStatus) => {
    error.value = null
    try {
      const response = await axios.patch(`http://localhost:3000/claims/${id}`, { status })
      const index = claims.value.findIndex((c) => c.id === id)
      if (index !== -1) {
        claims.value[index] = response.data
      }
    } catch (err: unknown) {
    error.value = err instanceof Error ? err.message : 'An error occurred.'
    }
  }

  const createClaim = async (newClaim: Omit<Claim, 'id'>) => {
    const response = await axios.post('http://localhost:3000/claims', {
      ...newClaim,
      imageUrl: newClaim.imageUrl || '',
    })
    claims.value.push(response.data)
  }

  const updateClaim = async (id: string, updates: Partial<Claim>) => {
    error.value = null
    try {
      const response = await axios.patch(`http://localhost:3000/claims/${id}`, updates)
      const index = claims.value.findIndex((c) => c.id === id)
      if (index !== -1) {
        claims.value[index] = response.data
      }
    } catch (err: unknown) {
    error.value = err instanceof Error ? err.message : 'An error occurred.'
    }
  }

  return { claims, isLoading, error, fetchClaims, deleteClaim, updateClaimStatus, createClaim, updateClaim }
})