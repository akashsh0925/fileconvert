<template>
  <div>
    <!-- Hero -->
    <section class="hero text-white text-center py-5">
      <div class="container py-4">
        <h1 class="display-4 fw-bold mb-3">Convert Any File, Free</h1>
        <p class="lead mb-4">200+ formats. Documents, images, audio, video, archives and more.</p>
        <RouterLink to="/convert" class="btn btn-light btn-lg px-5">Start Converting</RouterLink>
        <p class="mt-3 text-white-50 small">
          No signup needed — {{ PLANS.guest.dailyLimit }} free conversions/day as guest.
          <RouterLink to="/register" class="text-white">Sign up</RouterLink> for {{ PLANS.free.dailyLimit }}/day.
        </p>
      </div>
    </section>

    <!-- Format categories -->
    <section class="container py-5">
      <h2 class="text-center mb-4 fw-bold">What can you convert?</h2>
      <div class="row g-4">
        <div v-for="(cat, key) in FORMATS" :key="key" class="col-6 col-md-4 col-lg-3">
          <RouterLink to="/convert" class="card h-100 text-decoration-none border-0 shadow-sm category-card">
            <div class="card-body text-center py-4">
              <i :class="`bi bi-${cat.icon} fs-1 text-primary`"></i>
              <h5 class="mt-3 mb-1">{{ cat.label }}</h5>
              <p class="text-muted small mb-0">
                {{ (cat.conversions || cat.tools || []).length }}
                {{ cat.conversions ? 'format pairs' : 'tools' }}
              </p>
            </div>
          </RouterLink>
        </div>
      </div>
    </section>

    <!-- Features -->
    <section class="bg-white py-5">
      <div class="container">
        <div class="row g-4 text-center">
          <div class="col-md-4">
            <i class="bi bi-shield-check fs-1 text-success"></i>
            <h5 class="mt-3">Private & Secure</h5>
            <p class="text-muted">Files are deleted after 24 hours. Processed in isolated workers.</p>
          </div>
          <div class="col-md-4">
            <i class="bi bi-lightning-charge fs-1 text-warning"></i>
            <h5 class="mt-3">Fast Conversions</h5>
            <p class="text-muted">Real-time progress via WebSockets. No polling required.</p>
          </div>
          <div class="col-md-4">
            <i class="bi bi-cloud-upload fs-1 text-primary"></i>
            <h5 class="mt-3">Multiple Upload Sources</h5>
            <p class="text-muted">Upload from your device or provide a URL.</p>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
import { RouterLink } from 'vue-router'
import { FORMATS, PLANS } from '@cloudconvert/shared'
</script>

<style scoped>
.hero {
  background: linear-gradient(135deg, #2563eb 0%, #7c3aed 100%);
  min-height: 340px;
  display: flex;
  align-items: center;
}
.category-card { transition: transform .15s, box-shadow .15s; }
.category-card:hover { transform: translateY(-4px); box-shadow: 0 6px 20px rgba(0,0,0,.12) !important; }
</style>
