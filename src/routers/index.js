import { h } from 'vue'
import { createRouter, createWebHistory, RouterLink } from 'vue-router'
import ServiceSlot from '../views/ServiceSlot.vue'
import AboutHelp from '../views/AboutHelp.vue'
import ServiceDirectory from '../views/ServiceDirectory.vue'
import MyAppointment from '../views/MyAppointment.vue'
import { services } from '../data/services'

// Temporary placeholders until your group fills in Home.vue, ServiceDirectory.vue, and QueueSum.vue
const placeholder = (title) => ({
  render: () => h('section', [
    h('h1', title),
    h('p', 'Coming soon — replace this placeholder in src/routers/index.js once the view file is ready.'),
  ]),
})

const ServiceDirectoryPlaceholder = {
  render: () => h('section', [
    h('h1', 'Services'),
    h('ul', services.map(s =>
      h('li', { key: s.id }, [
        h(RouterLink, { to: `/services/${s.id}` }, () => `${s.id} – ${s.title}`),
      ])
    )),
  ]),
}

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', component: placeholder('Home'), meta: { title: 'Home' } },
    { path: '/services', component: ServiceDirectory, meta: { title: 'Service Directory' } },
    { path: '/services/:id', component: ServiceSlot, meta: { title: 'Service & Slot Details' } },
    { path: '/appointments', name: 'MyAppointments', component: MyAppointment, meta: { title: 'My Appointments' } },
    { path: '/my-appointments', redirect: '/appointments' },
    { path: '/queue', component: placeholder('Queue'), meta: { title: 'Queue & Summary' } },
    { path: '/help', component: AboutHelp, meta: { title: 'About & Help' } },
    { path: '/:pathMatch(.*)*', redirect: '/' }, // unknown URL goes back to Home
  ],
})

router.afterEach((to) => {
  const pageTitle = to.meta?.title ? `${to.meta.title} | ` : ''
  document.title = `${pageTitle}Campus Service Queue & Appointment Planner`
})

export default router
