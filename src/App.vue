<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import Sidebar from './components/Sidebar.vue'

const route = useRoute()

const currentPageTitle = computed(() => {
  if (route.path.startsWith('/services')) return 'Service Directory'
  if (route.path.startsWith('/appointments')) return 'My Appointments'
  if (route.path.startsWith('/queue')) return 'Queue & Summary'
  if (route.path.startsWith('/help')) return 'About & Help'
  return 'Home'
})
</script>

<template>
  <div class="flex min-h-screen bg-[#F7FAFC] text-[#003049]">
    <Sidebar />
    <div class="flex-1 flex flex-col">
      <header class="h-14 bg-white border-b border-slate-200 px-8 flex items-center justify-between text-sm">
        <div>
          <span>Student portal > </span>
          <span class="font-bold">{{ currentPageTitle }}</span>
        </div>
      </header>

      <main id="main" class="p-8">
        <RouterView />
      </main>
    </div>
  </div>
</template>
