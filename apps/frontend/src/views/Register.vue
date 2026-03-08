<template>
  <div class="container py-5" style="max-width: 420px">
    <div class="card border-0 shadow-sm p-4">
      <h3 class="fw-bold mb-1 text-center">Create your account</h3>
      <p class="text-center text-muted small mb-4">Free — 25 conversions/day</p>

      <div v-if="error" class="alert alert-danger">{{ error }}</div>

      <form @submit.prevent="submit">
        <div class="mb-3">
          <label class="form-label">Email</label>
          <input v-model="email" type="email" class="form-control" required />
        </div>
        <div class="mb-3">
          <label class="form-label">Password <span class="text-muted small">(min 8 chars)</span></label>
          <input v-model="password" type="password" class="form-control" minlength="8" required />
        </div>
        <button class="btn btn-primary w-100" :disabled="loading">
          <span v-if="loading" class="spinner-border spinner-border-sm me-2"></span>
          Create Account
        </button>
      </form>

      <p class="text-center mt-3 mb-0 text-muted small">
        Already have an account? <RouterLink to="/login">Log in</RouterLink>
      </p>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter, RouterLink } from 'vue-router'
import axios from 'axios'
import { useAuthStore } from '../stores/auth.js'

const router = useRouter()
const auth   = useAuthStore()

const email    = ref('')
const password = ref('')
const loading  = ref(false)
const error    = ref('')

async function submit() {
  loading.value = true
  error.value   = ''
  try {
    const { data } = await axios.post('/api/auth/register', { email: email.value, password: password.value })
    auth.setAuth(data.token, data.user)
    router.push('/dashboard')
  } catch (err) {
    error.value = err.response?.data?.error || 'Registration failed'
  } finally {
    loading.value = false
  }
}
</script>
