<script setup>
import { useRouter } from "vue-router";

const router = useRouter();

const menuItems = [
  { name: "Home", path: "/" },
  { name: "Services", path: "/services" },
  { name: "My Appointments", path: "/appointments" },
  { name: "Queue", path: "/queue" },
  { name: "Help", path: "/help" },
];
</script>

<template>
  <aside class="sidebar">
    <div class="brand">
      <h2>Campus Service</h2>
      <p>Queue & Appointment</p>
    </div>

    <nav>
      <button
        v-for="item in menuItems"
        :key="item.path"
        :class="{ active: router.currentRoute.value.path === item.path }"
        @click="router.push(item.path)"
      >
        {{ item.name }}
      </button>
    </nav>
  </aside>
</template>

<style scoped>
.sidebar {
  width: 240px;
  min-height: 100vh;
  background: #003b46;
  color: white;
  padding: 25px 16px;
}

.brand {
  padding: 5px 10px 35px;
}

.brand h2 {
  font-size: 18px;
  margin-bottom: 5px;
}

.brand p {
  font-size: 11px;
  color: #b8cbd0;
}

nav {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

nav button {
  text-align: left;
  padding: 13px 14px;
  border: none;
  border-radius: 6px;
  background: transparent;
  color: #d5e3e6;
  cursor: pointer;
  font-size: 13px;
}

nav button:hover,
nav button.active {
  background: #145866;
  color: white;
}
</style>

<script setup>
import { useRoute } from 'vue-router'

const route = useRoute()

const navItems = [
  { name: 'Home', path: '/' },
  { name: 'Service Directory', path: '/services' },
  { name: 'My Appointments', path: '/appointments' },
  { name: 'Queue & Summary', path: '/queue' },
  { name: 'About & Help', path: '/help' }
]

function isActive(path) {
  if (path === '/') return route.path === '/'
  return route.path.startsWith(path)
}
</script>

<template>
  <aside class="w-60 bg-[#003049] text-white p-6 flex flex-col">
    <div class="mb-10">
      <p class="text-lg text-blue-100 uppercase">Smart University</p>
      <h1 class="text-lg font-bold mt-1">Campus Service</h1>
      <p class="text-xs text-blue-100">Queue & Appointment Planner</p>
    </div>

    <nav aria-label="Main" class="space-y-2">
      <RouterLink
        v-for="item in navItems"
        :key="item.path"
        :to="item.path"
        class="block px-4 py-3 rounded-lg text-sm font-medium"
        :class="isActive(item.path)
          ? 'bg-[#FDF6E7] text-[#003049] font-bold'
          : 'text-blue-100 hover:text-black hover:bg-blue-200'"
      >
        {{ item.name }}
      </RouterLink>
    </nav>
  </aside>
</template>
