<script setup>
import Sidebar from "./components/Sidebar.vue";
import Header from "./components/Header.vue";
</script>

<template>
  <div class="app-layout">
    <Sidebar />

    <div class="main-content">
      <Header />

      <a class="skip" href="#main">Skip to content</a>

      <main id="main">
import { computed, ref, onMounted, onUnmounted } from 'vue'
import { useRoute } from 'vue-router'
import Sidebar from './components/Sidebar.vue'
import { usePlannerStore } from './stores/plannerStore.js'

const route = useRoute()
const {
  state,
  DEMO_USERS,
  setSelectedUser,
  toggleTheme,
  resetDemo,
  retryLoadStorage,
} = usePlannerStore()

const showResetDialog = ref(false)
const resetTriggerRef = ref(null)

const currentPageTitle = computed(() => {
  if (route.path.startsWith('/services')) return 'Service Directory'
  if (route.path.startsWith('/appointments')) return 'My Appointments'
  if (route.path.startsWith('/queue')) return 'Queue & Summary'
  if (route.path.startsWith('/help')) return 'About & Help'
  return 'Home'
})

function onUserChange(event) {
  setSelectedUser(event.target.value)
}

function openResetConfirm() {
  showResetDialog.value = true
}

function closeResetConfirm() {
  showResetDialog.value = false
  resetTriggerRef.value?.focus()
}

function confirmReset() {
  resetDemo()
  showResetDialog.value = false
  resetTriggerRef.value?.focus()
}

function onGlobalKeydown(e) {
  if (e.key === 'Escape' && showResetDialog.value) {
    closeResetConfirm()
  }
}

onMounted(() => window.addEventListener('keydown', onGlobalKeydown))
onUnmounted(() => window.removeEventListener('keydown', onGlobalKeydown))
</script>

<template>
  <a href="#main" class="skip-link">Skip to main content</a>

  <div class="flex min-h-screen" style="background-color: var(--bg-canvas); color: var(--text-primary)">
    <Sidebar />

    <div class="flex-1 min-w-0 flex flex-col">
      <header
        class="min-h-14 px-4 sm:px-8 py-2.5 flex flex-wrap items-center justify-between gap-3 text-sm"
        style="background-color: var(--bg-surface); border-bottom: 1px solid var(--border-color)"
      >
        <div class="flex items-center gap-1.5">
          <span style="color: var(--text-muted)">Student portal &gt;</span>
          <span class="font-bold" style="color: var(--text-primary)">{{ currentPageTitle }}</span>
        </div>

        <div class="flex items-center gap-2.5">
          <button
            type="button"
            class="px-3 py-1.5 min-h-[38px] rounded-lg text-xs font-semibold border cursor-pointer"
            style="background-color: var(--bg-surface-muted); color: var(--text-primary); border-color: var(--border-strong)"
            :aria-pressed="state.theme === 'high-contrast'"
            :aria-label="`Toggle colour theme (current: ${state.theme})`"
            @click="toggleTheme"
          >
            {{ state.theme === 'light' ? 'High Contrast' : 'Light Theme' }}
          </button>

          <label for="demo-user-select" class="text-sm hidden sm:inline" style="color: var(--text-muted)">
            Hello,
          </label>
          <select
            id="demo-user-select"
            aria-label="Select demo user"
            :value="state.selectedUserId"
            class="min-h-[38px] px-3 py-1 rounded-lg text-sm font-semibold border cursor-pointer"
            style="background-color: var(--bg-surface); color: var(--text-primary); border-color: var(--border-strong)"
            @change="onUserChange"
          >
            <option v-for="user in DEMO_USERS" :key="user" :value="user">
              {{ user }}
            </option>
          </select>

          <div
            class="w-9 h-9 rounded-full flex items-center justify-center border shrink-0"
            style="background-color: var(--bg-surface-muted); border-color: var(--border-color); color: var(--text-secondary)"
            :title="`Current demo user: ${state.selectedUserId}`"
            aria-hidden="true"
          >
            <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9">
              <circle cx="12" cy="8" r="4" />
              <path d="M4 20c1.5-3.5 4.5-5 8-5s6.5 1.5 8 5" stroke-linecap="round" />
            </svg>
          </div>
        </div>
      </header>

      <!-- Storage Error / Recovery Banners (F07) -->
      <div v-if="state.malformedError || state.storageWarning" class="px-4 sm:px-8 pt-4 space-y-2">
        <div
          v-if="state.malformedError"
          role="alert"
          class="app-card p-4 flex flex-wrap items-center justify-between gap-3"
          style="border-color: var(--status-cancelled-border); background-color: var(--status-cancelled-bg); color: var(--status-cancelled-text)"
        >
          <div class="text-sm font-medium">
            <strong>Storage Recovery Needed:</strong> {{ state.malformedError }}
          </div>
          <div class="flex flex-wrap gap-2">
            <button type="button" class="btn-secondary" @click="retryLoadStorage">
              Retry Load
            </button>
            <button ref="resetTriggerRef" type="button" class="btn-primary" @click="openResetConfirm">
              Reset Demo
            </button>
          </div>
        </div>

        <div
          v-if="state.storageWarning"
          role="status"
          class="app-card p-3.5 text-sm font-medium"
          style="border-color: var(--status-checkedin-border); background-color: var(--status-checkedin-bg); color: var(--status-checkedin-text)"
        >
          {{ state.storageWarning }}
        </div>
      </div>

      <main id="main" tabindex="-1" class="flex-1 p-4 sm:p-8">
        <RouterView />
      </main>
    </div>
  </div>
</template>

<style>
.app-layout {
  display: flex;
  min-height: 100vh;
}

.main-content {
  flex: 1;
  min-width: 0;
}
</style>

  <!-- Confirmed Reset Demo Modal -->
  <div
    v-if="showResetDialog"
    class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50"
    role="dialog"
    aria-modal="true"
    aria-labelledby="global-reset-title"
  >
    <div class="app-card w-full max-w-md p-6 space-y-4">
      <h2 id="global-reset-title" class="text-lg font-bold" style="color: var(--text-primary)">
        Confirm Reset Demo?
      </h2>
      <p class="text-sm" style="color: var(--text-secondary)">
        This clears all appointments in local storage for this app, resets North and South ticket sequences to 1, and switches back to DEMO01 and the light theme.
      </p>
      <div class="flex flex-wrap justify-end gap-2">
        <button type="button" class="btn-secondary" @click="closeResetConfirm">Cancel</button>
        <button type="button" class="btn-primary" @click="confirmReset">Confirm Reset</button>
      </div>
    </div>
  </div>
</template>
