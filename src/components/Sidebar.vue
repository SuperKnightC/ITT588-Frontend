<script setup>
import { useRoute } from 'vue-router'

defineProps({
  mobileOpen: {
    type: Boolean,
    default: false,
  },
})

const emit = defineEmits(['close'])
const route = useRoute()

const navItems = [
  { name: 'Home', path: '/' },
  { name: 'Service Directory', path: '/services' },
  { name: 'My Appointments', path: '/appointments' },
  { name: 'Queue & Summary', path: '/queue' },
  { name: 'About & Help', path: '/help' },
]

function isActive(path) {
  if (path === '/') return route.path === '/'
  return route.path.startsWith(path)
}
</script>

<template>
  <!-- Mobile backdrop -->
  <div
    v-if="mobileOpen"
    class="fixed inset-0 z-30 bg-black/50 md:hidden"
    aria-hidden="true"
    @click="emit('close')"
  />

  <aside
    aria-label="Primary navigation"
    :class="[
      'fixed inset-y-0 left-0 z-40 w-60 p-6 flex flex-col shrink-0 transition-transform duration-200 md:static md:translate-x-0',
      mobileOpen ? 'translate-x-0' : '-translate-x-full',
    ]"
    style="background-color: var(--bg-sidebar); color: var(--text-sidebar); border-right: 1px solid var(--border-sidebar)"
  >
    <div class="mb-10 flex items-start justify-between gap-2">
      <div>
        <p class="text-lg uppercase m-0" style="color: var(--text-sidebar-muted)">Smart University</p>
        <h1 class="text-lg font-bold mt-1 mb-0">Campus Service</h1>
        <p class="text-xs m-0 mt-1" style="color: var(--text-sidebar-muted)">Queue &amp; Appointment Planner</p>
      </div>

      <button
        type="button"
        class="md:hidden min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg border cursor-pointer"
        style="border-color: var(--border-sidebar); background-color: transparent; color: var(--text-sidebar)"
        aria-label="Close navigation menu"
        @click="emit('close')"
      >
        &times;
      </button>
    </div>

    <nav aria-label="Main" class="space-y-2">
      <RouterLink
        v-for="item in navItems"
        :key="item.path"
        :to="item.path"
        class="flex items-center min-h-[44px] px-4 py-3 rounded-lg text-sm font-medium no-underline transition-colors"
        :style="
          isActive(item.path)
            ? {
                backgroundColor: 'var(--bg-sidebar-active)',
                color: 'var(--text-sidebar-active)',
                fontWeight: '700',
              }
            : {
                color: 'var(--text-sidebar)',
              }
        "
        :aria-current="isActive(item.path) ? 'page' : undefined"
        @click="emit('close')"
      >
        {{ item.name }}
      </RouterLink>
    </nav>
  </aside>
</template>
