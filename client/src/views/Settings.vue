<template>
  <div class="settings-page">
    <h2>Pengaturan</h2>

    <div class="settings-grid">
      <!-- Export Section -->
      <div class="card settings-card">
        <div class="card-header">
          <h3>📂 Export Data</h3>
          <p>Unduh data pegawai dalam format Excel atau PDF.</p>
        </div>
        <div class="card-actions">
          <button class="btn btn-outline" @click="downloadExcel">
            📊 Download Excel / Template
          </button>
          <button class="btn btn-outline" @click="downloadPdf">
            📄 Download PDF
          </button>
        </div>
      </div>

      <!-- Import Section -->
      <div class="card settings-card">
        <div class="card-header">
          <h3>📥 Import Data</h3>
          <p>Upload file Excel untuk memperbarui data pegawai. Gunakan template dari Export Excel.</p>
        </div>
        
        <div class="import-area">
          <input type="file" ref="fileInput" accept=".xlsx" class="file-input" @change="handleFileChange" />
          
          <div v-if="uploadStatus.message" :class="['status-msg', uploadStatus.type]">
            {{ uploadStatus.message }}
          </div>
          
          <button class="btn btn-primary" :disabled="!selectedFile || isUploading" @click="uploadFile">
            {{ isUploading ? 'Uploading...' : 'Upload Data' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const fileInput = ref(null)
const selectedFile = ref(null)
const isUploading = ref(false)
const uploadStatus = ref({ message: '', type: '' })

const handleFileChange = (event) => {
  const file = event.target.files[0]
  if (file) {
    selectedFile.value = file
    uploadStatus.value = { message: '', type: '' }
  }
}

const downloadExcel = () => {
  window.open('http://localhost:3000/api/pegawai/export-excel', '_blank')
}

const downloadPdf = () => {
  window.open('http://localhost:3000/api/pegawai/export-pdf', '_blank')
}

const uploadFile = async () => {
  if (!selectedFile.value) return

  isUploading.value = true
  uploadStatus.value = { message: 'Mengunggah...', type: 'info' }

  const formData = new FormData()
  formData.append('file', selectedFile.value)

  try {
    const res = await fetch('http://localhost:3000/api/pegawai/import', {
      method: 'POST',
      body: formData
    })

    const data = await res.json()

    if (res.ok && data.success) {
      uploadStatus.value = { 
        message: `Berhasil import! ${data.count} data diperbarui.`, 
        type: 'success' 
      }
      selectedFile.value = null
      fileInput.value.value = ''
    } else {
      uploadStatus.value = { 
        message: 'Gagal import: ' + (data.message || 'Unknown error'), 
        type: 'error' 
      }
    }
  } catch (error) {
    console.error(error)
    uploadStatus.value = { message: 'Terjadi kesalahan jaringan.', type: 'error' }
  } finally {
    isUploading.value = false
  }
}
</script>

<style scoped>
.settings-page {
  display: flex;
  flex-direction: column;
  gap: 2rem;
}

.settings-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 1.5rem;
}

.settings-card {
  padding: 2rem;
  display: flex;
  flex-direction: column;
  gap: 2rem;
}

.card-header h3 {
  font-size: 1.25rem;
  margin-bottom: 0.5rem;
  color: var(--text-primary);
}

.card-header p {
  color: var(--text-secondary);
}

.card-actions {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.btn {
  padding: 0.75rem 1.5rem;
  border-radius: var(--radius-md);
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
  border: none;
  font-family: inherit;
}

.btn-outline {
  background-color: transparent;
  border: 1px solid var(--border-color);
  color: var(--text-primary);
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
}

.btn-outline:hover {
  background-color: var(--bg-color);
  border-color: var(--text-secondary);
}

.btn-primary {
  background-color: var(--primary-color);
  color: white;
}

.btn-primary:hover {
  background-color: var(--primary-hover);
}

.btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.import-area {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.file-input {
  border: 1px dashed var(--border-color);
  padding: 1rem;
  border-radius: var(--radius-md);
  width: 100%;
}

.status-msg {
  padding: 0.75rem;
  border-radius: var(--radius-md);
  font-size: 0.9rem;
}

.status-msg.success { background-color: #d1fae5; color: #065f46; }
.status-msg.error { background-color: #ffe4e6; color: #9f1239; }
.status-msg.info { background-color: #e0e7ff; color: #3730a3; }
</style>
