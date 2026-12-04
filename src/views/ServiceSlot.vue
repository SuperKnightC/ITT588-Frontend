<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { services, slots } from '../data/services'
import { state } from '../store'

const route = useRoute()
const service = computed(() => services.find(s => s.id === route.params.id))
const serviceSlots = computed(() => slots.filter(s => s.serviceId === route.params.id))
const isFree = slot => 1 - slot.otherReserved > 0
</script>

<template>
  <section v-if="service">
    <p class="small">Booking as {{ state.selectedUserId }} (simulation)</p>
    <h1>{{ service.title }}</h1>
    <p>{{ service.officeId }} office · 7 December 2026</p>
    <p>{{ service.description }}</p>

    <h2>Before you go</h2>
    <ul><li v-for="item in service.checklist" :key="item">{{ item }}</li></ul>

    <h2>Slots</h2>
    <div class="grid">
      <div v-for="slot in serviceSlots" :key="slot.id" class="card">
        <strong>{{ slot.startTime }} – {{ slot.endTime }}</strong>
        <p>{{ isFree(slot) ? '✔ Available' : '✖ Full' }}</p>
        <button :disabled="!isFree(slot)">Book slot</button>
      </div>
    </div>
    <RouterLink to="/services">← Back to services</RouterLink>
  </section>

  <section v-else>
    <h1>Service not found</h1>
    <p>No service has the ID "{{ route.params.id }}".</p>
    <RouterLink to="/services">Back to services</RouterLink>
  </section>
</template>
