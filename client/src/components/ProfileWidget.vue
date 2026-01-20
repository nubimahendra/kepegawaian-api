<template>
  <div class="card profile-card" v-if="employee">
    <div class="header">
      <h3>{{ employee.isBirthday ? '🎉 Ulang Tahun Hari Ini' : '⭐ Pegawai Teladan' }}</h3>
      <span class="badge">Active</span>
    </div>
    <div class="profile-content">
      <img :src="photoUrl" alt="Profile" class="avatar-lg" />
      <div class="info">
        <h4>{{ employee.nama }}</h4>
        <p class="nip">{{ employee.nip }}</p>
        <p class="role">{{ employee.jabatan }}</p>
        <p class="grade">{{ employee.golongan }}</p>
      </div>
    </div>
    <div class="actions">
      <button class="btn-primary">Lihat Detail</button>
    </div>
  </div>
  <div class="card profile-card loading" v-else>
    Loading Profile...
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  employee: {
    type: Object,
    default: null
  }
})

const photoUrl = computed(() => {
  if (props.employee?.foto) return props.employee.foto;
  return `https://ui-avatars.com/api/?name=${encodeURIComponent(props.employee?.nama || 'User')}&background=4f46e5&color=fff&size=128`
})
</script>

<style scoped>
.profile-card {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.loading {
  justify-content: center;
  align-items: center;
  color: var(--text-secondary);
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header h3 {
  font-size: 1.1rem;
  color: var(--text-primary);
  font-weight: 600;
}

.badge {
  background-color: #d1fae5;
  color: #065f46;
  padding: 0.25rem 0.75rem;
  border-radius: 9999px;
  font-size: 0.75rem;
  font-weight: 600;
}

.profile-content {
  display: flex;
  align-items: center;
  gap: 1.5rem;
}

.avatar-lg {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  border: 3px solid var(--border-color);
  object-fit: cover;
}

.info h4 {
  font-size: 1.1rem;
  font-weight: 700;
  margin-bottom: 0.25rem;
}

.nip {
  font-family: monospace;
  color: var(--text-secondary);
  font-size: 0.9rem;
}

.role {
  color: var(--primary-color);
  font-weight: 600;
  font-size: 0.95rem;
  margin-top: 0.25rem;
}

.grade {
  font-size: 0.9rem;
  color: var(--text-secondary);
}

.actions {
  margin-top: auto;
}

.btn-primary {
  width: 100%;
  background-color: var(--primary-color);
  color: white;
  border: none;
  padding: 0.75rem;
  border-radius: var(--radius-md);
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.2s;
}

.btn-primary:hover {
  background-color: var(--primary-hover);
}
</style>
