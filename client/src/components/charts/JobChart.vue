<template>
  <div class="chart-container">
    <Doughnut v-if="chartData.labels" :data="chartData" :options="chartOptions" />
    <div v-else class="loading">Loading Chart...</div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { Doughnut } from 'vue-chartjs'
import { Chart as ChartJS, Title, Tooltip, Legend, ArcElement } from 'chart.js'

ChartJS.register(Title, Tooltip, Legend, ArcElement)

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
      backgroundColor: ['#4f46e5', '#10b981', '#f59e0b', '#ec4899', '#6366f1'],
      data: props.data.map(d => d.value),
      borderWidth: 0
    }]
  }
})

const chartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { 
      display: true, 
      position: 'right',
      labels: {
        usePointStyle: true,
        padding: 20
      }
    }
  }
}
</script>

<style scoped>
.chart-container {
  height: 250px;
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
