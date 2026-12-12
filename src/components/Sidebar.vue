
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
