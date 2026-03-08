<template>
  <div>
    <nav class="navbar navbar-expand-lg navbar-dark bg-primary">
      <div class="container">
        <RouterLink class="navbar-brand fw-bold" to="/">
          <i class="bi bi-arrow-left-right me-2"></i>FileConvert
        </RouterLink>
        <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#nav">
          <span class="navbar-toggler-icon"></span>
        </button>
        <div class="collapse navbar-collapse" id="nav">
          <ul class="navbar-nav me-auto">
            <li class="nav-item">
              <RouterLink class="nav-link" to="/convert">Convert</RouterLink>
            </li>
          </ul>
          <ul class="navbar-nav ms-auto">
            <template v-if="auth.isLoggedIn">
              <li class="nav-item">
                <RouterLink class="nav-link" to="/dashboard">Dashboard</RouterLink>
              </li>
              <li class="nav-item">
                <button class="btn btn-outline-light btn-sm ms-2" @click="auth.logout(); $router.push('/')">
                  Logout
                </button>
              </li>
            </template>
            <template v-else>
              <li class="nav-item">
                <RouterLink class="nav-link" to="/login">Login</RouterLink>
              </li>
              <li class="nav-item">
                <RouterLink class="btn btn-light btn-sm ms-2 nav-link" to="/register">Sign Up Free</RouterLink>
              </li>
            </template>
          </ul>
        </div>
      </div>
    </nav>

    <RouterView />

    <footer class="bg-dark text-secondary py-4 mt-5">
      <div class="container text-center">
        <p class="mb-0">FileConvert &copy; {{ new Date().getFullYear() }} — Free online file converter</p>
      </div>
    </footer>
  </div>
</template>

<script setup>
import { RouterLink, RouterView } from 'vue-router'
import { useAuthStore } from './stores/auth.js'
const auth = useAuthStore()
</script>

<style>
body { background: #f8f9fa; }
.navbar { box-shadow: 0 2px 8px rgba(0,0,0,.15); }
</style>
