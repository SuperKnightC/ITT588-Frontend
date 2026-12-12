<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { useRoute, RouterLink } from 'vue-router'
import { usePlannerStore } from './stores/plannerStore.js'
import { SIMULATION_DATE_LABEL } from './data/seedData.js'

const route = useRoute()
const {
  state,
  DEMO_USERS,
  setSelectedUser,
  toggleTheme,
  resetDemo,
  retryLoadStorage,
} = usePlannerStore()

const mobileNavOpen = ref(false)
const showResetDialog = ref(false)
const resetTriggerRef = ref(null)

const navItems = [
  { to: '/home', label: 'Home', icon: 'home' },
  { to: '/services', label: 'Service Directory', icon: 'grid' },
  { to: '/my-appointments', label: 'My Appointments', icon: 'calendar' },
  { to: '/queue-summary', label: 'Queue & Summary', icon: 'queue' },
  { to: '/about-help', label: 'About & Help', icon: 'heart' },
]

function onUserChange(event) {
  setSelectedUser(event.target.value)
}

function closeMobileNav() {
  mobileNavOpen.value = false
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
  if (e.key === 'Escape') {
    if (showResetDialog.value) {
      closeResetConfirm()
    } else if (mobileNavOpen.value) {
      mobileNavOpen.value = false
    }
  }
}

onMounted(() => window.addEventListener('keydown', onGlobalKeydown))
onUnmounted(() => window.removeEventListener('keydown', onGlobalKeydown))
</script>

<template>
  <a href="#main-content" class="skip-link">Skip to main content</a>

  <div class="min-h-screen flex flex-col md:flex-row" style="background-color: var(--bg-canvas); color: var(--text-primary)">
    <!-- Mobile backdrop -->
    <div
      v-if="mobileNavOpen"
      class="fixed inset-0 z-30 bg-black/50 md:hidden"
      aria-hidden="true"
      @click="closeMobileNav"
    />

    <!-- Left Navigation Sidebar -->
    <aside
      aria-label="Primary navigation"
      :class="[
        'fixed inset-y-0 left-0 z-40 w-64 shrink-0 flex flex-col justify-between transition-transform duration-200 md:static md:translate-x-0',
        mobileNavOpen ? 'translate-x-0' : '-translate-x-full',
      ]"
      style="background-color: var(--bg-sidebar); color: var(--text-sidebar); border-right: 1px solid var(--border-sidebar)"
    >
      <div class="p-5 space-y-6">
        <!-- Brand Header -->
        <div class="space-y-4 pb-4" style="border-bottom: 1px solid var(--border-sidebar)">
          <div class="flex items-center justify-between gap-2">
            <div class="flex items-center gap-3">
              <div
                class="w-10 h-10 rounded-lg flex items-center justify-center shrink-0 border"
                style="border-color: var(--border-sidebar); background-color: rgba(255, 255, 255, 0.06)"
                aria-hidden="true"
              >
                <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                  <path d="M3 21h18M5 21V8l7-4 7 4v13M9 21v-5a3 3 0 0 1 6 0v5" stroke-linecap="round" stroke-linejoin="round" />
                </svg>
              </div>
              <div class="leading-tight">
                <div class="text-xs font-bold tracking-widest uppercase">SMART</div>
                <div class="text-[10px] tracking-widest uppercase" style="color: var(--text-sidebar-muted)">
                  UNIVERSITY
                </div>
              </div>
            </div>
            <button
              type="button"
              class="md:hidden min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg"
              aria-label="Close navigation menu"
              @click="closeMobileNav"
            >
              <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M6 18L18 6M6 6l12 12" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
            </button>
          </div>

          <div>
            <p class="text-base font-semibold leading-snug">Campus Service</p>
            <p class="text-xs mt-0.5" style="color: var(--text-sidebar-muted)">
              Queue &amp; Appointment Planner
            </p>
          </div>
        </div>

        <!-- Nav Links -->
        <nav aria-label="Portal views">
          <ul class="space-y-1.5 list-none p-0 m-0">
            <li v-for="item in navItems" :key="item.to">
              <RouterLink
                :to="item.to"
                class="flex items-center gap-3 px-3.5 py-2.5 min-h-[44px] rounded-lg text-sm font-medium no-underline transition-colors"
                :style="
                  route.path === item.to
                    ? {
                        backgroundColor: 'var(--bg-sidebar-active)',
                        color: 'var(--text-sidebar-active)',
                        fontWeight: '600',
                      }
                    : {
                        color: 'var(--text-sidebar)',
                      }
                "
                :aria-current="route.path === item.to ? 'page' : undefined"
                @click="closeMobileNav"
              >
                <!-- Home Icon -->
                <svg v-if="item.icon === 'home'" class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true">
                  <path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1v-9.5Z" stroke-linecap="round" stroke-linejoin="round" />
                </svg>
                <!-- Grid Icon -->
                <svg v-else-if="item.icon === 'grid'" class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true">
                  <rect x="3" y="3" width="7" height="7" rx="1.5" />
                  <rect x="14" y="3" width="7" height="7" rx="1.5" />
                  <rect x="3" y="14" width="7" height="7" rx="1.5" />
                  <rect x="14" y="14" width="7" height="7" rx="1.5" />
                </svg>
                <!-- Calendar Icon -->
                <svg v-else-if="item.icon === 'calendar'" class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true">
                  <rect x="3" y="5" width="18" height="16" rx="2" />
                  <path d="M16 3v4M8 3v4M3 10h18" stroke-linecap="round" />
                </svg>
                <!-- Queue List Icon -->
                <svg v-else-if="item.icon === 'queue'" class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true">
                  <path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" stroke-linecap="round" stroke-linejoin="round" />
                </svg>
                <!-- Heart / Help Icon -->
                <svg v-else class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true">
                  <path d="M12 20.5s-7-4.5-9-9a5.25 5.25 0 0 1 9-4.5 5.25 5.25 0 0 1 9 4.5c-2 4.5-9 9-9 9Z" stroke-linecap="round" stroke-linejoin="round" />
                </svg>
                <span>{{ item.label }}</span>
              </RouterLink>
            </li>
          </ul>
        </nav>
      </div>

      <!-- Sidebar Footer: Theme Control & Simulation Info -->
      <div class="p-5 space-y-3 text-xs" style="border-top: 1px solid var(--border-sidebar)">
        <div class="flex items-center justify-between gap-2">
          <span style="color: var(--text-sidebar-muted)">Theme</span>
          <button
            type="button"
            class="px-3 py-1.5 min-h-[36px] rounded-md text-xs font-semibold border cursor-pointer"
            style="border-color: var(--border-sidebar); background-color: rgba(255,255,255,0.08); color: var(--text-sidebar)"
            :aria-pressed="state.theme === 'high-contrast'"
            @click="toggleTheme"
          >
            {{ state.theme === 'light' ? 'High Contrast' : 'Light Theme' }}
          </button>
        </div>
        <p class="m-0 leading-relaxed" style="color: var(--text-sidebar-muted)">
          Local simulation date: <strong style="color: var(--text-sidebar)">{{ SIMULATION_DATE_LABEL }}</strong>
        </p>
      </div>
    </aside>

    <!-- Main Right Shell -->
    <div class="flex-1 min-w-0 flex flex-col">
      <!-- Top Header Bar -->
      <header
        class="px-4 sm:px-8 py-3.5 flex flex-wrap items-center justify-between gap-3"
        style="background-color: var(--bg-surface); border-bottom: 1px solid var(--border-color)"
      >
        <div class="flex items-center gap-3 min-w-0">
          <button
            type="button"
            class="md:hidden btn-secondary px-2.5 min-w-[44px]"
            aria-label="Open navigation menu"
            @click="mobileNavOpen = true"
          >
            <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <path d="M4 6h16M4 12h16M4 18h16" stroke-linecap="round" />
            </svg>
          </button>

          <nav aria-label="Breadcrumb" class="flex items-center gap-2 text-sm truncate">
            <span style="color: var(--text-muted)">Student portal</span>
            <span aria-hidden="true" style="color: var(--text-muted)">&rsaquo;</span>
            <span class="font-semibold truncate" style="color: var(--text-primary)">
              {{ route.meta?.breadcrumb || 'My Appointments' }}
            </span>
          </nav>
        </div>

        <div class="flex items-center gap-2.5 sm:gap-3">
          <label for="demo-user-select" class="text-sm hidden sm:inline" style="color: var(--text-muted)">
            Hello,
          </label>
          <select
            id="demo-user-select"
            aria-label="Select demo user"
            :value="state.selectedUserId"
            class="min-h-[40px] px-3 py-1.5 rounded-lg text-sm font-semibold border cursor-pointer"
            style="
              background-color: var(--bg-surface);
              color: var(--text-primary);
              border-color: var(--border-strong);
            "
            @change="onUserChange"
          >
            <option v-for="user in DEMO_USERS" :key="user" :value="user">
              {{ user }}
            </option>
          </select>

          <button
            type="button"
            class="min-w-[40px] min-h-[40px] rounded-full flex items-center justify-center border"
            style="background-color: var(--bg-surface-muted); border-color: var(--border-color); color: var(--text-secondary)"
            :title="`Current user: ${state.selectedUserId} · Toggle theme`"
            :aria-label="`Toggle colour theme (current: ${state.theme})`"
            @click="toggleTheme"
          >
            <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true">
              <circle cx="12" cy="8" r="4" />
              <path d="M4 20c1.5-3.5 4.5-5 8-5s6.5 1.5 8 5" stroke-linecap="round" />
            </svg>
          </button>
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

      <!-- Main Route View -->
      <main id="main-content" tabindex="-1" class="flex-1 px-4 sm:px-8 py-6">
        <RouterView />
      </main>
    </div>
  </div>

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
