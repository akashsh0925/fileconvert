<template>
  <div class="container py-5" style="max-width: 600px">
    <div class="card border-0 shadow-sm p-4 text-center">

      <!-- Pending / Processing -->
      <template v-if="job?.status === 'pending' || job?.status === 'processing'">
        <div class="spinner-border text-primary mb-3" style="width:3rem;height:3rem;"></div>
        <h4>{{ job.status === 'pending' ? 'Queued...' : 'Converting...' }}</h4>
        <p class="text-muted">{{ job.original_name }} → {{ job.output_format?.toUpperCase() }}</p>
      </template>

      <!-- Completed -->
      <template v-else-if="job?.status === 'completed'">
        <i class="bi bi-check-circle-fill text-success" style="font-size:4rem"></i>
        <h4 class="mt-3">Conversion Complete!</h4>
        <p class="text-muted mb-4">{{ job.original_name }} → {{ job.output_format?.toUpperCase() }}</p>
        <a :href="job.downloadUrl" class="btn btn-primary btn-lg px-5" download>
          <i class="bi bi-download me-2"></i>Download
        </a>
        <p class="text-muted small mt-3">
          <i class="bi bi-clock me-1"></i>Link expires in 1 hour
        </p>
        <RouterLink to="/convert" class="btn btn-outline-secondary mt-2">Convert Another File</RouterLink>
      </template>

      <!-- Failed -->
      <template v-else-if="job?.status === 'failed'">
        <i class="bi bi-x-circle-fill text-danger" style="font-size:4rem"></i>
        <h4 class="mt-3">Conversion Failed</h4>
        <p class="text-muted">{{ job.error || 'An unexpected error occurred.' }}</p>
        <RouterLink to="/convert" class="btn btn-primary mt-2">Try Again</RouterLink>
      </template>

      <!-- Loading -->
      <template v-else>
        <div class="spinner-border text-secondary"></div>
        <p class="mt-3 text-muted">Loading job...</p>
      </template>

    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { useRoute, RouterLink } from 'vue-router'
import axios from 'axios'
import { io } from 'socket.io-client'

const route = useRoute()
const jobId = route.params.id
const job   = ref(null)
let socket  = null

async function fetchJob() {
  try {
    const { data } = await axios.get(`/api/jobs/${jobId}`)
    job.value = data
  } catch {}
}

onMounted(async () => {
  await fetchJob()

  // Connect Socket.IO and subscribe to real-time updates
  socket = io('/', { path: '/socket.io' })
  socket.emit('subscribe', jobId)

  socket.on('job-update', async (data) => {
    if (data.jobId !== jobId) return
    // Re-fetch to get download URL
    await fetchJob()
  })
})

onUnmounted(() => {
  socket?.emit('unsubscribe', jobId)
  socket?.disconnect()
})
</script>
