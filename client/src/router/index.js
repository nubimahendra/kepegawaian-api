import { createRouter, createWebHistory } from 'vue-router'
import Dashboard from '../views/Dashboard.vue'
import Settings from '../views/Settings.vue'

const routes = [
    { path: '/', component: Dashboard, name: 'Dashboard' },
    { path: '/pegawai', component: { template: '<div>Data Pegawai Page</div>' }, name: 'Data Pegawai' },
    { path: '/iuran', component: { template: '<div>Iuran Page</div>' }, name: 'Iuran' },
    { path: '/laporan', component: { template: '<div>Laporan Page</div>' }, name: 'Laporan' },
    { path: '/chatbot', component: { template: '<div>Chatbot Page</div>' }, name: 'Chatbot' },
    { path: '/pengaturan', component: Settings, name: 'Pengaturan' },
    { path: '/keluar', component: { template: '<div>Keluar Action</div>' }, name: 'Keluar' },
]

const router = createRouter({
    history: createWebHistory(),
    routes,
})

export default router
