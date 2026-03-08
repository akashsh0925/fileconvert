<template>
  <div class="container py-5">
    <h2 class="fw-bold mb-1">Convert a File</h2>
    <p class="text-muted mb-4">Upload your file, choose an output format, and convert.</p>

    <div class="card border-0 shadow-sm p-4">
      <!-- Step 1: Upload -->
      <div v-if="!file" class="upload-zone text-center p-5 rounded"
           @dragover.prevent @drop.prevent="onDrop">
        <i class="bi bi-cloud-upload fs-1 text-primary"></i>
        <h5 class="mt-3">Drag & drop your file here</h5>
        <p class="text-muted">or</p>
        <label class="btn btn-primary px-4">
          Choose File
          <input type="file" class="d-none" @change="onFileSelect" />
        </label>
        <p class="text-muted small mt-3">Max {{ config.maxFileSizeMB }}MB</p>
      </div>

      <!-- Step 2: Choose format & convert -->
      <div v-else>
        <div class="d-flex align-items-center gap-3 mb-4 p-3 bg-light rounded">
          <i class="bi bi-file-earmark fs-2 text-primary"></i>
          <div class="flex-grow-1">
            <div class="fw-semibold">{{ file.name }}</div>
            <div class="text-muted small">{{ formatBytes(file.size) }} · {{ inputFormat.toUpperCase() }}</div>
          </div>
          <button class="btn btn-sm btn-outline-secondary" @click="reset">
            <i class="bi bi-x"></i> Change
          </button>
        </div>

        <div class="mb-4">
          <label class="form-label fw-semibold">Convert to:</label>
          <div v-if="outputFormats.length" class="d-flex flex-wrap gap-2">
            <button v-for="fmt in outputFormats" :key="fmt"
                    class="btn btn-sm"
                    :class="outputFormat === fmt ? 'btn-primary' : 'btn-outline-primary'"
                    @click="outputFormat = fmt">
              {{ fmt.toUpperCase() }}
            </button>
          </div>
          <div v-else class="text-danger">
            No supported conversions for .{{ inputFormat }} files.
          </div>
        </div>

        <div v-if="error" class="alert alert-danger">{{ error }}</div>

        <button v-if="outputFormat"
                class="btn btn-primary btn-lg px-5"
                :disabled="loading"
                @click="startConversion">
          <span v-if="loading" class="spinner-border spinner-border-sm me-2"></span>
          Convert
        </button>
      </div>
    </div>

    <!-- URL capture section -->
    <div class="card border-0 shadow-sm p-4 mt-4">
      <h5 class="fw-semibold mb-3"><i class="bi bi-globe me-2"></i>Capture Website</h5>
      <div class="row g-2">
        <div class="col">
          <input v-model="captureUrl" type="url" class="form-control" placeholder="https://example.com" />
        </div>
        <div class="col-auto">
          <select v-model="captureFormat" class="form-select">
            <option value="pdf">PDF</option>
            <option value="png">PNG</option>
            <option value="jpg">JPG</option>
          </select>
        </div>
        <div class="col-auto">
          <button class="btn btn-outline-primary" :disabled="!captureUrl || captureLoading" @click="startCapture">
            <span v-if="captureLoading" class="spinner-border spinner-border-sm me-1"></span>
            Capture
          </button>
        </div>
      </div>
      <div v-if="captureError" class="alert alert-danger mt-2 mb-0">{{ captureError }}</div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import axios from 'axios'
import { getSupportedOutputFormats } from '@cloudconvert/shared'

const router = useRouter()
const config = { maxFileSizeMB: 100 }

const file = ref(null)
const inputFormat = ref('')
const outputFormat = ref('')
const loading = ref(false)
const error = ref('')

const captureUrl = ref('')
const captureFormat = ref('pdf')
const captureLoading = ref(false)
const captureError = ref('')

const outputFormats = computed(() => {
  if (!inputFormat.value) return []
  return getSupportedOutputFormats(inputFormat.value)
})

function onDrop(e) {
  const f = e.dataTransfer.files[0]
  if (f) setFile(f)
}

function onFileSelect(e) {
  const f = e.target.files[0]
  if (f) setFile(f)
}

function setFile(f) {
  file.value = f
  inputFormat.value = f.name.split('.').pop().toLowerCase()
  outputFormat.value = ''
  error.value = ''
}

function reset() {
  file.value = null
  inputFormat.value = ''
  outputFormat.value = ''
  error.value = ''
}

function formatBytes(bytes) {
  if (bytes < 1024) return bytes + ' B'
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB'
  return (bytes / 1024 / 1024).toFixed(1) + ' MB'
}

async function startConversion() {
  loading.value = true
  error.value = ''
  try {
    const form = new FormData()
    form.append('file', file.value)
    form.append('outputFormat', outputFormat.value)

    const { data } = await axios.post('/api/convert', form)
    router.push({ name: 'Job', params: { id: data.jobId } })
  } catch (err) {
    error.value = err.response?.data?.error || 'Upload failed. Please try again.'
  } finally {
    loading.value = false
  }
}

async function startCapture() {
  captureLoading.value = true
  captureError.value = ''
  try {
    const { data } = await axios.post('/api/convert/url', {
      url: captureUrl.value,
      outputFormat: captureFormat.value
    })
    router.push({ name: 'Job', params: { id: data.jobId } })
  } catch (err) {
    captureError.value = err.response?.data?.error || 'Capture failed.'
  } finally {
    captureLoading.value = false
  }
}
</script>

<style scoped>
.upload-zone {
  border: 2px dashed #c7d2fe;
  background: #f5f3ff;
  cursor: pointer;
  transition: border-color .2s;
}
.upload-zone:hover { border-color: #6366f1; }
</style>
