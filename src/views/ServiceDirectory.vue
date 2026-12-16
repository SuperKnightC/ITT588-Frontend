<script setup>
import { ref, computed } from 'vue'
import {
  SERVICES,
  SLOTS,
  CATEGORIES,
  OFFICES,
  SIMULATION_DATE_LABEL,
} from '../data/seedData'
import { getSlotOccupancy } from '../stores/plannerStore.js'

const search = ref('')
const category = ref('all')
const office = ref('all')
const availability = ref('all')
const sortBy = ref('asc')

const officeList = Object.values(OFFICES)

function getOpenSlots(serviceId) {
  return SLOTS.filter(
    (slot) => slot.serviceId === serviceId && getSlotOccupancy(slot.id).remaining > 0
  ).length
}

function getOfficeName(officeId) {
  return OFFICES[officeId]?.name || officeId
}

const filteredServices = computed(() => {
  return SERVICES
    .filter((s) => {
      const officeName = getOfficeName(s.officeId)
      const query = search.value.toLowerCase()

      const matchSearch =
        s.title.toLowerCase().includes(query) ||
        officeName.toLowerCase().includes(query) ||
        s.description.toLowerCase().includes(query)

      const matchCategory =
        category.value === 'all' || s.category === category.value

      const matchOffice =
        office.value === 'all' || s.officeId === office.value

      const openCount = getOpenSlots(s.id)
      const matchAvailability =
        availability.value === 'all' ||
        (availability.value === 'available' && openCount > 0) ||
        (availability.value === 'full' && openCount === 0)

      return matchSearch && matchCategory && matchOffice && matchAvailability
    })
    .sort((a, b) => {
      if (sortBy.value === 'asc') return a.title.localeCompare(b.title)
      if (sortBy.value === 'desc') return b.title.localeCompare(a.title)
      return getOpenSlots(b.id) - getOpenSlots(a.id) || a.title.localeCompare(b.title)
    })
})

function resetFilters() {
  search.value = ''
  category.value = 'all'
  office.value = 'all'
  availability.value = 'all'
  sortBy.value = 'asc'
}
</script>

<template>
  <section class="hero hc-border">
    <h1>Service Directory</h1>
    <p>Browse campus offices and check what time slots are still open for {{ SIMULATION_DATE_LABEL }}.</p>
  </section>

  <section class="app-card filter-bar">
    <div class="field search-field">
      <label for="search">Search</label>
      <input
        id="search"
        v-model="search"
        type="text"
        placeholder="Search by service or office..."
      />
    </div>

    <div class="field">
      <label for="category">Category</label>
      <select id="category" v-model="category">
        <option value="all">All categories</option>
        <option v-for="cat in CATEGORIES" :key="cat" :value="cat">
          {{ cat }}
        </option>
      </select>
    </div>

    <div class="field">
      <label for="office">Office</label>
      <select id="office" v-model="office">
        <option value="all">All offices</option>
        <option v-for="off in officeList" :key="off.id" :value="off.id">
          {{ off.name }}
        </option>
      </select>
    </div>

    <div class="field">
      <label for="availability">Availability</label>
      <select id="availability" v-model="availability">
        <option value="all">Any availability</option>
        <option value="available">Available slots</option>
        <option value="full">Fully booked</option>
      </select>
    </div>

    <div class="field">
      <label for="sort">Sort by</label>
      <select id="sort" v-model="sortBy">
        <option value="asc">Name (A to Z)</option>
        <option value="desc">Name (Z to A)</option>
        <option value="slots">Most slots</option>
      </select>
    </div>

    <button type="button" class="btn-secondary" @click="resetFilters">
      Clear filters
    </button>
  </section>

  <p class="count-text">
    Showing {{ filteredServices.length }} of {{ SERVICES.length }} services
  </p>

  <section v-if="filteredServices.length === 0" class="app-card empty-state">
    <p>No campus services match your current search or filters.</p>
    <button type="button" class="btn-secondary" @click="resetFilters">
      Clear filters
    </button>
  </section>

  <section v-else class="grid">
    <article v-for="s in filteredServices" :key="s.id" class="app-card card">
      <div>
        <div class="card-top">
          <span class="tag hc-border">{{ s.category }}</span>

          <span
            class="badge"
            :class="getOpenSlots(s.id) > 0 ? 'badge-open' : 'badge-full'"
          >
            <span aria-hidden="true">{{ getOpenSlots(s.id) > 0 ? '✓' : '✕' }}</span>
            {{ getOpenSlots(s.id) > 0 ? `${getOpenSlots(s.id)} slots left` : 'Fully booked' }}
          </span>
        </div>

        <h2>{{ s.title }}</h2>
        <p class="location">{{ getOfficeName(s.officeId) }} &bull; {{ s.id }}</p>
        <p class="desc">{{ s.description }}</p>

        <ul v-if="s.checklist && s.checklist.length" class="checklist">
          <li v-for="item in s.checklist" :key="item">{{ item }}</li>
        </ul>
      </div>

      <div class="card-footer">
        <RouterLink
          :to="`/services/${s.id}`"
          class="btn-action"
          :class="getOpenSlots(s.id) > 0 ? 'btn-primary' : 'btn-secondary'"
        >
          {{ getOpenSlots(s.id) > 0 ? 'View slots →' : 'View details' }}
        </RouterLink>
      </div>
    </article>
  </section>
</template>

<style scoped>
.hero {
  background-color: var(--bg-banner);
  border: 1px solid var(--border-color);
  border-radius: 16px;
  padding: 32px;
  margin-bottom: 24px;
}
.hero h1 {
  margin: 0;
  font-size: 28px;
  color: var(--text-primary);
}
.hero p {
  margin: 6px 0 0;
  color: var(--text-secondary);
}

.filter-bar {
  padding: 16px;
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  align-items: flex-end;
  margin-bottom: 16px;
}
.field {
  display: flex;
  flex-direction: column;
  gap: 5px;
  flex: 1 1 140px;
  min-width: 0;
}
.search-field {
  flex: 2 1 200px;
  min-width: 0;
}
label {
  font-size: 12px;
  font-weight: 700;
  color: var(--text-primary);
}
input, select {
  min-height: 44px;
  padding: 8px 12px;
  border: 1px solid var(--border-strong);
  border-radius: 8px;
  font-size: 14px;
  background-color: var(--bg-surface);
  color: var(--text-primary);
}

.count-text {
  font-size: 13px;
  font-weight: 700;
  color: var(--text-primary);
  margin-bottom: 16px;
}

.empty-state {
  padding: 28px;
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
}
.empty-state p {
  margin: 0;
  color: var(--text-secondary);
}

.grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 20px;
}

@media (max-width: 1024px) {
  .grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 640px) {
  .hero {
    padding: 20px;
  }
  .grid {
    grid-template-columns: 1fr;
  }
}

.card {
  padding: 24px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}
.card-top {
  display: flex;
  justify-content: space-between;
  margin-bottom: 12px;
}
.tag {
  font-size: 12px;
  font-weight: 600;
  padding: 4px 10px;
  border-radius: 6px;
  background-color: var(--bg-surface-muted);
  border: 1px solid var(--border-color);
  color: var(--text-secondary);
}
.badge {
  font-size: 12px;
  font-weight: 600;
  padding: 4px 10px;
  border-radius: 999px;
}
.badge-open {
  background-color: var(--status-completed-bg);
  color: var(--status-completed-text);
  border: 1px solid var(--status-completed-border);
}
.badge-full {
  background-color: var(--status-cancelled-bg);
  color: var(--status-cancelled-text);
  border: 1px solid var(--status-cancelled-border);
}

.location {
  margin: 3px 0 0;
  font-size: 13px;
  color: var(--text-muted);
}

.desc {
  margin: 12px 0 0;
  font-size: 14px;
  color: var(--text-secondary);
}

.checklist {
  margin: 12px 0 0;
  padding-left: 18px;
  font-size: 12px;
  color: var(--text-muted);
}
.card-footer {
  margin-top: 20px;
  padding-top: 14px;
}

.btn-action {
  width: 100%;
}
</style>
