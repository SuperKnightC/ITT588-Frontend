<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { SERVICES, SLOTS, OFFICES, SIMULATION_DATE_LABEL } from '../data/seedData.js'
import { state, getRemainingPlaces, bookSlot } from '../store'

const route = useRoute()
const service = computed(() => SERVICES.find(s => s.id === route.params.id))
const serviceSlots = computed(() => SLOTS.filter(s => s.serviceId === route.params.id))
const officeName = computed(() => OFFICES[service.value?.officeId]?.name ?? service.value?.officeId ?? '')

const isFree = slot => getRemainingPlaces(slot) > 0

const errorMessage = ref('')
const confirmedBooking = ref(null)

// Clear old messages when switching service or demo user
watch(
  () => [route.params.id, state.selectedUserId],
  () => {
    errorMessage.value = ''
    confirmedBooking.value = null
  }
)

function handleBook(slot) {
  errorMessage.value = ''
  confirmedBooking.value = null

  const result = bookSlot(slot.id)
  if (!result.ok) {
    errorMessage.value = result.message
    return
  }

  confirmedBooking.value = {
    service: service.value.title,
    office: officeName.value,
    date: SIMULATION_DATE_LABEL,
    time: `${slot.startTime} - ${slot.endTime}`,
  }
}
</script>

<template>
  <section v-if="service" class="page">
    <p class="small">Booking as <strong>{{ state.selectedUserId }}</strong> (simulation)</p>

    <p v-if="state.storageWarning" role="status" class="notice notice-error">
      Warning: {{ state.storageWarning }}
    </p>

    <h1>{{ service.title }}</h1>
    <p>{{ officeName }} | {{ SIMULATION_DATE_LABEL }}</p>
    <p>{{ service.description }}</p>

    <h2>Before you go</h2>
    <ul class="checklist">
      <li v-for="item in service.checklist" :key="item">{{ item }}</li>
    </ul>

    <div v-if="confirmedBooking" role="status" class="notice notice-success">
      <strong>Appointment booked!</strong>
      <p>
        {{ confirmedBooking.service }} | {{ confirmedBooking.office }} |
        {{ confirmedBooking.date }}, {{ confirmedBooking.time }}
      </p>
      <RouterLink to="/appointments" class="link">Go to My Appointments</RouterLink>
    </div>

    <p v-if="errorMessage" role="alert" class="notice notice-error">
      Error: {{ errorMessage }}
    </p>

    <h2>Slots</h2>
    <div class="grid">
      <div v-for="slot in serviceSlots" :key="slot.id" class="card">
        <strong>{{ slot.startTime }} - {{ slot.endTime }}</strong>
        <p>{{ isFree(slot) ? 'Available (1 place)' : 'Full (0 places)' }}</p>
        <button
          type="button"
          class="book-btn"
          :disabled="!isFree(slot)"
          @click="handleBook(slot)"
        >
          {{ isFree(slot) ? 'Book slot' : 'Slot full' }}
        </button>
      </div>
    </div>

    <RouterLink to="/services" class="link">Back to services</RouterLink>
  </section>

  <section v-else class="page">
    <h1>Service not found</h1>
    <p>No service has the ID "{{ route.params.id }}".</p>
    <RouterLink to="/services" class="link">Back to services</RouterLink>
  </section>
</template>

<style scoped>
.page { max-width: 760px; margin: 1.5rem auto; padding: 0 1rem; text-align: left; }
h1 { font-size: 1.75rem; font-weight: 700; margin: 0.5rem 0; }
h2 { font-size: 1.25rem; font-weight: 600; margin: 1.25rem 0 0.5rem; }
.small { font-size: 0.9rem; margin-bottom: 0.5rem; }
.checklist { list-style: disc; padding-left: 1.5rem; margin-bottom: 1rem; }
.grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 0.75rem; margin-bottom: 1.25rem; }
.card { border: 1px solid var(--border, #cbd5e1); border-radius: 8px; padding: 0.75rem; display: flex; flex-direction: column; gap: 0.5rem; }
.book-btn { padding: 0.5rem 0.75rem; border: 1px solid currentColor; border-radius: 6px; font-weight: 600; cursor: pointer; }
.book-btn:disabled { opacity: 0.5; cursor: not-allowed; }
.notice { border: 2px solid; border-radius: 6px; padding: 0.75rem; margin: 1rem 0; }
.notice-success { border-color: #15803d; }
.notice-error { border-color: #b91c1c; }
.link { display: inline-block; margin-top: 0.5rem; text-decoration: underline; font-weight: 600; }
</style>
