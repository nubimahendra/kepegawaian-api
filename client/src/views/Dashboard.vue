<template>
  <div class="dashboard">
    <!-- Top Summary Cards -->
    <div class="grid-summary">
      <div 
        class="card summary-card total" 
        :class="{ active: activeFilter === null }"
        @click="setFilter(null)"
      >
        <div class="icon-wrap">👥</div>
        <div class="summary-info">
          <p>Total Pegawai</p>
          <h3>{{ stats.summary.total }}</h3>
        </div>
      </div>
      <div 
        class="card summary-card pns" 
        :class="{ active: activeFilter === 'PNS' }"
        @click="setFilter('PNS')"
      >
        <div class="icon-wrap">👔</div>
        <div class="summary-info">
          <p>PNS</p>
          <h3>{{ stats.summary.pns }}</h3>
        </div>
      </div>
      <div 
        class="card summary-card pppk" 
        :class="{ active: activeFilter === 'PPPK' }"
        @click="setFilter('PPPK')"
      >
        <div class="icon-wrap">💼</div>
        <div class="summary-info">
          <p>PPPK</p>
          <h3>{{ stats.summary.pppk }}</h3>
        </div>
      </div>
    </div>

    <!-- Middle Section: Rank Chart & Profile -->
    <div class="grid-middle">
      <div class="card chart-card">
        <h3>Pegawai Berdasarkan Golongan</h3>
        <RankChart :data="stats.golongan" />
      </div>
      <ProfileWidget :employee="featuredEmployee" />
    </div>

    <!-- Bottom Section: Statistics -->
    <div class="grid-bottom">
      <div class="card chart-card">
        <h3>Statistik Jenis Jabatan</h3>
        <JobChart :data="stats.jenis" />
      </div>
      <div class="card chart-card">
        <h3>Usia (Generasi)</h3>
        <GenerationChart :data="stats.generations" />
      </div>
    </div>
  </div>
</template>

<script setup>
import { reactive, ref, onMounted } from 'vue'
import RankChart from '../components/charts/RankChart.vue'
import JobChart from '../components/charts/JobChart.vue'
import GenerationChart from '../components/charts/GenerationChart.vue'
import ProfileWidget from '../components/ProfileWidget.vue'

const stats = reactive({
  summary: { total: 0, pns: 0, pppk: 0 },
  golongan: [],
  jenis: [],
  generations: []
})

const featuredEmployee = ref(null)
const activeFilter = ref(null)

const setFilter = (status) => {
  if (activeFilter.value === status && status !== null) {
      // Toggle off if clicking same filter
      activeFilter.value = null;
  } else {
      activeFilter.value = status;
  }
  fetchStats();
}

const fetchStats = async () => {
  try {
    const url = new URL('http://localhost:3000/api/pegawai/dashboard-stats');
    if (activeFilter.value) {
        url.searchParams.append('status', activeFilter.value);
    }

    const res = await fetch(url.toString())
    if (res.ok) {
      const data = await res.json()
      stats.summary = data.summary
      stats.golongan = data.golongan
      stats.jenis = data.jenis
      stats.generations = data.generations
      featuredEmployee.value = data.featuredEmployee
    } else {
      console.error('Failed to fetch stats')
    }
  } catch (error) {
    console.error('Error fetching stats:', error)
  }
}

onMounted(() => {
  fetchStats()
})
</script>

<style scoped>
.dashboard {
  display: flex;
  flex-direction: column;
  gap: 2rem;
}

.grid-summary {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 1.5rem;
}

.summary-card {
  display: flex;
  align-items: center;
  gap: 1.5rem;
  cursor: pointer;
  transition: all 0.2s;
  border: 2px solid transparent;
}

.summary-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
}

.summary-card.active {
  border-color: var(--primary-color, #4f46e5);
  background-color: #f8fafc;
}

.icon-wrap {
  width: 50px;
  height: 50px;
  border-radius: 12px;
  background-color: var(--bg-color);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.5rem;
}

.total .icon-wrap { background-color: #e0e7ff; color: #4f46e5; }
.pns .icon-wrap { background-color: #d1fae5; color: #10b981; }
.pppk .icon-wrap { background-color: #ffe4e6; color: #f43f5e; }

.summary-info p {
  color: var(--text-secondary);
  font-size: 0.9rem;
  margin-bottom: 0.25rem;
}

.summary-info h3 {
  font-size: 1.75rem;
  font-weight: 700;
}

.grid-middle {
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 1.5rem;
}

.grid-bottom {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1.5rem;
}

.chart-card h3 {
  margin-bottom: 1.5rem;
  font-size: 1.1rem;
  color: var(--text-primary);
}

@media (max-width: 1024px) {
  .grid-middle, .grid-bottom {
    grid-template-columns: 1fr;
  }
}
</style>
