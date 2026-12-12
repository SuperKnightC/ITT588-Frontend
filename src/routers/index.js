import { defineComponent, h } from 'vue'
import { createRouter, createWebHistory, RouterLink } from 'vue-router'
import MyAppointment from '../views/MyAppointment.vue'

// Lightweight placeholder for sibling team pages not yet implemented in this branch.
// Replace each entry with () => import('../views/<ViewName>.vue') once teammates finish their views.
function createTeamViewPlaceholder(viewName, ownerNote) {
  return defineComponent({
    name: `${viewName.replace(/\s+/g, '')}Placeholder`,
    setup() {
      return () =>
        h(
          'section',
          {
            class: 'app-card p-6 sm:p-8 max-w-2xl space-y-4',
            'aria-labelledby': 'placeholder-heading',
          },
          [
            h(
              'span',
              {
                class:
                  'inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold border',
                style: {
                  backgroundColor: 'var(--bg-surface-muted)',
                  color: 'var(--text-secondary)',
                  borderColor: 'var(--border-color)',
                },
              },
              'Teammate View Pending',
            ),
            h(
              'h1',
              {
                id: 'placeholder-heading',
                class: 'text-xl sm:text-2xl font-bold',
                style: { color: 'var(--text-primary)' },
              },
              viewName,
            ),
            h(
              'p',
              {
                class: 'text-sm',
                style: { color: 'var(--text-secondary)' },
              },
              ownerNote,
            ),
            h(
              RouterLink,
              {
                to: '/my-appointments',
                class: 'btn-primary inline-flex no-underline',
              },
              () => 'Go to My Appointments →',
            ),
          ],
        )
    },
  })
}

const routes = [
  {
    path: '/',
    redirect: '/my-appointments',
  },
  {
    path: '/home',
    name: 'Home',
    component: createTeamViewPlaceholder(
      'Home',
      'This view is reserved for the Home page team member (src/views/Home.vue).',
    ),
    meta: {
      title: 'Home',
      breadcrumb: 'Home',
    },
  },
  {
    path: '/services',
    name: 'ServiceDirectory',
    component: createTeamViewPlaceholder(
      'Service Directory',
      'This view is reserved for the Service Directory team member (src/views/ServiceDirectory.vue).',
    ),
    meta: {
      title: 'Service Directory',
      breadcrumb: 'Service Directory',
    },
  },
  {
    path: '/services/:serviceId',
    name: 'ServiceSlot',
    component: createTeamViewPlaceholder(
      'Service & Slot Details',
      'This view is reserved for the Service & Slot Details team member (src/views/ServiceSlot.Vue).',
    ),
    meta: {
      title: 'Service & Slot Details',
      breadcrumb: 'Service & Slot Details',
    },
  },
  {
    path: '/my-appointments',
    name: 'MyAppointments',
    component: MyAppointment,
    meta: {
      title: 'My Appointments',
      breadcrumb: 'My Appointments',
    },
  },
  {
    path: '/queue-summary',
    name: 'QueueSummary',
    component: createTeamViewPlaceholder(
      'Queue & Summary',
      'This view is reserved for the Queue & Summary team member (src/views/QueueSum.vue).',
    ),
    meta: {
      title: 'Queue & Summary',
      breadcrumb: 'Queue & Summary',
    },
  },
  {
    path: '/about-help',
    name: 'AboutHelp',
    component: createTeamViewPlaceholder(
      'About & Help',
      'This view is reserved for the About & Help team member (src/views/AboutHelp.vue).',
    ),
    meta: {
      title: 'About & Help',
      breadcrumb: 'About & Help',
    },
  },
  {
    path: '/:pathMatch(.*)*',
    redirect: '/my-appointments',
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

router.afterEach((to) => {
  const pageTitle = to.meta?.title ? `${to.meta.title} | ` : ''
  document.title = `${pageTitle}Campus Service Queue & Appointment Planner`
})

export default router
