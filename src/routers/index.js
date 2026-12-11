import { h } from 'vue'
import { createRouter, createWebHistory, RouterLink } from 'vue-router'
import ServiceSlot from '../views/ServiceSlot.vue'
import AboutHelp from '../views/AboutHelp.vue'
import { services } from '../data/services'

// Temporary placeholders 
const placeholder = (title) => ({
  render: () => h('section', [
    h('h1', title),
    h('p', 'Coming soon - replace this placeholder in src/routers/index.js once the view file is ready.'),
  ]),
})

const ServiceDirectoryPlaceholder = {
  render: () => h('section', [
    h('h1', 'Services'),
    h('ul', services.map(s =>
      h('li', { key: s.id }, [
        h(RouterLink, { to: `/services/${s.id}` }, () => `${s.id} - ${s.title}`),
      ])
    )),
  ]),
}

export default createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', component: placeholder('Home') },
    { path: '/services', component: ServiceDirectoryPlaceholder },
    { path: '/services/:id', component: ServiceSlot },
    { path: '/appointments', component: placeholder('My Appointments') },
    { path: '/queue', component: placeholder('Queue') },
    { path: '/help', component: AboutHelp },
    { path: '/:pathMatch(.*)*', redirect: '/' }, // unknown URL goes back to Home
  ],
})