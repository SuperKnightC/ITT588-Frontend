<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { usePlannerStore, SIMULATION_DATE_LABEL } from '../stores/plannerStore.js'

const router = useRouter()
const {
  state,
  DEMO_USERS,
  selectedUserCounts,
  selectedUserAppointments,
} = usePlannerStore()

const totalUsers = computed(() => DEMO_USERS.length)
const activeAppointments = computed(() => selectedUserCounts.value.active)
const completedAppointments = computed(() => selectedUserCounts.value.completed)

// Active checked-in queue appointments for the selected demo user
const checkedInAppointments = computed(() =>
  selectedUserAppointments.value.filter((a) => a.status === 'Checked In'),
)

const currentQueue = computed(() => {
  const first = checkedInAppointments.value[0]
  if (!first) return null
  return {
    number: first.ticketNumber,
    service: first.service?.title ?? 'Campus Service',
    office: first.office?.name ?? '',
    time: `${SIMULATION_DATE_LABEL}, ${first.slot?.startTime}–${first.slot?.endTime}`,
    peopleAhead: first.queueInfo?.aheadCount ?? 0,
    position: first.queueInfo?.position ?? 1,
  }
})

const goToServices = () => {
  router.push('/services')
}

const goToQueue = () => {
  router.push('/queue')
}
</script>

<template>
  <div class="home-page">
    <!-- Welcome section -->
    <section class="welcome-banner">
      <div>
        <h1>Welcome to Campus Service Queue</h1>
        <p>
          Manage your campus services and appointments easily for
          <strong>{{ SIMULATION_DATE_LABEL }}</strong> (Viewing as <strong>{{ state.selectedUserId }}</strong>).
        </p>
        <p class="sim-notice">
          Simulation notice: Local classroom prototype using demo users (DEMO01–DEMO03). No real campus booking or live queue is created.
        </p>
        <button class="explore-btn" @click="goToServices">
          Explore Services <span>&rarr;</span>
        </button>
      </div>
    </section>

    <!-- Dashboard statistics -->
    <section class="dashboard-section">
      <h2>Your Dashboard ({{ state.selectedUserId }})</h2>

      <div class="stats-container">
        <div class="stat-card">
          <div class="stat-info">
            <p>Total Demo Users</p>
            <h3>{{ totalUsers }}</h3>
            <small>DEMO01, DEMO02, DEMO03</small>
          </div>
          <div class="stat-icon" aria-hidden="true">&#9817;</div>
        </div>

        <div class="stat-card">
          <div class="stat-info">
            <p>Active Appointments</p>
            <h3>{{ activeAppointments }}</h3>
            <small>
              {{ selectedUserCounts.checkedIn }} in queue &middot;
              {{ selectedUserCounts.booked }} booked
            </small>
          </div>
          <div class="stat-icon" aria-hidden="true">&#9635;</div>
        </div>

        <div class="stat-card">
          <div class="stat-info">
            <p>Completed Appointments</p>
            <h3>{{ completedAppointments }}</h3>
            <small>{{ selectedUserCounts.cancelled }} cancelled</small>
          </div>
          <div class="stat-icon" aria-hidden="true">&#10003;</div>
        </div>
      </div>
    </section>

    <!-- Current queue -->
    <section class="queue-section">
      <div class="queue-heading">
        <h2>{{ currentQueue ? "You're in the queue" : 'Queue Status' }}</h2>
        <span class="status-badge">
          {{ currentQueue ? 'Checked In' : 'Not in queue' }}
        </span>
      </div>

      <div v-if="currentQueue" class="queue-content">
        <div class="queue-number">
          {{ currentQueue.number }}
        </div>

        <div class="queue-details">
          <h3>{{ currentQueue.service }}</h3>
          <p>{{ currentQueue.office }} &middot; {{ currentQueue.time }}</p>
          <small>
            Position #{{ currentQueue.position }} &middot;
            {{ currentQueue.peopleAhead }}
            {{ currentQueue.peopleAhead === 1 ? 'person' : 'people' }} ahead
          </small>
        </div>
      </div>

      <div v-else class="queue-empty">
        <p>
          {{ state.selectedUserId }} has no checked-in queue ticket right now.
          <template v-if="selectedUserCounts.booked > 0">
            You have {{ selectedUserCounts.booked }} booked appointment(s) ready for check-in under My Appointments.
          </template>
          <template v-else>
            Explore Services to book an available 20-minute slot.
          </template>
        </p>
      </div>

      <div class="queue-footer">
        <button class="view-queue-btn" @click="goToQueue">
          View Queue <span>&rarr;</span>
        </button>
      </div>
    </section>
  </div>
</template>

<style scoped>
.home-page {
  padding: 20px;
  background: var(--bg-canvas);
  min-height: 100%;
  color: var(--text-primary);
}

/* Welcome banner */
.welcome-banner {
  background: var(--bg-banner);
  border: 1px solid var(--border-color);
  border-radius: 10px;
  padding: 35px 28px;
  margin-bottom: 28px;
}

.welcome-banner h1 {
  font-size: 23px;
  font-weight: 600;
  margin-bottom: 8px;
  color: var(--text-primary);
}

.welcome-banner p {
  font-size: 13px;
  color: var(--text-secondary);
  margin-bottom: 8px;
}

.welcome-banner .sim-notice {
  font-size: 12px;
  color: var(--text-secondary);
  margin-bottom: 16px;
}

.explore-btn {
  background: var(--btn-primary-bg);
  color: var(--btn-primary-text);
  border: 1px solid transparent;
  border-radius: 5px;
  min-height: 44px;
  padding: 10px 16px;
  cursor: pointer;
  font-size: 12px;
  font-weight: 600;
}

.explore-btn:hover {
  background: var(--btn-primary-hover);
}

/* Dashboard statistics */
.dashboard-section h2,
.queue-section h2 {
  font-size: 15px;
  font-weight: 600;
  margin-bottom: 14px;
  color: var(--text-primary);
}

.stats-container {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;
  margin-bottom: 25px;
}

.stat-card {
  background: var(--bg-surface);
  border: 1px solid var(--border-color);
  border-radius: 9px;
  padding: 18px;
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  min-height: 100px;
}

.stat-info p {
  font-size: 12px;
  color: var(--text-muted);
  margin-bottom: 8px;
}

.stat-info h3 {
  font-size: 25px;
  font-weight: 600;
  color: var(--text-primary);
}

.stat-info small {
  font-size: 11px;
  color: var(--text-muted);
}

.stat-icon {
  background: var(--bg-surface-muted);
  color: var(--text-secondary);
  border: 1px solid var(--border-color);
  padding: 9px;
  border-radius: 7px;
}

/* Queue card */
.queue-section {
  background: var(--bg-surface);
  border: 1px solid var(--border-color);
  border-radius: 9px;
  padding: 18px;
}

.queue-heading {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
}

.status-badge {
  background: var(--status-completed-bg);
  color: var(--status-completed-text);
  border: 1px solid var(--status-completed-border);
  font-size: 11px;
  font-weight: 600;
  padding: 5px 10px;
  border-radius: 20px;
}

.queue-content {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 15px;
  margin-top: 12px;
}

.queue-empty p {
  font-size: 12px;
  color: var(--text-muted);
  margin-top: 10px;
}

.queue-number {
  background: var(--bg-surface-muted);
  border: 1px solid var(--border-color);
  padding: 12px;
  border-radius: 6px;
  font-size: 16px;
  font-weight: 700;
  color: var(--text-primary);
}

.queue-details h3 {
  font-size: 13px;
  margin-bottom: 5px;
  color: var(--text-primary);
}

.queue-details p,
.queue-details small {
  font-size: 11px;
  color: var(--text-muted);
}

.queue-footer {
  display: flex;
  justify-content: flex-end;
  margin-top: 18px;
}

.view-queue-btn {
  border: none;
  background: transparent;
  color: var(--text-primary);
  font-size: 12px;
  font-weight: 600;
  min-height: 44px;
  padding: 0 8px;
  cursor: pointer;
}

/* Responsive layout */
@media (max-width: 768px) {
  .stats-container {
    grid-template-columns: 1fr;
  }

  .home-page {
    padding: 0;
  }

  .welcome-banner {
    padding: 22px 16px;
  }
}
</style>
