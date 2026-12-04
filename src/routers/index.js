import { h } from 'vue'
import { createRouter, createWebHistory, RouterLink } from 'vue-router'
import ServiceDetailView from '../views/ServiceDetailView.vue'
import HelpView from '../views/HelpView.vue'
import { services } from '../data/services'

// Temporary placeholders until your group creates the remaining view files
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

export default createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', component: placeholder('Home') },
    { path: '/services', component: ServiceDirectoryPlaceholder },
    { path: '/services/:id', component: ServiceDetailView },
    { path: '/appointments', component: placeholder('My Appointments') },
    { path: '/queue', component: placeholder('Queue') },
    { path: '/help', component: HelpView },
    { path: '/:pathMatch(.*)*', redirect: '/' }, // unknown URL goes back to Home
  ],
})