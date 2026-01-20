<template>
  <div class="chart-container">
    <Bar v-if="chartData.labels" :data="chartData" :options="chartOptions" />
    <div v-else class="loading">Loading Chart...</div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { Bar } from 'vue-chartjs'
import { Chart as ChartJS, Title, Tooltip, Legend, BarElement, CategoryScale, LinearScale } from 'chart.js'

ChartJS.register(Title, Tooltip, Legend, BarElement, CategoryScale, LinearScale)

const props = defineProps({
  data: {
    type: Array,
    default: () => []
  }
})

const chartData = computed(() => {
  if (!props.data.length) return {}
  return {
    labels: props.data.map(d => d.label),
    datasets: [{
      label: 'Jumlah Pegawai',
      backgroundColor: '#4f46e5',
      data: props.data.map(d => d.value),
      borderRadius: 4
    }]
  }
})

const chartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { display: false }
  },
  scales: {
    y: {
      beginAtZero: true,
      grid: { display: true, color: '#f3f4f6' }
    },
    x: {
      grid: { display: false }
    }
  }
}
</script>

<style scoped>
.chart-container {
  height: 300px;
  position: relative;
}
.loading {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  color: var(--text-secondary);
}
</style>
