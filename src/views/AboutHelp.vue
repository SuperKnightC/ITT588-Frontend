<script setup>
// Fill in your own group's details here
const members = [
  { name: 'MUHAMMAD AIMEEN SHAFIQ BIN MOHD SHAFARIN', studentId: '2026131041', role: 'Interface and accessibility', contribution: 'My Appointment ' },
  { name: 'HADIF ZAHIN BIN AINUDDIN ZAIDEE', studentId: '2026120713', role: 'Data and logic', contribution: 'Service and Slot Details, About and Help ' },
  { name: 'NUR AMIRAH SYAHIRAH BINTI BAHARUDDIN', studentId: '2026116887', role: 'Services pages', contribution: 'Home, Queue and Summary' },
  { name: 'AMIRUL HAIKAL BIN IDRIS', studentId: '2026123765', role: 'Testing', contribution: 'Service Directory' },
]

const transitions = [
  { from: 'Booked', action: 'Check in', result: 'Checked In (gets a ticket)' },
  { from: 'Booked', action: 'Cancel (confirmed)', result: 'Cancelled (slot released)' },
  { from: 'Booked', action: 'Reschedule', result: 'Stays Booked in a new slot' },
  { from: 'Checked In', action: 'Cancel (confirmed)', result: 'Cancelled (slot released)' },
  { from: 'Checked In', action: 'Serve Next (if first)', result: 'Completed (slot stays used)' },
  { from: 'Completed / Cancelled', action: 'Any action', result: 'Rejected, no change' },
]
</script>

<template>
  <h1>About and help</h1>

  <section>
    <h2>Team</h2>
    <div class="table-wrap">
      <table>
        <caption class="small">Group members and contributions</caption>
        <thead>
          <tr><th>Name</th><th>Student ID</th><th>Role</th><th>Contribution</th></tr>
        </thead>
        <tbody>
          <tr v-for="m in members" :key="m.studentId">
            <td>{{ m.name }}</td>
            <td>{{ m.studentId }}</td>
            <td>{{ m.role }}</td>
            <td>{{ m.contribution }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>

  <section>
    <h2>How the simulation works</h2>
    <ul>
      <li>This is a classroom simulation. No real booking, staff account or live queue exists.</li>
      <li>Use the <strong>Demo user</strong> selector to switch between DEMO01, DEMO02 and DEMO03. This is not a login.</li>
      <li>The date is fixed at 7 December 2026.</li>
      <li>Each slot has 1 place. One slot is already full as a demo.</li>
      <li>Check in and Serve Next are manual buttons and do not depend on the real clock.</li>
      <li>Data is saved in this browser only. Clearing browser data or using another device will lose it.</li>
    </ul>
  </section>

  <section>
    <h2>Booking rules</h2>
    <ul>
      <li>You can have one active booking per service.</li>
      <li>Two appointments for the same user cannot overlap in time, even in different offices. Back-to-back times are allowed.</li>
      <li>You can reschedule a Booked appointment to another slot of the same service. If it fails, your original slot is kept.</li>
    </ul>
  </section>

  <section>
    <h2>Status rules</h2>
    <div class="table-wrap">
      <table>
        <caption class="small">Allowed status changes</caption>
        <thead>
          <tr><th>Current status</th><th>Action</th><th>Result</th></tr>
        </thead>
        <tbody>
          <tr v-for="t in transitions" :key="t.from + t.action">
            <td>{{ t.from }}</td>
            <td>{{ t.action }}</td>
            <td>{{ t.result }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>

  <section>
    <h2>Queue logic</h2>
    <ul>
      <li>Each office (North and South) has its own queue, first in, first out.</li>
      <li>Check in gives the next ticket for that office, such as N-001 or S-001.</li>
      <li>Your position is 1 plus the number of people ahead of you.</li>
      <li>Cancelled or completed ticket numbers are never reused.</li>
      <li>Serve Next completes the first person in the selected office queue. It is a shared demo control.</li>
    </ul>
  </section>

  <section>
    <h2>Credits and versions</h2>
    <ul>
      <li>Built with Vue <code>3.5.44</code>, Vite <code>8.3.6</code>, Vue Router <code>5.6.0</code>, and Tailwind CSS <code>4.3.5</code> (see <code>package.json</code>).</li>
      <li>Status and availability use clear text labels so no colour-only cues are needed.</li>
      <li>AI assistance was used as a learning and debugging aid (e.g. troubleshooting router setup and Git merges); all code and rules were reviewed and tested by the team.</li>
    </ul>
  </section>
</template>

<style scoped>
h1 { font-size: 1.75rem; font-weight: 700; max-width: 820px; margin: 0 auto 1rem; text-align: left; color: var(--text-primary); }
h2 { font-size: 1.25rem; font-weight: 600; margin-bottom: 0.5rem; color: var(--text-primary); }
ul { list-style: disc; padding-left: 1.5rem; color: var(--text-secondary); }
section { max-width: 820px; margin: 0 auto 1.5rem; text-align: left; }
.table-wrap { width: 100%; max-width: 100%; overflow-x: auto; }
table { border-collapse: collapse; width: 100%; }
th, td { border: 1px solid var(--border-color, #cbd5e1); padding: 0.5rem; text-align: left; vertical-align: top; color: var(--text-primary); }
th { background: var(--bg-surface-muted); }
caption { text-align: left; margin-bottom: 0.25rem; color: var(--text-muted); }
</style>
