<script setup>
import { ref, computed } from "vue";
import { useRouter } from "vue-router";

const router = useRouter();

// Office selection
const selectedOffice = ref("North");

const queueData = {
  North: [
    {
      number: "N-001",
      service: "Academic Advising",
      time: "09:00 AM",
      status: "Completed",
    },
    {
      number: "N-002",
      service: "Wi-Fi and Account Help",
      time: "09:20 AM",
      status: "Serving",
    },
    {
      number: "N-003",
      service: "Student Records",
      time: "09:40 AM",
      status: "Waiting",
    },
    {
      number: "N-004",
      service: "Academic Advising",
      time: "10:00 AM",
      status: "Waiting",
    },
  ],
  South: [
    {
      number: "S-001",
      service: "Career Guidance",
      time: "09:00 AM",
      status: "Completed",
    },
    {
      number: "S-002",
      service: "Laptop and Device Clinic",
      time: "09:20 AM",
      status: "Serving",
    },
    {
      number: "S-003",
      service: "Exam and Results Enquiry",
      time: "09:40 AM",
      status: "Waiting",
    },
  ],
};

const currentQueue = computed(() => queueData[selectedOffice.value]);

// Summary information
const summary = {
  total: 5,
  completed: 2,
  upcoming: 2,
};

// Appointment records
const appointments = ref([
  {
    id: "A001",
    service: "Academic Advising",
    office: "North",
    date: "10 Dec 2026",
    time: "09:00 AM",
    status: "Completed",
  },
  {
    id: "A002",
    service: "Wi-Fi and Account Help",
    office: "North",
    date: "11 Dec 2026",
    time: "10:00 AM",
    status: "Upcoming",
  },
  {
    id: "A003",
    service: "Career Guidance",
    office: "South",
    date: "12 Dec 2026",
    time: "11:00 AM",
    status: "Upcoming",
  },
]);

const bookAppointment = () => {
  router.push("/services");
};

const printSummary = () => {
  window.print();
};
</script>

<template>
  <div class="queue-page">
    <div class="page-heading">
      <div>
        <h1>Queue & Summary</h1>
        <p>View office queues and manage your appointment records.</p>
      </div>
    </div>

    <!-- Office Queue -->
    <section class="section-card">
      <div class="section-heading">
        <div>
          <h2>Office Queue</h2>
          <p>Check the current queue status at each office.</p>
        </div>

        <div class="office-tabs">
          <button
            :class="{ active: selectedOffice === 'North' }"
            @click="selectedOffice = 'North'"
          >
            North Office
          </button>

          <button
            :class="{ active: selectedOffice === 'South' }"
            @click="selectedOffice = 'South'"
          >
            South Office
          </button>
        </div>
      </div>

      <div class="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>Queue Number</th>
              <th>Service</th>
              <th>Time</th>
              <th>Status</th>
            </tr>
          </thead>

          <tbody>
            <tr v-for="item in currentQueue" :key="item.number">
              <td>
                <strong>{{ item.number }}</strong>
              </td>
              <td>{{ item.service }}</td>
              <td>{{ item.time }}</td>
              <td>
                <span class="status" :class="item.status.toLowerCase()">
                  {{ item.status }}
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
          <h2>My Summary</h2>
          <p>An overview of your appointment activity.</p>
        </div>
      </div>

      <div class="summary-grid">
        <div class="summary-card">
          <span>Total Appointments</span>
          <h3>{{ summary.total }}</h3>
        </div>

        <div class="summary-card">
          <span>Completed</span>
          <h3>{{ summary.completed }}</h3>
        </div>

        <div class="summary-card">
          <span>Upcoming</span>
          <h3>{{ summary.upcoming }}</h3>
        </div>
      </div>
    </section>

    <!-- Appointment Records -->
    <section class="section-card">
      <div class="section-heading">
        <div>
          <h2>Appointment Records</h2>
          <p>View your previous and upcoming appointments.</p>
        </div>
      </div>

      <div class="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>Appointment ID</th>
              <th>Service</th>
              <th>Office</th>
              <th>Date</th>
              <th>Time</th>
              <th>Status</th>
            </tr>
          </thead>

          <tbody>
            <tr v-for="appointment in appointments" :key="appointment.id">
              <td>{{ appointment.id }}</td>
              <td>{{ appointment.service }}</td>
              <td>{{ appointment.office }}</td>
              <td>{{ appointment.date }}</td>
              <td>{{ appointment.time }}</td>
              <td>
                <span class="status" :class="appointment.status.toLowerCase()">
                  {{ appointment.status }}
                </span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="action-buttons">
        <button class="book-btn" @click="bookAppointment">
          + Book an Appointment
        </button>

        <button class="print-btn" @click="printSummary">
          Print My Summary
        </button>
      </div>
    </section>
  </div>
</template>

<style scoped>
.queue-page {
  padding: 30px;
  background: #f5f7fa;
  min-height: 100vh;
}

.page-heading {
  margin-bottom: 25px;
}

.page-heading h1 {
  color: #003b56;
  margin: 0 0 8px;
}

.page-heading p,
.section-heading p {
  color: #718096;
  margin: 0;
}

.section-card {
  background: white;
  padding: 24px;
  border-radius: 12px;
  margin-bottom: 24px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.section-heading {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 15px;
  margin-bottom: 22px;
}

.section-heading h2 {
  color: #003b56;
  margin: 0 0 8px;
  font-size: 20px;
}

.office-tabs {
  display: flex;
  gap: 8px;
}

.office-tabs button {
  padding: 10px 16px;
  border: 1px solid #dce3e8;
  background: white;
  border-radius: 7px;
  cursor: pointer;
  color: #52616b;
}

.office-tabs button.active {
  background: #003b56;
  color: white;
  border-color: #003b56;
}

.table-wrapper {
  overflow-x: auto;
}

table {
  width: 100%;
  border-collapse: collapse;
  text-align: left;
  min-width: 600px;
}

th {
  background: #f1f5f8;
  color: #52616b;
  font-size: 13px;
}

th,
td {
  padding: 15px 12px;
  border-bottom: 1px solid #edf0f2;
  font-size: 14px;
}

td {
  color: #394b59;
}

.summary-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 18px;
}

.summary-card {
  padding: 22px;
  background: #f5f8fa;
  border-radius: 10px;
  border-left: 4px solid #087e8b;
}

.summary-card span {
  color: #718096;
  font-size: 14px;
}

.summary-card h3 {
  font-size: 28px;
  color: #003b56;
  margin: 12px 0 0;
}

.status {
  display: inline-block;
  padding: 6px 10px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 600;
}

.completed {
  background: #dcfce7;
  color: #166534;
}

.serving {
  background: #dbeafe;
  color: #1d4ed8;
}

.waiting,
.upcoming {
  background: #fef3c7;
  color: #92400e;
}

.action-buttons {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 22px;
}

.action-buttons button {
  padding: 12px 18px;
  border: none;
  border-radius: 7px;
  cursor: pointer;
  font-weight: 600;
}

.book-btn {
  background: #003b56;
  color: white;
}

.print-btn {
  background: #e8eef2;
  color: #003b56;
}

@media (max-width: 700px) {
  .queue-page {
    padding: 18px;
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
  .office-tabs,
  .action-buttons {
    display: none;
  }

  .queue-page {
    background: white;
  }
}
</style>
