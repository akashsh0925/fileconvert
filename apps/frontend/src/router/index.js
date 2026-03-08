import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '../stores/auth.js'

const routes = [
  { path: '/',           name: 'Home',      component: () => import('../views/Home.vue') },
  { path: '/convert',    name: 'Convert',   component: () => import('../views/Convert.vue') },
  { path: '/job/:id',    name: 'Job',       component: () => import('../views/Job.vue') },
  { path: '/login',      name: 'Login',     component: () => import('../views/Login.vue') },
  { path: '/register',   name: 'Register',  component: () => import('../views/Register.vue') },
  { path: '/dashboard',  name: 'Dashboard', component: () => import('../views/Dashboard.vue'), meta: { requiresAuth: true } },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior: () => ({ top: 0 })
})

router.beforeEach((to) => {
  const auth = useAuthStore()
  if (to.meta.requiresAuth && !auth.token) {
    return { name: 'Login', query: { redirect: to.fullPath } }
  }
})

export default router
