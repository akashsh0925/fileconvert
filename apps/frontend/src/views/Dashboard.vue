<template>
  <div class="container py-5">
    <div class="d-flex justify-content-between align-items-center mb-4">
      <div>
        <h2 class="fw-bold mb-0">Dashboard</h2>
        <p class="text-muted mb-0">{{ auth.user?.email }}</p>
      </div>
      <RouterLink to="/convert" class="btn btn-primary">
        <i class="bi bi-plus me-1"></i> New Conversion
      </RouterLink>
    </div>

    <!-- Usage card -->
    <div class="row g-3 mb-4">
      <div class="col-md-4">
        <div class="card border-0 shadow-sm p-3">
          <div class="text-muted small">Conversions today</div>
          <div class="fs-3 fw-bold text-primary">{{ auth.user?.conversions_today ?? '—' }}</div>
          <div class="text-muted small">of {{ PLANS[auth.user?.plan || 'free'].dailyLimit }}/day</div>
        </div>
      </div>
      <div class="col-md-4">
        <div class="card border-0 shadow-sm p-3">
          <div class="text-muted small">Plan</div>
          <div class="fs-3 fw-bold text-capitalize">{{ auth.user?.plan || 'free' }}</div>
        </div>
      </div>
    </div>

    <!-- Recent jobs -->
    <h5 class="fw-semibold mb-3">Recent Conversions</h5>

    <div v-if="loading" class="text-center py-4">
      <div class="spinner-border text-primary"></div>
    </div>

    <div v-else-if="!jobs.length" class="text-center py-5 text-muted">
      <i class="bi bi-inbox fs-1"></i>
      <p class="mt-2">No conversions yet. <RouterLink to="/convert">Start one!</RouterLink></p>
    </div>

    <div v-else class="card border-0 shadow-sm">
      <div class="table-responsive">
        <table class="table table-hover align-middle mb-0">
          <thead class="table-light">
            <tr>
              <th>File</th>
              <th>Conversion</th>
              <th>Status</th>
              <th>Date</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="job in jobs" :key="job.id">
              <td class="text-truncate" style="max-width:200px">{{ job.original_name }}</td>
              <td>
                <span class="badge bg-light text-dark border">
                  {{ job.input_format.toUpperCase() }} → {{ job.output_format.toUpperCase() }}
                </span>
              </td>
              <td>
                <span class="badge" :class="statusBadge(job.status)">{{ job.status }}</span>
              </td>
              <td class="text-muted small">{{ formatDate(job.created_at) }}</td>
              <td>
                <RouterLink :to="`/job/${job.id}`" class="btn btn-sm btn-outline-primary">View</RouterLink>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { RouterLink } from 'vue-router'
import axios from 'axios'
import { useAuthStore } from '../stores/auth.js'
import { PLANS } from '@cloudconvert/shared'

const auth    = useAuthStore()
const jobs    = ref([])
const loading = ref(true)

function statusBadge(s) {
  return { pending: 'bg-secondary', processing: 'bg-warning text-dark', completed: 'bg-success', failed: 'bg-danger' }[s] || 'bg-secondary'
}

function formatDate(d) {
  return new Date(d).toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })
}

onMounted(async () => {
  try {
    const { data } = await axios.get('/api/jobs')
    jobs.value = data
  } catch {}
  loading.value = false
})
</script>
