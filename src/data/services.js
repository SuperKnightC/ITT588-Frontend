export const services = [
  { id: 'S001', title: 'Academic advising', category: 'Academic', officeId: 'North',
    description: 'Plan your course load.',
    checklist: ['Bring your course plan', 'List your questions'] },
  { id: 'S002', title: 'Wi-Fi and account help', category: 'IT Support', officeId: 'North',
    description: 'Fix login and network issues.',
    checklist: ['Bring your device', 'Note the error message'] },
  { id: 'S003', title: 'Exam and results enquiry', category: 'Academic', officeId: 'South',
    description: 'Ask about timetables and results.',
    checklist: ['Bring your student ID', 'Write down the course code'] },
  { id: 'S004', title: 'Laptop and device clinic', category: 'IT Support', officeId: 'South',
    description: 'Check software and setup.',
    checklist: ['Back up your files', 'Bring your charger'] },
  { id: 'S005', title: 'Student ID and letters', category: 'Student Services', officeId: 'North',
    description: 'Request cards and letters.',
    checklist: ['Bring a passport photo', 'State the letter purpose'] },
  { id: 'S006', title: 'Career guidance', category: 'Student Services', officeId: 'South',
    description: 'Get help with CVs and plans.',
    checklist: ['Bring your CV', 'Think of your target job'] },
]

const times = [['09:00', '09:20'], ['09:20', '09:40'], ['09:40', '10:00'], ['10:00', '10:20']]

// 24 slots: S001 gets T001-T004, S002 gets T005-T008, and so on.
export const slots = services.flatMap((s, i) =>
  times.map(([startTime, endTime], j) => ({
    id: 'T' + String(i * 4 + j + 1).padStart(3, '0'),
    serviceId: s.id,
    date: '2026-12-07',
    startTime,
    endTime,
    capacity: 1,
    otherReserved: s.id === 'S004' && j === 2 ? 1 : 0, // the one seeded full slot
  }))
)