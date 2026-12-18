<script setup>
import { ref, computed, watch, nextTick, onMounted, onUnmounted } from 'vue'
import { useRoute, RouterLink } from 'vue-router'
import { usePlannerStore, SIMULATION_DATE_LABEL } from '../stores/plannerStore.js'

const route = useRoute()
const {
  state,
  SERVICES,
  selectedUserAppointments,
  selectedUserCounts,
  lastBookedAppointment,
  getOfficeById,
  getSlotsForService,
  getSlotOccupancy,
  findUserActiveServiceAppointment,
  findOverlappingAppointment,
  clearLastBooked,
  bookSlot,
  rescheduleAppointment,
  checkInAppointment,
  cancelAppointment,
} = usePlannerStore()

const activeFilter = ref('All')
const feedback = ref(null) // { type: 'success' | 'error' | 'info', message: string }
const expandedChecklists = ref({})

// Reschedule modal state
const rescheduleTarget = ref(null)
const rescheduleSelectedSlotId = ref('')
const rescheduleError = ref('')
const rescheduleTriggerEl = ref(null)

// Cancel modal state
const cancelTarget = ref(null)
const cancelTriggerEl = ref(null)

// Quick Book modal state
const bookModalOpen = ref(false)
const bookServiceId = ref(SERVICES[0]?.id ?? 'S001')
const bookSlotId = ref('')
const bookError = ref('')
const bookTriggerEl = ref(null)

const filterOptions = computed(() => [
  { key: 'All', label: 'All', count: selectedUserCounts.value.total },
  { key: 'Active', label: 'Active', count: selectedUserCounts.value.active },
  { key: 'Booked', label: 'Booked', count: selectedUserCounts.value.booked },
  { key: 'Checked In', label: 'Checked In', count: selectedUserCounts.value.checkedIn },
  { key: 'Completed', label: 'Completed', count: selectedUserCounts.value.completed },
  { key: 'Cancelled', label: 'Cancelled', count: selectedUserCounts.value.cancelled },
])

const filteredAppointments = computed(() => {
  const list = selectedUserAppointments.value
  if (activeFilter.value === 'All') return list
  if (activeFilter.value === 'Active') {
    return list.filter((a) => a.status === 'Booked' || a.status === 'Checked In')
  }
  return list.filter((a) => a.status === activeFilter.value)
})

// Support route query ?booked=<appointmentId> or ?confirmed=<appointmentId> from Service & Slot Details
const confirmedBannerAppointment = computed(() => {
  const queryId = route.query.booked || route.query.confirmed
  if (typeof queryId === 'string' && queryId) {
    const found = selectedUserAppointments.value.find((a) => a.id === queryId)
    if (found) return found
  }
  return lastBookedAppointment.value
})

const rescheduleSlots = computed(() => {
  if (!rescheduleTarget.value) return []
  const appt = rescheduleTarget.value
  return getSlotsForService(appt.service.id).map((slot) => {
    const isCurrent = slot.id === appt.slotId
    const { remaining } = getSlotOccupancy(slot.id)
    const conflict = !isCurrent
      ? findOverlappingAppointment(appt.userId, slot, appt.id)
      : null
    let reason = ''
    let selectable = true
    if (isCurrent) {
      selectable = false
      reason = 'Current slot'
    } else if (remaining <= 0) {
      selectable = false
      reason = 'Full (0 places left)'
    } else if (conflict) {
      selectable = false
      reason = `Overlaps with ${conflict.service?.title ?? 'another appointment'} (${conflict.slot.startTime}–${conflict.slot.endTime})`
    }
    return {
      ...slot,
      isCurrent,
      remaining,
      conflict,
      selectable,
      reason,
    }
  })
})

const quickBookSlots = computed(() => {
  const slots = getSlotsForService(bookServiceId.value)
  const existingServiceAppt = findUserActiveServiceAppointment(
    state.selectedUserId,
    bookServiceId.value,
  )
  return slots.map((slot) => {
    const { remaining } = getSlotOccupancy(slot.id)
    const conflict = findOverlappingAppointment(state.selectedUserId, slot)
    let statusLabel = 'Available (1 place)'
    let selectable = true
    if (existingServiceAppt) {
      selectable = false
      statusLabel = `Already ${existingServiceAppt.status} for this service`
    } else if (remaining <= 0) {
      selectable = false
      statusLabel = 'Full (0 places left)'
    } else if (conflict) {
      selectable = false
      statusLabel = `Conflict: ${conflict.service?.title ?? 'existing booking'} (${conflict.slot.startTime}–${conflict.slot.endTime})`
    }
    return {
      ...slot,
      remaining,
      conflict,
      selectable,
      statusLabel,
    }
  })
})

watch(
  () => state.selectedUserId,
  (newUser) => {
    rescheduleTarget.value = null
    cancelTarget.value = null
    bookModalOpen.value = false
    feedback.value = {
      type: 'info',
      message: `Switched demo user to ${newUser}. Showing appointments for ${newUser}.`,
    }
  },
)

watch(bookServiceId, () => {
  bookError.value = ''
  const firstOpen = quickBookSlots.value.find((s) => s.selectable)
  bookSlotId.value = firstOpen ? firstOpen.id : quickBookSlots.value[0]?.id ?? ''
})

function toggleChecklist(appointmentId) {
  expandedChecklists.value[appointmentId] = !expandedChecklists.value[appointmentId]
}

function getStatusBadgeStyle(status) {
  if (status === 'Booked') {
    return {
      backgroundColor: 'var(--status-booked-bg)',
      color: 'var(--status-booked-text)',
      borderColor: 'var(--status-booked-border)',
    }
  }
  if (status === 'Checked In') {
    return {
      backgroundColor: 'var(--status-checkedin-bg)',
      color: 'var(--status-checkedin-text)',
      borderColor: 'var(--status-checkedin-border)',
    }
  }
  if (status === 'Completed') {
    return {
      backgroundColor: 'var(--status-completed-bg)',
      color: 'var(--status-completed-text)',
      borderColor: 'var(--status-completed-border)',
    }
  }
  return {
    backgroundColor: 'var(--status-cancelled-bg)',
    color: 'var(--status-cancelled-text)',
    borderColor: 'var(--status-cancelled-border)',
  }
}

function handleCheckIn(appt) {
  const result = checkInAppointment(appt.id)
  feedback.value = {
    type: result.ok ? 'success' : 'error',
    message: result.message,
  }
}

async function openRescheduleModal(appt, event) {
  rescheduleTriggerEl.value = event?.currentTarget ?? null
  rescheduleTarget.value = appt
  rescheduleError.value = ''
  const firstValid = rescheduleSlots.value.find((s) => s.selectable)
  rescheduleSelectedSlotId.value = firstValid ? firstValid.id : ''
  await nextTick()
  document.getElementById('reschedule-dialog-close')?.focus()
}

function closeRescheduleModal() {
  rescheduleTarget.value = null
  rescheduleError.value = ''
  rescheduleTriggerEl.value?.focus()
}

function submitReschedule() {
  if (!rescheduleTarget.value) return
  if (!rescheduleSelectedSlotId.value) {
    rescheduleError.value = 'Please choose an available alternative slot before confirming.'
    return
  }
  const result = rescheduleAppointment(rescheduleTarget.value.id, rescheduleSelectedSlotId.value)
  if (!result.ok) {
    rescheduleError.value = result.message
    return
  }
  feedback.value = {
    type: 'success',
    message: result.message,
  }
  rescheduleTarget.value = null
  rescheduleError.value = ''
  rescheduleTriggerEl.value?.focus()
}

async function openCancelModal(appt, event) {
  cancelTriggerEl.value = event?.currentTarget ?? null
  cancelTarget.value = appt
  await nextTick()
  document.getElementById('cancel-dialog-keep')?.focus()
}

function closeCancelModal() {
  cancelTarget.value = null
  cancelTriggerEl.value?.focus()
}

function submitCancel() {
  if (!cancelTarget.value) return
  const result = cancelAppointment(cancelTarget.value.id)
  feedback.value = {
    type: result.ok ? 'success' : 'error',
    message: result.message,
  }
  cancelTarget.value = null
  cancelTriggerEl.value?.focus()
}

async function openQuickBookModal(event) {
  bookTriggerEl.value = event?.currentTarget ?? null
  bookError.value = ''
  const firstOpen = quickBookSlots.value.find((s) => s.selectable)
  bookSlotId.value = firstOpen ? firstOpen.id : quickBookSlots.value[0]?.id ?? ''
  bookModalOpen.value = true
  await nextTick()
  document.getElementById('quickbook-service-select')?.focus()
}

function closeQuickBookModal() {
  bookModalOpen.value = false
  bookError.value = ''
  bookTriggerEl.value?.focus()
}

function submitQuickBook() {
  if (!bookSlotId.value) {
    bookError.value = 'Please select a slot to book.'
    return
  }
  const result = bookSlot(bookSlotId.value)
  if (!result.ok) {
    bookError.value = result.message
    return
  }
  feedback.value = {
    type: 'success',
    message: result.message,
  }
  bookModalOpen.value = false
  bookError.value = ''
  bookTriggerEl.value?.focus()
}

function handleEscape(e) {
  if (e.key !== 'Escape') return
  if (rescheduleTarget.value) {
    e.stopPropagation()
    closeRescheduleModal()
  } else if (cancelTarget.value) {
    e.stopPropagation()
    closeCancelModal()
  } else if (bookModalOpen.value) {
    e.stopPropagation()
    closeQuickBookModal()
  }
}

onMounted(() => window.addEventListener('keydown', handleEscape))
onUnmounted(() => window.removeEventListener('keydown', handleEscape))
</script>

<template>
  <div class="w-full space-y-6">
    <!-- Hero / Page Header Banner (matches screenshot soft blue-slate banner) -->
    <section
      aria-labelledby="my-appointments-heading"
      class="rounded-xl p-5 sm:p-7 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 border"
      style="background-color: var(--bg-banner); border-color: var(--border-color)"
    >
      <div class="space-y-1.5">
        <div class="flex flex-wrap items-center gap-2">
          <h1 id="my-appointments-heading" class="text-xl sm:text-2xl font-bold m-0" style="color: var(--text-primary)">
            My Appointments
          </h1>
          <span
            class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border"
            style="background-color: var(--bg-surface); color: var(--text-primary); border-color: var(--border-strong)"
          >
            {{ state.selectedUserId }}
          </span>
        </div>
        <p class="text-sm m-0" style="color: var(--text-secondary)">
          Manage your bookings for <strong>{{ SIMULATION_DATE_LABEL }}</strong>: confirm new bookings, check in for a queue ticket, reschedule to an open slot, or cancel.
        </p>
      </div>

      <div class="flex flex-wrap items-center gap-2.5 shrink-0">
        <button
          type="button"
          class="btn-primary"
          @click="openQuickBookModal($event)"
        >
          <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true">
            <path d="M12 5v14M5 12h14" stroke-linecap="round" />
          </svg>
          <span>Book Slot</span>
        </button>
        <RouterLink to="/services" class="btn-secondary no-underline">
          <span>Explore Services</span>
          <span aria-hidden="true">&rarr;</span>
        </RouterLink>
      </div>
    </section>

    <!-- Book Confirmation Card (F04 / Section 2) -->
    <section
      v-if="confirmedBannerAppointment"
      aria-labelledby="book-confirmation-heading"
      role="status"
      class="app-card p-5 space-y-3"
      style="border-left: 4px solid var(--btn-primary-bg)"
    >
      <div class="flex flex-wrap items-start justify-between gap-3">
        <div class="flex items-start gap-3">
          <div
            class="w-9 h-9 rounded-lg flex items-center justify-center shrink-0 border"
            style="background-color: var(--status-completed-bg); color: var(--status-completed-text); border-color: var(--status-completed-border)"
            aria-hidden="true"
          >
            <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
              <path d="M20 6 9 17l-5-5" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </div>
          <div>
            <h2 id="book-confirmation-heading" class="text-base font-bold m-0" style="color: var(--text-primary)">
              Booking Confirmed ({{ confirmedBannerAppointment.id }})
            </h2>
            <p class="text-sm m-0 mt-0.5" style="color: var(--text-secondary)">
              <strong>{{ confirmedBannerAppointment.service?.title }}</strong> &middot;
              {{ confirmedBannerAppointment.office?.name }} &middot;
              {{ SIMULATION_DATE_LABEL }} &middot;
              <strong>{{ confirmedBannerAppointment.slot?.startTime }}&ndash;{{ confirmedBannerAppointment.slot?.endTime }}</strong>
              for <strong>{{ confirmedBannerAppointment.userId }}</strong>
            </p>
          </div>
        </div>

        <div class="flex flex-wrap items-center gap-2">
          <button
            v-if="confirmedBannerAppointment.status === 'Booked'"
            type="button"
            class="btn-primary"
            @click="handleCheckIn(confirmedBannerAppointment)"
          >
            Check In Now
          </button>
          <button
            type="button"
            class="btn-secondary"
            aria-label="Dismiss booking confirmation"
            @click="clearLastBooked"
          >
            Dismiss
          </button>
        </div>
      </div>
    </section>

    <!-- Accessible Action Feedback Region -->
    <div
      v-if="feedback"
      role="status"
      aria-live="polite"
      class="app-card p-4 flex items-start justify-between gap-3 text-sm font-medium"
      :style="
        feedback.type === 'error'
          ? {
              backgroundColor: 'var(--status-cancelled-bg)',
              color: 'var(--status-cancelled-text)',
              borderColor: 'var(--status-cancelled-border)',
            }
          : feedback.type === 'success'
            ? {
                backgroundColor: 'var(--status-completed-bg)',
                color: 'var(--status-completed-text)',
                borderColor: 'var(--status-completed-border)',
              }
            : {
                backgroundColor: 'var(--status-booked-bg)',
                color: 'var(--status-booked-text)',
                borderColor: 'var(--status-booked-border)',
              }
      "
    >
      <div class="flex items-start gap-2.5">
        <svg v-if="feedback.type === 'error'" class="w-5 h-5 shrink-0 mt-0.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
          <circle cx="12" cy="12" r="9" />
          <path d="M12 8v5M12 16h.01" stroke-linecap="round" />
        </svg>
        <svg v-else-if="feedback.type === 'success'" class="w-5 h-5 shrink-0 mt-0.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
          <circle cx="12" cy="12" r="9" />
          <path d="m8.5 12.5 2.5 2.5 4.5-5" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
        <svg v-else class="w-5 h-5 shrink-0 mt-0.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
          <circle cx="12" cy="12" r="9" />
          <path d="M12 11v5M12 8h.01" stroke-linecap="round" />
        </svg>
        <span>{{ feedback.message }}</span>
      </div>
      <button
        type="button"
        class="px-2 py-1 rounded text-xs font-semibold border cursor-pointer shrink-0"
        style="background-color: var(--bg-surface); color: var(--text-primary); border-color: var(--border-strong)"
        aria-label="Close message"
        @click="feedback = null"
      >
        Close
      </button>
    </div>

    <!-- Summary Metric Cards (matches screenshot dashboard cards) -->
    <section aria-labelledby="summary-heading" class="space-y-3">
      <h2 id="summary-heading" class="text-base font-semibold m-0" style="color: var(--text-primary)">
        Appointment Overview
      </h2>

      <div class="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div class="app-card p-5 flex items-start justify-between gap-3">
          <div class="min-w-0">
            <p class="text-xs font-medium m-0" style="color: var(--text-muted)">Selected Demo User</p>
            <p class="text-2xl sm:text-3xl font-bold mt-2 mb-1" style="color: var(--text-primary)">
              {{ state.selectedUserId }}
            </p>
            <p class="text-xs m-0" style="color: var(--text-muted)">
              {{ selectedUserCounts.total }} total record(s)
            </p>
          </div>
          <div
            class="w-10 h-10 rounded-lg flex items-center justify-center border shrink-0"
            style="background-color: var(--bg-surface-muted); border-color: var(--border-color); color: var(--text-secondary)"
            aria-hidden="true"
          >
            <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
              <circle cx="12" cy="8" r="4" />
              <path d="M5 20c1.4-3.2 4-4.5 7-4.5s5.6 1.3 7 4.5" stroke-linecap="round" />
            </svg>
          </div>
        </div>

        <div class="app-card p-5 flex items-start justify-between gap-3">
          <div class="min-w-0">
            <p class="text-xs font-medium m-0" style="color: var(--text-muted)">Active Appointments</p>
            <p class="text-2xl sm:text-3xl font-bold mt-2 mb-1" style="color: var(--text-primary)">
              {{ selectedUserCounts.active }}
            </p>
            <p class="text-xs m-0" style="color: var(--text-muted)">
              {{ selectedUserCounts.checkedIn }} in queue &middot; {{ selectedUserCounts.booked }} booked
            </p>
          </div>
          <div
            class="w-10 h-10 rounded-lg flex items-center justify-center border shrink-0"
            style="background-color: var(--bg-surface-muted); border-color: var(--border-color); color: var(--text-secondary)"
            aria-hidden="true"
          >
            <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
              <rect x="3" y="5" width="18" height="16" rx="2" />
              <path d="M16 3v4M8 3v4M3 10h18" stroke-linecap="round" />
            </svg>
          </div>
        </div>

        <div class="app-card p-5 flex items-start justify-between gap-3">
          <div class="min-w-0">
            <p class="text-xs font-medium m-0" style="color: var(--text-muted)">Completed Appointments</p>
            <p class="text-2xl sm:text-3xl font-bold mt-2 mb-1" style="color: var(--text-primary)">
              {{ selectedUserCounts.completed }}
            </p>
            <p class="text-xs m-0" style="color: var(--text-muted)">
              {{ selectedUserCounts.cancelled }} cancelled
            </p>
          </div>
          <div
            class="w-10 h-10 rounded-lg flex items-center justify-center border shrink-0"
            style="background-color: var(--bg-surface-muted); border-color: var(--border-color); color: var(--text-secondary)"
            aria-hidden="true"
          >
            <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
              <circle cx="12" cy="12" r="9" />
              <path d="m8.5 12.5 2.5 2.5 4.5-5" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </div>
        </div>
      </div>
    </section>

    <!-- Appointments List Section -->
    <section aria-labelledby="records-heading" class="space-y-4">
      <div class="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
        <h2 id="records-heading" class="text-base font-semibold m-0" style="color: var(--text-primary)">
          {{ state.selectedUserId }} Appointment Records
        </h2>

        <!-- Status Filter Buttons -->
        <div role="group" aria-label="Filter appointments by status" class="flex flex-wrap gap-1.5">
          <button
            v-for="tab in filterOptions"
            :key="tab.key"
            type="button"
            :aria-pressed="activeFilter === tab.key"
            class="min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer transition-colors"
            :style="
              activeFilter === tab.key
                ? {
                    backgroundColor: 'var(--btn-primary-bg)',
                    color: 'var(--btn-primary-text)',
                    borderColor: 'var(--btn-primary-bg)',
                  }
                : {
                    backgroundColor: 'var(--bg-surface)',
                    color: 'var(--text-secondary)',
                    borderColor: 'var(--border-color)',
                  }
            "
            @click="activeFilter = tab.key"
          >
            {{ tab.label }} ({{ tab.count }})
          </button>
        </div>
      </div>

      <!-- Empty State -->
      <div v-if="filteredAppointments.length === 0" class="app-card p-8 text-center space-y-3">
        <div
          class="w-12 h-12 rounded-xl mx-auto flex items-center justify-center border"
          style="background-color: var(--bg-surface-muted); border-color: var(--border-color); color: var(--text-muted)"
          aria-hidden="true"
        >
          <svg class="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
            <rect x="3" y="5" width="18" height="16" rx="2" />
            <path d="M16 3v4M8 3v4M3 10h18" stroke-linecap="round" />
          </svg>
        </div>
        <h3 class="text-base font-semibold m-0" style="color: var(--text-primary)">
          No {{ activeFilter === 'All' ? '' : activeFilter.toLowerCase() + ' ' }}appointments for {{ state.selectedUserId }}
        </h3>
        <p class="text-sm max-w-md mx-auto m-0" style="color: var(--text-muted)">
          Book an available 20-minute campus service slot on {{ SIMULATION_DATE_LABEL }} to see your record, check in for a ticket, or manage rescheduling.
        </p>
        <div class="pt-2 flex flex-wrap justify-center gap-2.5">
          <button type="button" class="btn-primary" @click="openQuickBookModal($event)">
            Book a Slot
          </button>
          <button
            v-if="activeFilter !== 'All'"
            type="button"
            class="btn-secondary"
            @click="activeFilter = 'All'"
          >
            Show All Records
          </button>
        </div>
      </div>

      <!-- Appointment Cards -->
      <ul v-else class="space-y-4 list-none p-0 m-0">
        <li
          v-for="appt in filteredAppointments"
          :key="appt.id"
          class="app-card p-5 space-y-4"
        >
          <!-- Card Header Row -->
          <div class="flex flex-wrap items-start justify-between gap-3">
            <div class="flex flex-wrap sm:flex-nowrap items-start gap-3.5 flex-1 min-w-0">
              <!-- Ticket or Time Tile (matches N-003 tile in screenshot) -->
              <div
                class="min-w-[74px] px-3 py-2.5 rounded-lg text-center border shrink-0"
                style="background-color: var(--bg-surface-muted); border-color: var(--border-color)"
              >
                <div class="text-[10px] font-semibold uppercase tracking-wide" style="color: var(--text-muted)">
                  {{ appt.ticketNumber ? 'Ticket' : 'Slot' }}
                </div>
                <div class="text-base font-bold leading-tight mt-0.5" style="color: var(--text-primary)">
                  {{ appt.ticketNumber || appt.slot?.startTime }}
                </div>
              </div>

              <div class="min-w-0 space-y-1">
                <div class="flex flex-wrap items-center gap-2">
                  <h3 class="text-base font-bold m-0" style="color: var(--text-primary)">
                    {{ appt.service?.title ?? 'Unknown Service' }}
                  </h3>
                  <span
                    class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border"
                    style="background-color: var(--bg-surface-muted); color: var(--text-secondary); border-color: var(--border-color)"
                  >
                    {{ appt.service?.category }}
                  </span>
                </div>
                <p class="text-sm m-0" style="color: var(--text-secondary)">
                  {{ appt.office?.name }} &middot; {{ SIMULATION_DATE_LABEL }} &middot;
                  <strong>{{ appt.slot?.startTime }}&ndash;{{ appt.slot?.endTime }}</strong>
                </p>
              </div>
            </div>

            <!-- Status Pill (Icon + Text, never colour alone) -->
            <span
              class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border shrink-0"
              :style="getStatusBadgeStyle(appt.status)"
            >
              <svg v-if="appt.status === 'Booked'" class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true">
                <rect x="3" y="5" width="18" height="16" rx="2" />
                <path d="M3 10h18" />
              </svg>
              <svg v-else-if="appt.status === 'Checked In'" class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true">
                <circle cx="12" cy="12" r="9" />
                <path d="M12 7v5l3 2" stroke-linecap="round" />
              </svg>
              <svg v-else-if="appt.status === 'Completed'" class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true">
                <path d="M20 6 9 17l-5-5" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
              <svg v-else class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true">
                <path d="M6 18 18 6M6 6l12 12" stroke-linecap="round" />
              </svg>
              <span>{{ appt.status }}</span>
            </span>
          </div>

          <!-- Metadata Details Grid (Low Memory Load: Golden Rule 8) -->
          <dl class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs p-3.5 rounded-lg border m-0" style="background-color: var(--bg-canvas); border-color: var(--border-color)">
            <div>
              <dt class="font-medium" style="color: var(--text-muted)">Appointment ID</dt>
              <dd class="font-semibold m-0 mt-0.5" style="color: var(--text-primary)">{{ appt.id }}</dd>
            </div>
            <div>
              <dt class="font-medium" style="color: var(--text-muted)">Demo User</dt>
              <dd class="font-semibold m-0 mt-0.5" style="color: var(--text-primary)">{{ appt.userId }}</dd>
            </div>
            <div>
              <dt class="font-medium" style="color: var(--text-muted)">Queue Ticket</dt>
              <dd class="font-semibold m-0 mt-0.5" style="color: var(--text-primary)">
                {{ appt.ticketNumber ?? 'Not checked in' }}
              </dd>
            </div>
            <div>
              <dt class="font-medium" style="color: var(--text-muted)">Queue Position</dt>
              <dd class="font-semibold m-0 mt-0.5" style="color: var(--text-primary)">
                <template v-if="appt.queueInfo">
                  #{{ appt.queueInfo.position }} in {{ appt.office?.name }} ({{ appt.queueInfo.aheadCount }} ahead)
                </template>
                <template v-else-if="appt.status === 'Booked'">
                  Check in to join queue
                </template>
                <template v-else>
                  &mdash;
                </template>
              </dd>
            </div>
          </dl>

          <!-- Preparation Checklist Toggle -->
          <div v-if="appt.service?.checklist?.length">
            <button
              type="button"
              class="text-xs font-semibold inline-flex items-center gap-1.5 py-1 bg-transparent border-0 cursor-pointer"
              style="color: var(--text-primary)"
              :aria-expanded="Boolean(expandedChecklists[appt.id])"
              @click="toggleChecklist(appt.id)"
            >
              <span>{{ expandedChecklists[appt.id] ? 'Hide' : 'View' }} preparation checklist ({{ appt.service.checklist.length }})</span>
              <span aria-hidden="true">{{ expandedChecklists[appt.id] ? '▲' : '▼' }}</span>
            </button>
            <ul
              v-if="expandedChecklists[appt.id]"
              class="mt-2 pl-5 space-y-1 text-xs"
              style="color: var(--text-secondary)"
            >
              <li v-for="item in appt.service.checklist" :key="item">{{ item }}</li>
            </ul>
          </div>

          <!-- Action Controls (Strict Section 5 Transitions) -->
          <div
            class="pt-3 flex flex-wrap items-center justify-between gap-3"
            style="border-top: 1px solid var(--border-color)"
          >
            <div class="text-xs" style="color: var(--text-muted)">
              <span v-if="appt.status === 'Booked'">
                Ready for check-in, rescheduling, or cancellation.
              </span>
              <span v-else-if="appt.status === 'Checked In'">
                In {{ appt.office?.name }} queue. Rescheduling disabled after check-in.
              </span>
              <span v-else-if="appt.status === 'Completed'">
                Completed &mdash; read-only record (slot occupancy retained).
              </span>
              <span v-else>
                Cancelled &mdash; read-only record (slot place released).
              </span>
            </div>

            <div class="flex flex-wrap items-center gap-2">
              <template v-if="appt.status === 'Booked'">
                <button
                  type="button"
                  class="btn-primary"
                  @click="handleCheckIn(appt)"
                >
                  Check In
                </button>
                <button
                  type="button"
                  class="btn-secondary"
                  @click="openRescheduleModal(appt, $event)"
                >
                  Reschedule
                </button>
                <button
                  type="button"
                  class="btn-secondary"
                  style="color: var(--status-cancelled-text); border-color: var(--status-cancelled-border)"
                  @click="openCancelModal(appt, $event)"
                >
                  Cancel
                </button>
              </template>

              <template v-else-if="appt.status === 'Checked In'">
                <RouterLink to="/queue" class="btn-secondary no-underline">
                  View Queue &rarr;
                </RouterLink>
                <button
                  type="button"
                  class="btn-secondary"
                  style="color: var(--status-cancelled-text); border-color: var(--status-cancelled-border)"
                  @click="openCancelModal(appt, $event)"
                >
                  Cancel
                </button>
              </template>
            </div>
          </div>
        </li>
      </ul>
    </section>
  </div>

  <!-- Reschedule Dialog (F05) -->
  <div
    v-if="rescheduleTarget"
    class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50"
    role="dialog"
    aria-modal="true"
    aria-labelledby="reschedule-dialog-title"
  >
    <div class="app-card w-full max-w-lg p-6 space-y-4 max-h-[90vh] overflow-y-auto">
      <div class="flex items-start justify-between gap-3">
        <div>
          <h2 id="reschedule-dialog-title" class="text-lg font-bold m-0" style="color: var(--text-primary)">
            Reschedule Appointment ({{ rescheduleTarget.id }})
          </h2>
          <p class="text-xs m-0 mt-1" style="color: var(--text-secondary)">
            {{ rescheduleTarget.service?.title }} &middot; {{ rescheduleTarget.office?.name }} &middot; Current: {{ rescheduleTarget.slot?.startTime }}&ndash;{{ rescheduleTarget.slot?.endTime }}
          </p>
        </div>
        <button
          id="reschedule-dialog-close"
          type="button"
          class="btn-secondary px-3"
          aria-label="Close reschedule dialog"
          @click="closeRescheduleModal"
        >
          &times;
        </button>
      </div>

      <fieldset class="space-y-2 border-0 p-0 m-0">
        <legend class="text-sm font-semibold mb-2" style="color: var(--text-primary)">
          Select a new slot on {{ SIMULATION_DATE_LABEL }}:
        </legend>

        <label
          v-for="slot in rescheduleSlots"
          :key="slot.id"
          :for="`resched-${slot.id}`"
          class="flex items-center justify-between gap-3 p-3 rounded-lg border min-h-[48px]"
          :class="slot.selectable ? 'cursor-pointer' : 'opacity-70 cursor-not-allowed'"
          :style="
            rescheduleSelectedSlotId === slot.id
              ? {
                  backgroundColor: 'var(--bg-banner)',
                  borderColor: 'var(--btn-primary-bg)',
                }
              : {
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-color)',
                }
          "
        >
          <div class="flex items-center gap-3">
            <input
              :id="`resched-${slot.id}`"
              v-model="rescheduleSelectedSlotId"
              type="radio"
              name="reschedule-slot"
              :value="slot.id"
              :disabled="!slot.selectable"
              class="w-4 h-4"
            />
            <div>
              <div class="text-sm font-semibold" style="color: var(--text-primary)">
                {{ slot.startTime }}&ndash;{{ slot.endTime }} ({{ slot.id }})
              </div>
              <div class="text-xs" style="color: var(--text-muted)">
                {{ slot.selectable ? 'Available (1 place)' : slot.reason }}
              </div>
            </div>
          </div>
        </label>
      </fieldset>

      <p
        v-if="rescheduleError"
        role="alert"
        class="text-xs font-semibold p-3 rounded-lg border m-0"
        style="background-color: var(--status-cancelled-bg); color: var(--status-cancelled-text); border-color: var(--status-cancelled-border)"
      >
        {{ rescheduleError }}
      </p>

      <div class="flex flex-wrap justify-end gap-2 pt-2">
        <button type="button" class="btn-secondary" @click="closeRescheduleModal">
          Keep Current Slot
        </button>
        <button type="button" class="btn-primary" @click="submitReschedule">
          Confirm Reschedule
        </button>
      </div>
    </div>
  </div>

  <!-- Cancel Confirmation Dialog (F06) -->
  <div
    v-if="cancelTarget"
    class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50"
    role="dialog"
    aria-modal="true"
    aria-labelledby="cancel-dialog-title"
  >
    <div class="app-card w-full max-w-md p-6 space-y-4">
      <h2 id="cancel-dialog-title" class="text-lg font-bold m-0" style="color: var(--text-primary)">
        Confirm Cancellation ({{ cancelTarget.id }})
      </h2>
      <p class="text-sm m-0" style="color: var(--text-secondary)">
        Are you sure you want to cancel <strong>{{ cancelTarget.service?.title }}</strong> at
        <strong>{{ cancelTarget.slot?.startTime }}&ndash;{{ cancelTarget.slot?.endTime }}</strong>?
      </p>
      <p class="text-xs m-0 p-3 rounded-lg border" style="background-color: var(--bg-surface-muted); border-color: var(--border-color); color: var(--text-secondary)">
        <template v-if="cancelTarget.status === 'Checked In'">
          Ticket <strong>{{ cancelTarget.ticketNumber }}</strong> will be removed from the {{ cancelTarget.office?.name }} queue without reusing its sequence number, and the slot will be released.
        </template>
        <template v-else>
          The slot will be released immediately and the record will remain in your history as Cancelled.
        </template>
      </p>

      <div class="flex flex-wrap justify-end gap-2 pt-1">
        <button id="cancel-dialog-keep" type="button" class="btn-secondary" @click="closeCancelModal">
          Keep Appointment
        </button>
        <button
          type="button"
          class="btn-primary"
          style="background-color: var(--status-cancelled-text); color: #ffffff"
          @click="submitCancel"
        >
          Confirm Cancel
        </button>
      </div>
    </div>
  </div>

  <!-- Quick Book Dialog (F04 / F05) -->
  <div
    v-if="bookModalOpen"
    class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50"
    role="dialog"
    aria-modal="true"
    aria-labelledby="quickbook-dialog-title"
  >
    <div class="app-card w-full max-w-lg p-6 space-y-4 max-h-[90vh] overflow-y-auto">
      <div class="flex items-start justify-between gap-3">
        <div>
          <h2 id="quickbook-dialog-title" class="text-lg font-bold m-0" style="color: var(--text-primary)">
            Book Appointment ({{ state.selectedUserId }})
          </h2>
          <p class="text-xs m-0 mt-1" style="color: var(--text-secondary)">
            Fixed simulation date: {{ SIMULATION_DATE_LABEL }}. Select a service and open 20-minute slot.
          </p>
        </div>
        <button
          type="button"
          class="btn-secondary px-3"
          aria-label="Close booking dialog"
          @click="closeQuickBookModal"
        >
          &times;
        </button>
      </div>

      <div class="space-y-1.5">
        <label for="quickbook-service-select" class="block text-sm font-semibold" style="color: var(--text-primary)">
          Campus Service
        </label>
        <select
          id="quickbook-service-select"
          v-model="bookServiceId"
          class="w-full min-h-[44px] px-3 py-2 rounded-lg text-sm border"
          style="background-color: var(--bg-surface); color: var(--text-primary); border-color: var(--border-strong)"
        >
          <option v-for="srv in SERVICES" :key="srv.id" :value="srv.id">
            {{ srv.id }} &mdash; {{ srv.title }} ({{ getOfficeById(srv.officeId)?.name }})
          </option>
        </select>
      </div>

      <fieldset class="space-y-2 border-0 p-0 m-0">
        <legend class="text-sm font-semibold mb-2" style="color: var(--text-primary)">
          Available Time Slots
        </legend>

        <label
          v-for="slot in quickBookSlots"
          :key="slot.id"
          :for="`qb-${slot.id}`"
          class="flex items-center justify-between gap-3 p-3 rounded-lg border min-h-[48px] cursor-pointer"
          :style="
            bookSlotId === slot.id
              ? {
                  backgroundColor: 'var(--bg-banner)',
                  borderColor: 'var(--btn-primary-bg)',
                }
              : {
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-color)',
                }
          "
        >
          <div class="flex items-center gap-3">
            <input
              :id="`qb-${slot.id}`"
              v-model="bookSlotId"
              type="radio"
              name="quickbook-slot"
              :value="slot.id"
              class="w-4 h-4"
            />
            <div>
              <div class="text-sm font-semibold" style="color: var(--text-primary)">
                {{ slot.startTime }}&ndash;{{ slot.endTime }} ({{ slot.id }})
              </div>
              <div class="text-xs" :style="{ color: slot.selectable ? 'var(--text-muted)' : 'var(--status-cancelled-text)' }">
                {{ slot.statusLabel }}
              </div>
            </div>
          </div>
        </label>
      </fieldset>

      <p
        v-if="bookError"
        role="alert"
        class="text-xs font-semibold p-3 rounded-lg border m-0"
        style="background-color: var(--status-cancelled-bg); color: var(--status-cancelled-text); border-color: var(--status-cancelled-border)"
      >
        {{ bookError }}
      </p>

      <div class="flex flex-wrap justify-end gap-2 pt-2">
        <button type="button" class="btn-secondary" @click="closeQuickBookModal">
          Cancel
        </button>
        <button type="button" class="btn-primary" :disabled="state.isMutating" @click="submitQuickBook">
          Confirm Booking
        </button>
      </div>
    </div>
  </div>
</template>
