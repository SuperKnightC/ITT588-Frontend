export const SIMULATION_DATE = '2026-12-07'
export const SIMULATION_DATE_LABEL = '7 December 2026'

export const DEMO_USERS = ['DEMO01', 'DEMO02', 'DEMO03']

export const CATEGORIES = ['Academic', 'IT Support', 'Student Services']

export const OFFICES = {
  NORTH: {
    id: 'NORTH',
    name: 'North Office',
    prefix: 'N',
  },
  SOUTH: {
    id: 'SOUTH',
    name: 'South Office',
    prefix: 'S',
  },
}

export const APPOINTMENT_STATUSES = ['Booked', 'Checked In', 'Completed', 'Cancelled']

export const SERVICES = [
  {
    id: 'S001',
    title: 'Academic Advising & Course Plan',
    description:
      'Review semester course registration, credit load rules, and study plan adjustments with an academic advisor.',
    category: 'Academic',
    officeId: 'NORTH',
    checklist: [
      'Student demo ID reference (DEMO01–DEMO03)',
      'Draft list of courses for semester registration',
      'Latest academic transcript summary',
    ],
    imagePath: '/icons.svg',
  },
  {
    id: 'S002',
    title: 'Student Records & Verification',
    description:
      'Request official enrolment confirmation letters, update student status records, and verify academic documentation.',
    category: 'Student Services',
    officeId: 'NORTH',
    checklist: [
      'Student demo ID reference',
      'Name of receiving institution or purpose of letter',
      'Supporting enrolment reference if applicable',
    ],
    imagePath: '/icons.svg',
  },
  {
    id: 'S003',
    title: 'Examination & Credit Appeal Desk',
    description:
      'Submit credit transfer inquiries, exam timetable clash requests, and assessment appeal forms.',
    category: 'Academic',
    officeId: 'SOUTH',
    checklist: [
      'Course code and assessment details',
      'Previous syllabus outline for credit transfer',
      'Exam slip or clash timetable screenshot',
    ],
    imagePath: '/icons.svg',
  },
  {
    id: 'S004',
    title: 'Campus Wi-Fi & Portal Access',
    description:
      'Troubleshoot university account login, multi-factor reset, and campus wireless network onboarding.',
    category: 'IT Support',
    officeId: 'NORTH',
    checklist: [
      'Device ready for wireless configuration',
      'University portal username',
      'Error message or code observed during sign-in',
    ],
    imagePath: '/icons.svg',
  },
  {
    id: 'S005',
    title: 'Lab Software & Device Support',
    description:
      'Get assistance with licensed coursework software installation, VPN setup, and lab workstation access.',
    category: 'IT Support',
    officeId: 'SOUTH',
    checklist: [
      'Course code requiring lab software',
      'Operating system and device model',
      'Backup of important local files before troubleshooting',
    ],
    imagePath: '/icons.svg',
  },
  {
    id: 'S006',
    title: 'Financial Aid & Bursary Counter',
    description:
      'Consult on tuition fee instalments, scholarship disbursement status, and student welfare assistance.',
    category: 'Student Services',
    officeId: 'SOUTH',
    checklist: [
      'Fee statement or invoice number',
      'Scholarship or sponsor reference letter',
      'Supporting income or welfare documentation',
    ],
    imagePath: '/icons.svg',
  },
]

const SLOT_WINDOWS = [
  { startTime: '09:00', endTime: '09:20' },
  { startTime: '09:20', endTime: '09:40' },
  { startTime: '09:40', endTime: '10:00' },
  { startTime: '10:00', endTime: '10:20' },
]

// 24 slots: T001..T024 (4 per service). One seeded full slot (T024) per F01.
export const SLOTS = SERVICES.flatMap((service, serviceIndex) =>
  SLOT_WINDOWS.map((window, slotIndex) => {
    const num = serviceIndex * 4 + slotIndex + 1
    const id = `T${String(num).padStart(3, '0')}`
    return {
      id,
      serviceId: service.id,
      date: SIMULATION_DATE,
      startTime: window.startTime,
      endTime: window.endTime,
      capacity: 1,
      otherReserved: id === 'T024' ? 1 : 0,
    }
  }),
)
