import { createRouter, createWebHistory } from 'vue-router'
import Home from '../views/Home.vue'
import ServiceDirectory from '../views/ServiceDirectory.vue'
import ServiceSlot from '../views/ServiceSlot.vue'
import MyAppointment from '../views/MyAppointment.vue'
import QueueSum from '../views/QueueSum.vue'
import AboutHelp from '../views/AboutHelp.vue'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', name: 'Home', component: Home, meta: { title: 'Home' } },
    { path: '/services', name: 'ServiceDirectory', component: ServiceDirectory, meta: { title: 'Service Directory' } },
    { path: '/services/:id', name: 'ServiceSlot', component: ServiceSlot, meta: { title: 'Service & Slot Details' } },
    { path: '/appointments', name: 'MyAppointments', component: MyAppointment, meta: { title: 'My Appointments' } },
    { path: '/my-appointments', redirect: '/appointments' },
    { path: '/queue', name: 'QueueSummary', component: QueueSum, meta: { title: 'Queue & Summary' } },
    { path: '/help', name: 'AboutHelp', component: AboutHelp, meta: { title: 'About & Help' } },
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
})

router.afterEach((to) => {
  const pageTitle = to.meta?.title ? `${to.meta.title} | ` : ''
  document.title = `${pageTitle}Campus Service Queue & Appointment Planner`
})

export default router
