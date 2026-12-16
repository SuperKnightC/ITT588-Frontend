<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { usePlannerStore, SIMULATION_DATE_LABEL } from '../stores/plannerStore.js'

const router = useRouter()
const {
  state,
  OFFICES,
  selectedUserAppointments,
  selectedUserCounts,
  getOfficeQueue,
  getServiceById,
  getSlotById,
  serveNext,
} = usePlannerStore()

const selectedOffice = ref('North')
const queueFeedback = ref(null) // { ok: boolean, message: string }

const currentQueue = computed(() =>
  getOfficeQueue(selectedOffice.value).map((appt, index) => {
    const slot = getSlotById(appt.slotId)
    const service = slot ? getServiceById(slot.serviceId) : null
    return {
      id: appt.id,
      position: index + 1,
      number: appt.ticketNumber,
      userId: appt.userId,
      service: service?.title ?? 'Unknown Service',
      time: slot ? `${slot.startTime}–${slot.endTime}` : '—',
      status: appt.status,
    }
  }),
)

const generatedAtLabel = computed(() =>
  new Date().toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }),
)

const handleServeNext = () => {
  const result = serveNext(selectedOffice.value)
  queueFeedback.value = {
    ok: result.ok,
    message: result.message,
  }
}

const bookAppointment = () => {
  router.push('/services')
}

const printSummary = () => {
  window.print()
}
</script>

<template>
  <div class="queue-page">
    <!-- Printable Header (shown when printing, matches Page 6 requirements) -->
    <div class="print-meta">
      <h1>Campus Service Queue and Appointment Planner</h1>
      <p>
        <strong>Printable User Summary</strong> &middot; Generated on {{ generatedAtLabel }}
      </p>
      <p>
        Selected Demo User: <strong>{{ state.selectedUserId }}</strong> &middot;
        Simulation Date: <strong>{{ SIMULATION_DATE_LABEL }}</strong>
      </p>
      <p>
        Active: <strong>{{ selectedUserCounts.active }}</strong> &middot;
        Completed: <strong>{{ selectedUserCounts.completed }}</strong> &middot;
        Cancelled: <strong>{{ selectedUserCounts.cancelled }}</strong>
      </p>
      <p class="sim-notice">
        Simulation notice: Classroom simulation only. No real campus booking, staff account, or live queue is created.
      </p>
    </div>

    <div class="page-heading no-print">
      <div>
        <h1>Queue &amp; Summary</h1>
        <p>
          View office queues across all demo users and review {{ state.selectedUserId }}'s appointment summary for {{ SIMULATION_DATE_LABEL }}.
        </p>
      </div>
    </div>

    <!-- Office Queue -->
    <section class="section-card no-print">
      <div class="section-heading">
        <div>
          <h2>Office Queue ({{ OFFICES[selectedOffice]?.name }})</h2>
          <p>First-in, first-out queue across DEMO01–DEMO03. Serve Next is a shared simulation control.</p>
        </div>

        <div class="queue-controls">
          <div class="office-tabs" role="group" aria-label="Select office queue">
            <button
              type="button"
              :class="{ active: selectedOffice === 'North' }"
              :aria-pressed="selectedOffice === 'North'"
              @click="selectedOffice = 'North'"
            >
              North Office
            </button>

            <button
              type="button"
              :class="{ active: selectedOffice === 'South' }"
              :aria-pressed="selectedOffice === 'South'"
              @click="selectedOffice = 'South'"
            >
              South Office
            </button>
          </div>

          <button
            type="button"
            class="serve-btn"
            @click="handleServeNext"
          >
            Serve Next (Shared Demo Control)
          </button>
        </div>
      </div>

      <p
        v-if="queueFeedback"
        role="status"
        aria-live="polite"
        class="queue-feedback"
        :class="queueFeedback.ok ? 'feedback-ok' : 'feedback-info'"
      >
        {{ queueFeedback.message }}
      </p>

      <div v-if="currentQueue.length === 0" class="empty-message">
        No tickets are currently waiting in the {{ OFFICES[selectedOffice]?.name }} queue.
      </div>

      <div v-else class="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>Position</th>
              <th>Ticket</th>
              <th>Demo User</th>
              <th>Service</th>
              <th>Time</th>
              <th>Status</th>
            </tr>
          </thead>

          <tbody>
            <tr v-for="item in currentQueue" :key="item.id">
              <td><strong>#{{ item.position }}</strong></td>
              <td><strong>{{ item.number }}</strong></td>
              <td>{{ item.userId }}</td>
              <td>{{ item.service }}</td>
              <td>{{ item.time }}</td>
              <td>
                <span class="status checkedin">
                  <span aria-hidden="true">&#9201;</span> {{ item.status }}
                </span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <!-- My Summary -->
    <section class="section-card">
      <div class="section-heading">
        <div>
          <h2>My Summary ({{ state.selectedUserId }})</h2>
          <p>Active (Booked or Checked In), Completed, and Cancelled counts for {{ state.selectedUserId }}.</p>
        </div>
      </div>

      <div class="summary-grid">
        <div class="summary-card">
          <span>Active (Booked / Checked In)</span>
          <h3>{{ selectedUserCounts.active }}</h3>
        </div>

        <div class="summary-card">
          <span>Completed</span>
          <h3>{{ selectedUserCounts.completed }}</h3>
        </div>

        <div class="summary-card">
          <span>Cancelled</span>
          <h3>{{ selectedUserCounts.cancelled }}</h3>
        </div>
      </div>
    </section>

    <!-- Appointment Records -->
    <section class="section-card">
      <div class="section-heading">
        <div>
          <h2>Appointment Records ({{ state.selectedUserId }})</h2>
          <p>All records for {{ state.selectedUserId }} on {{ SIMULATION_DATE_LABEL }}.</p>
        </div>
      </div>

      <div v-if="selectedUserAppointments.length === 0" class="empty-message">
        No appointment records found for {{ state.selectedUserId }} on {{ SIMULATION_DATE_LABEL }}. Book a slot from Service Directory or My Appointments to populate this summary.
      </div>

      <div v-else class="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>Appointment ID</th>
              <th>Service</th>
              <th>Office</th>
              <th>Date</th>
              <th>Time</th>
              <th>Issued Ticket</th>
              <th>Status</th>
            </tr>
          </thead>

          <tbody>
            <tr v-for="appointment in selectedUserAppointments" :key="appointment.id">
              <td>{{ appointment.id }}</td>
              <td>{{ appointment.service?.title ?? 'Unknown Service' }}</td>
              <td>{{ appointment.office?.name ?? '—' }}</td>
              <td>{{ SIMULATION_DATE_LABEL }}</td>
              <td>
                {{ appointment.slot ? `${appointment.slot.startTime}–${appointment.slot.endTime}` : '—' }}
              </td>
              <td>{{ appointment.ticketNumber ?? '—' }}</td>
              <td>
                <span
                  class="status"
                  :class="appointment.status.toLowerCase().replace(/\s+/g, '')"
                >
                  <span aria-hidden="true">
                    {{
                      appointment.status === 'Completed'
                        ? '✓'
                        : appointment.status === 'Cancelled'
                          ? '✕'
                          : appointment.status === 'Checked In'
                            ? '⏱'
                            : '•'
                    }}
                  </span>
                  {{ appointment.status }}
                </span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="action-buttons no-print">
        <button type="button" class="book-btn" @click="bookAppointment">
          + Book an Appointment
        </button>

        <button type="button" class="print-btn" @click="printSummary">
          Print My Summary
        </button>
      </div>
    </section>

    <p class="print-footer">
      Simulation notice: This printed report is generated from local classroom simulation records for {{ state.selectedUserId }} ({{ SIMULATION_DATE_LABEL }}).
    </p>
  </div>
</template>

<style scoped>
.queue-page {
  padding: 16px;
  background: var(--bg-canvas);
  color: var(--text-primary);
  min-height: 100%;
}

.print-meta,
.print-footer {
  display: none;
}

.page-heading {
  margin-bottom: 25px;
}

.page-heading h1 {
  color: var(--text-primary);
  margin: 0 0 8px;
}

.page-heading p,
.section-heading p {
  color: var(--text-muted);
  margin: 0;
}

.section-card {
  background: var(--bg-surface);
  border: 1px solid var(--border-color);
  padding: 24px;
  border-radius: 12px;
  margin-bottom: 24px;
  box-shadow: var(--shadow-card);
}

.section-heading {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 15px;
  margin-bottom: 22px;
}

.section-heading h2 {
  color: var(--text-primary);
  margin: 0 0 8px;
  font-size: 20px;
}

.queue-controls {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
}

.office-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.office-tabs button {
  min-height: 44px;
  padding: 10px 16px;
  border: 1px solid var(--border-strong);
  background: var(--btn-secondary-bg);
  border-radius: 7px;
  cursor: pointer;
  color: var(--btn-secondary-text);
  font-weight: 600;
}

.office-tabs button.active {
  background: var(--btn-primary-bg);
  color: var(--btn-primary-text);
  border-color: var(--btn-primary-bg);
}

.serve-btn {
  min-height: 44px;
  padding: 10px 16px;
  border: 1px solid transparent;
  border-radius: 7px;
  background: var(--btn-primary-bg);
  color: var(--btn-primary-text);
  font-weight: 600;
  cursor: pointer;
}

.serve-btn:hover {
  background: var(--btn-primary-hover);
}

.queue-feedback {
  padding: 10px 14px;
  border-radius: 8px;
  border: 1px solid var(--border-color);
  font-size: 13px;
  font-weight: 600;
  margin: 0 0 16px;
}

.feedback-ok {
  background: var(--status-completed-bg);
  color: var(--status-completed-text);
  border-color: var(--status-completed-border);
}

.feedback-info {
  background: var(--bg-surface-muted);
  color: var(--text-primary);
  border-color: var(--border-strong);
}

.empty-message {
  padding: 20px;
  background: var(--bg-surface-muted);
  border: 1px dashed var(--border-strong);
  border-radius: 8px;
  color: var(--text-secondary);
  font-size: 14px;
}

.table-wrapper {
  width: 100%;
  max-width: 100%;
  overflow-x: auto;
}

table {
  width: 100%;
  border-collapse: collapse;
  text-align: left;
  min-width: 560px;
}

th {
  background: var(--bg-surface-muted);
  color: var(--text-secondary);
  font-size: 13px;
}

th,
td {
  padding: 14px 12px;
  border-bottom: 1px solid var(--border-color);
  font-size: 14px;
}

td {
  color: var(--text-primary);
}

.summary-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 18px;
}

.summary-card {
  padding: 22px;
  background: var(--bg-surface-muted);
  border: 1px solid var(--border-color);
  border-radius: 10px;
  border-left: 4px solid var(--btn-primary-bg);
}

.summary-card span {
  color: var(--text-muted);
  font-size: 14px;
}

.summary-card h3 {
  font-size: 28px;
  color: var(--text-primary);
  margin: 12px 0 0;
}

.status {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 5px 10px;
  border-radius: 20px;
  border: 1px solid transparent;
  font-size: 12px;
  font-weight: 600;
}

.completed {
  background: var(--status-completed-bg);
  color: var(--status-completed-text);
  border-color: var(--status-completed-border);
}

.booked {
  background: var(--status-booked-bg);
  color: var(--status-booked-text);
  border-color: var(--status-booked-border);
}

.checkedin {
  background: var(--status-checkedin-bg);
  color: var(--status-checkedin-text);
  border-color: var(--status-checkedin-border);
}

.cancelled {
  background: var(--status-cancelled-bg);
  color: var(--status-cancelled-text);
  border-color: var(--status-cancelled-border);
}

.action-buttons {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 22px;
}

.action-buttons button {
  min-height: 44px;
  padding: 12px 18px;
  border-radius: 7px;
  cursor: pointer;
  font-weight: 600;
}

.book-btn {
  background: var(--btn-primary-bg);
  color: var(--btn-primary-text);
  border: 1px solid transparent;
}

.print-btn {
  background: var(--btn-secondary-bg);
  color: var(--btn-secondary-text);
  border: 1px solid var(--border-strong);
}

@media (max-width: 700px) {
  .queue-page {
    padding: 0;
  }

  .section-card {
    padding: 16px;
  }

  .section-heading {
    align-items: flex-start;
    flex-direction: column;
  }

  .summary-grid {
    grid-template-columns: 1fr;
  }

  .action-buttons {
    flex-direction: column;
  }
}

@media print {
  .no-print {
    display: none !important;
  }

  .print-meta,
  .print-footer {
    display: block;
    margin-bottom: 16px;
  }

  .print-meta h1 {
    font-size: 20px;
    margin: 0 0 6px;
    color: #003b56;
  }

  .print-meta p,
  .print-footer {
    margin: 4px 0;
    font-size: 12px;
    color: #334155;
  }

  .queue-page {
    background: white;
    color: #0f2c44;
    padding: 0;
    min-height: auto;
  }

  .section-card {
    background: white;
    box-shadow: none;
    border: 1px solid #cbd5e1;
  }
}
</style>

<style>
@media print {
  aside,
  header,
  .skip-link {
    display: none !important;
  }

  main {
    padding: 0 !important;
  }
}
</style>
