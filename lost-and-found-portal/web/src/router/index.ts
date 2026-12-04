import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import Login from '../views/auth/Login.vue'
import MyClaims from '../views/student/MyClaims.vue'
import ClaimDetail from '../views/student/ClaimDetail.vue'
import ReportItem from '../views/student/ReportItem.vue'
import Inbox from '../views/staff/Inbox.vue'
import StaffClaimDetail from '../views/staff/StaffClaimDetail.vue'
import Profile from '../views/Profile.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      redirect: '/login',
    },
    {
      path: '/login',
      name: 'login',
      component: Login,
      meta: { guestOnly: true },
    },
    {
      path: '/claims',
      name: 'claims',
      component: MyClaims,
      meta: { requiresAuth: true, roles: ['REQUESTER'] },
    },
    {
      path: '/claims/:id',
      name: 'claim-detail',
      component: ClaimDetail,
      meta: { requiresAuth: true, roles: ['REQUESTER'] },
    },
    {
      path: '/report',
      name: 'report-item',
      component: ReportItem,
      meta: { requiresAuth: true, roles: ['REQUESTER', 'AGENT', 'ADMIN'] },
    },
    {
      path: '/admin/inbox',
      name: 'staff-inbox',
      component: Inbox,
      meta: { requiresAuth: true, roles: ['AGENT', 'ADMIN'] },
    },
    {
      path: '/admin/claims/:id',
      name: 'staff-claim-detail',
      component: StaffClaimDetail,
      meta: { requiresAuth: true, roles: ['AGENT', 'ADMIN'] },
    },
    {
      path: '/profile',
      name: 'profile',
      component: Profile,
      meta: { requiresAuth: true },
    },
  ],
})

router.beforeEach((to) => {
  const authStore = useAuthStore()

  // Block unauthenticated users from protected pages
  if (to.meta.requiresAuth && !authStore.isAuthenticated) {
    return '/login'
  }

  // Redirect already-logged-in users away from /login
  if (to.meta.guestOnly && authStore.isAuthenticated) {
    return authStore.isStaffOrAdmin ? '/admin/inbox' : '/claims'
  }

  // Enforce role permissions (students cannot open /admin/*, staff redirected from /claims)
  const allowedRoles = to.meta.roles as string[] | undefined
  if (allowedRoles && authStore.user && !allowedRoles.includes(authStore.user.role)) {
    return authStore.isStaffOrAdmin ? '/admin/inbox' : '/claims'
  }
})

export default router