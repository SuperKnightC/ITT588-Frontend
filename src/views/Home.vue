<script setup>
import { ref } from "vue";
import { useRouter } from "vue-router";

const router = useRouter();

// Dashboard statistics
const totalUsers = ref(3);
const activeAppointments = ref(2);
const completedAppointments = ref(1);

// Current queue information
const currentQueue = ref({
  number: "N-003",
  service: "Student Records",
  time: "Today, 10:30 AM",
  peopleAhead: 2,
  estimatedWait: "30 min",
});

// Navigation functions
const goToServices = () => {
  router.push("/services");
};

const goToQueue = () => {
  router.push("/queue");
};
</script>

<template>
  <div class="home-page">
    <!-- Welcome section -->
    <section class="welcome-banner">
      <div>
        <h1>Welcome to Campus Service Queue</h1>
        <p>Manage your campus services and appointments easily.</p>
        <button class="explore-btn" @click="goToServices">
          Explore Services <span>→</span>
        </button>
      </div>
    </section>

    <!-- Dashboard statistics -->
    <section class="dashboard-section">
      <h2>Your Dashboard</h2>

      <div class="stats-container">
        <div class="stat-card">
          <div class="stat-info">
            <p>Total Users</p>
            <h3>{{ totalUsers }}</h3>
          </div>
          <div class="stat-icon">♙</div>
        </div>

        <div class="stat-card">
          <div class="stat-info">
            <p>Active Appointments</p>
            <h3>{{ activeAppointments }}</h3>
            <small>2 Pending · 0 Upcoming</small>
          </div>
          <div class="stat-icon">▣</div>
        </div>

        <div class="stat-card">
          <div class="stat-info">
            <p>Completed Appointments</p>
            <h3>{{ completedAppointments }}</h3>
          </div>
          <div class="stat-icon">✓</div>
        </div>
      </div>
    </section>

    <!-- Current queue -->
    <section class="queue-section">
      <div class="queue-heading">
        <h2>You're in the queue</h2>
        <span class="status-badge">Waiting</span>
      </div>

      <div class="queue-content">
        <div class="queue-number">
          {{ currentQueue.number }}
        </div>

        <div class="queue-details">
          <h3>{{ currentQueue.service }}</h3>
          <p>{{ currentQueue.time }}</p>
          <small>
            {{ currentQueue.peopleAhead }} people ahead · About
            {{ currentQueue.estimatedWait }} wait
          </small>
        </div>
      </div>

      <div class="queue-footer">
        <button class="view-queue-btn" @click="goToQueue">
          View Queue <span>→</span>
        </button>
      </div>
    </section>
  </div>
</template>

<style scoped>
.home-page {
  padding: 28px;
  background: #f5f7fa;
  min-height: 100%;
  color: #183746;
}

/* Welcome banner */
.welcome-banner {
  background: #dceaf2;
  border-radius: 10px;
  padding: 35px 28px;
  margin-bottom: 28px;
}

.welcome-banner h1 {
  font-size: 23px;
  font-weight: 600;
  margin-bottom: 8px;
}

.welcome-banner p {
  font-size: 13px;
  color: #536b78;
  margin-bottom: 15px;
}

.explore-btn {
  background: #003b56;
  color: white;
  border: none;
  border-radius: 5px;
  padding: 10px 16px;
  cursor: pointer;
  font-size: 12px;
}

/* Dashboard statistics */
.dashboard-section h2,
.queue-section h2 {
  font-size: 15px;
  font-weight: 600;
  margin-bottom: 14px;
}

.stats-container {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
  margin-bottom: 25px;
}

.stat-card {
  background: white;
  border: 1px solid #e5e9ed;
  border-radius: 9px;
  padding: 18px;
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  min-height: 100px;
}

.stat-info p {
  font-size: 12px;
  color: #647783;
  margin-bottom: 8px;
}

.stat-info h3 {
  font-size: 25px;
  font-weight: 600;
}

.stat-info small {
  font-size: 10px;
  color: #7c8991;
}

.stat-icon {
  background: #edf3f6;
  color: #28566a;
  padding: 9px;
  border-radius: 7px;
}

/* Queue card */
.queue-section {
  background: white;
  border: 1px solid #e5e9ed;
  border-radius: 9px;
  padding: 18px;
}

.queue-heading {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.status-badge {
  background: #eaf3f1;
  color: #347568;
  font-size: 10px;
  padding: 5px 10px;
  border-radius: 20px;
}

.queue-content {
  display: flex;
  align-items: center;
  gap: 15px;
  margin-top: 12px;
}

.queue-number {
  background: #edf3f6;
  padding: 12px;
  border-radius: 6px;
  font-size: 16px;
  color: #234e60;
}

.queue-details h3 {
  font-size: 13px;
  margin-bottom: 5px;
}

.queue-details p,
.queue-details small {
  font-size: 11px;
  color: #77858d;
}

.queue-footer {
  display: flex;
  justify-content: flex-end;
  margin-top: 18px;
}

.view-queue-btn {
  border: none;
  background: transparent;
  color: #164b61;
  font-size: 11px;
  font-weight: 600;
  cursor: pointer;
}

/* Responsive layout */
@media (max-width: 768px) {
  .stats-container {
    grid-template-columns: 1fr;
  }

  .home-page {
    padding: 16px;
  }

  .welcome-banner {
    padding: 25px 18px;
  }
}
</style>
