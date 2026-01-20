<template>
  <aside class="sidebar">
    <div class="logo-area">
      <h2>HR DASHBOARD</h2>
    </div>
    <nav>
      <ul>
        <li v-for="item in menuItems" :key="item.name">
          <router-link :to="item.path" class="nav-item" active-class="active">
            <span class="icon">{{ item.icon }}</span>
            <span class="label">{{ item.name }}</span>
          </router-link>
        </li>
      </ul>
    </nav>
  </aside>
</template>

<script setup>
const menuItems = [
  { name: 'Dashboard', path: '/', icon: '🏠' },
  { name: 'Data Pegawai', path: '/pegawai', icon: '👥' },
  { name: 'Iuran', path: '/iuran', icon: '💸' },
  { name: 'Laporan', path: '/laporan', icon: '📄' },
  { name: 'Chatbot', path: '/chatbot', icon: '🤖' },
  { name: 'Pengaturan', path: '/pengaturan', icon: '⚙️' },
  { name: 'Keluar', path: '/keluar', icon: '🚪' },
]
</script>

<style scoped>
.sidebar {
  width: var(--sidebar-width);
  background-color: var(--surface-color);
  height: 100vh;
  position: fixed;
  left: 0;
  top: 0;
  border-right: 1px solid var(--border-color);
  display: flex;
  flex-direction: column;
}

.logo-area {
  height: var(--header-height);
  display: flex;
  align-items: center;
  padding: 0 1.5rem;
  border-bottom: 1px solid var(--border-color);
}

.logo-area h2 {
  font-size: 1.25rem;
  color: var(--primary-color);
  font-weight: 800;
  letter-spacing: -0.5px;
}

nav {
  padding: 1.5rem;
  flex: 1;
}

.nav-item {
  display: flex;
  align-items: center;
  padding: 0.75rem 1rem;
  margin-bottom: 0.5rem;
  border-radius: var(--radius-md);
  color: var(--text-secondary);
  font-weight: 500;
  transition: all 0.2s;
}

.nav-item:hover {
  background-color: var(--bg-color);
  color: var(--primary-color);
}

.nav-item.active {
  background-color: var(--primary-color);
  color: white;
  box-shadow: var(--shadow-sm);
}

.icon {
  margin-right: 0.75rem;
  font-size: 1.25rem;
}
</style>
