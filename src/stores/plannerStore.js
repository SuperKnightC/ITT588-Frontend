import { reactive, computed } from 'vue'
import {
  SERVICES,
  SLOTS,
  SIMULATION_DATE,
  SIMULATION_DATE_LABEL,
  DEMO_USERS,
  APPOINTMENT_STATUSES,
} from '../data/seedData.js'

export { SIMULATION_DATE, SIMULATION_DATE_LABEL, DEMO_USERS, APPOINTMENT_STATUSES }

export const OFFICES = {
  North: {
    id: 'North',
    name: 'North Office',
    prefix: 'N',
  },
  South: {
    id: 'South',
    name: 'South Office',
    prefix: 'S',
  },
}

export const STORAGE_KEY = 'itt588.queue.v1'
export const SCHEMA_VERSION = 1

const serviceById = new Map(SERVICES.map((s) => [s.id, s]))
const slotById = new Map(SLOTS.map((s) => [s.id, s]))

function normalizeOfficeId(officeId) {
  if (officeId === 'North' || officeId === 'NORTH') return 'North'
  if (officeId === 'South' || officeId === 'SOUTH') return 'South'
  return officeId
}

function createDefaultState() {
  return {
    schemaVersion: SCHEMA_VERSION,
    selectedUserId: 'DEMO01',
    theme: 'light',
    nextSequenceByOffice: {
      North: 1,
      South: 1,
    },
    appointments: [],
  }
}

function toMinutes(hhmm) {
  const [h, m] = String(hhmm).split(':').map(Number)
  return h * 60 + m
}

function formatTicket(prefix, seq) {
  return `${prefix}-${String(seq).padStart(3, '0')}`
}

function validateStateShape(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return 'Saved state is not a valid JSON object.'
  }
  if (raw.schemaVersion !== SCHEMA_VERSION) {
    return `Unsupported schema version (${String(raw.schemaVersion)}).`
  }
  if (!DEMO_USERS.includes(raw.selectedUserId)) {
    return `Invalid selected user (${String(raw.selectedUserId)}).`
  }
  if (raw.theme !== 'light' && raw.theme !== 'high-contrast') {
    return `Invalid theme (${String(raw.theme)}).`
  }
  if (!raw.nextSequenceByOffice || typeof raw.nextSequenceByOffice !== 'object') {
    return 'Missing office sequence counters.'
  }
  for (const officeId of Object.keys(OFFICES)) {
    const seq = raw.nextSequenceByOffice[officeId] ?? raw.nextSequenceByOffice[officeId.toUpperCase()]
    if (!Number.isInteger(seq) || seq < 1) {
      return `Invalid sequence counter for ${officeId}.`
    }
  }
  if (!Array.isArray(raw.appointments)) {
    return 'Appointments collection is malformed.'
  }

  const seenIds = new Set()
  const activePerUserService = new Set()
  const occupancyBySlot = new Map()
  const issuedTicketsByOffice = new Map()
  const maxSeqByOffice = { North: 0, South: 0 }
  const intervalsByUser = new Map()

  for (const appt of raw.appointments) {
    if (!appt || typeof appt !== 'object') return 'Malformed appointment entry.'
    if (typeof appt.id !== 'string' || !appt.id.trim()) return 'Appointment missing valid ID.'
    if (seenIds.has(appt.id)) return `Duplicate appointment ID (${appt.id}).`
    seenIds.add(appt.id)

    if (!DEMO_USERS.includes(appt.userId)) return `Unknown demo user (${String(appt.userId)}).`
    if (!APPOINTMENT_STATUSES.includes(appt.status)) return `Invalid appointment status (${String(appt.status)}).`

    const slot = slotById.get(appt.slotId)
    if (!slot) return `Unknown slot ID (${String(appt.slotId)}).`
    const service = serviceById.get(slot.serviceId)
    if (!service) return `Unknown service reference for slot ${slot.id}.`

    const officeKey = normalizeOfficeId(service.officeId)
    const office = OFFICES[officeKey]

    if (appt.status === 'Booked') {
      if (appt.checkInSeq !== null || appt.ticketNumber !== null) {
        return `Booked appointment ${appt.id} cannot already hold a queue ticket.`
      }
    }

    if (appt.checkInSeq !== null) {
      if (!Number.isInteger(appt.checkInSeq) || appt.checkInSeq < 1) {
        return `Invalid check-in sequence on ${appt.id}.`
      }
      const expectedTicket = formatTicket(office.prefix, appt.checkInSeq)
      if (appt.ticketNumber !== expectedTicket) {
        return `Ticket number mismatch on ${appt.id}.`
      }
      const ticketSet = issuedTicketsByOffice.get(office.id) ?? new Set()
      if (ticketSet.has(appt.ticketNumber)) {
        return `Duplicate ticket number ${appt.ticketNumber} in ${office.name}.`
      }
      ticketSet.add(appt.ticketNumber)
      issuedTicketsByOffice.set(office.id, ticketSet)
      if (appt.checkInSeq > maxSeqByOffice[office.id]) {
        maxSeqByOffice[office.id] = appt.checkInSeq
      }
    } else if (appt.status === 'Checked In') {
      return `Checked In appointment ${appt.id} is missing a ticket sequence.`
    }

    if (appt.status !== 'Cancelled') {
      const userServiceKey = `${appt.userId}::${service.id}`
      if (activePerUserService.has(userServiceKey)) {
        return `Duplicate non-Cancelled booking for ${appt.userId} on ${service.id}.`
      }
      activePerUserService.add(userServiceKey)

      const count = (occupancyBySlot.get(slot.id) ?? 0) + 1
      if (count + slot.otherReserved > slot.capacity) {
        return `Slot ${slot.id} exceeds capacity.`
      }
      occupancyBySlot.set(slot.id, count)

      const userIntervals = intervalsByUser.get(appt.userId) ?? []
      const sStart = toMinutes(slot.startTime)
      const sEnd = toMinutes(slot.endTime)
      for (const existing of userIntervals) {
        if (existing.date === slot.date && sStart < existing.end && existing.start < sEnd) {
          return `Overlapping appointments detected for ${appt.userId}.`
        }
      }
      userIntervals.push({ date: slot.date, start: sStart, end: sEnd })
      intervalsByUser.set(appt.userId, userIntervals)
    }
  }

  for (const officeId of Object.keys(OFFICES)) {
    const seq = raw.nextSequenceByOffice[officeId] ?? raw.nextSequenceByOffice[officeId.toUpperCase()]
    if (seq <= maxSeqByOffice[officeId]) {
      return `Next sequence for ${officeId} is not above issued tickets.`
    }
  }

  return null
}

export const state = reactive({
  ...createDefaultState(),
  storageWarning: null,
  malformedError: null,
  lastBookedId: null,
  isMutating: false,
})

function applyThemeToDocument(theme) {
  if (typeof document !== 'undefined') {
    document.documentElement.dataset.theme = theme
  }
}

function loadFromStorage() {
  state.malformedError = null
  state.storageWarning = null
  if (typeof window === 'undefined') return

  let rawText = null
  try {
    rawText = window.localStorage.getItem(STORAGE_KEY)
  } catch {
    state.storageWarning =
      'Browser storage is blocked or unavailable. Changes work in this session but will not survive reload.'
    applyThemeToDocument(state.theme)
    return
  }

  if (rawText === null) {
    applyThemeToDocument(state.theme)
    return
  }

  try {
    const parsed = JSON.parse(rawText)
    const error = validateStateShape(parsed)
    if (error) {
      state.malformedError = `Saved data failed validation: ${error}`
      applyThemeToDocument(state.theme)
      return
    }
    state.schemaVersion = parsed.schemaVersion
    state.selectedUserId = parsed.selectedUserId
    state.theme = parsed.theme
    state.nextSequenceByOffice = {
      North: parsed.nextSequenceByOffice.North ?? parsed.nextSequenceByOffice.NORTH ?? 1,
      South: parsed.nextSequenceByOffice.South ?? parsed.nextSequenceByOffice.SOUTH ?? 1,
    }
    state.appointments = parsed.appointments.map((a) => ({ ...a }))
    applyThemeToDocument(state.theme)
  } catch {
    state.malformedError = 'Saved application data is corrupted or not valid JSON.'
    applyThemeToDocument(state.theme)
  }
}

function persistState() {
  if (typeof window === 'undefined') return true
  if (state.malformedError) return false
  try {
    const payload = {
      schemaVersion: SCHEMA_VERSION,
      selectedUserId: state.selectedUserId,
      theme: state.theme,
      nextSequenceByOffice: { ...state.nextSequenceByOffice },
      appointments: state.appointments.map((a) => ({ ...a })),
    }
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload))
    state.storageWarning = null
    return true
  } catch {
    state.storageWarning =
      'Browser storage could not be saved. Changes remain active in this session but will not survive reload.'
    return false
  }
}

loadFromStorage()

function generateAppointmentId() {
  const existing = new Set(state.appointments.map((a) => a.id))
  let counter = state.appointments.length + 1
  let candidate = `APT-${String(counter).padStart(3, '0')}`
  while (existing.has(candidate)) {
    counter += 1
    candidate = `APT-${String(counter).padStart(3, '0')}`
  }
  return candidate
}

export function getServiceById(serviceId) {
  return serviceById.get(serviceId) ?? null
}

export function getSlotById(slotId) {
  return slotById.get(slotId) ?? null
}

export function getOfficeById(officeId) {
  return OFFICES[normalizeOfficeId(officeId)] ?? null
}

export function getSlotsForService(serviceId) {
  return SLOTS.filter((s) => s.serviceId === serviceId)
}

export function getSlotOccupancy(slotId) {
  const slot = slotById.get(slotId)
  if (!slot) return { capacity: 0, otherReserved: 0, bookedCount: 0, remaining: 0 }
  const bookedCount = state.appointments.filter(
    (a) => a.slotId === slotId && a.status !== 'Cancelled',
  ).length
  const remaining = Math.max(0, slot.capacity - slot.otherReserved - bookedCount)
  return {
    capacity: slot.capacity,
    otherReserved: slot.otherReserved,
    bookedCount,
    remaining,
  }
}

export function getRemainingPlaces(slotOrId) {
  const slotId = typeof slotOrId === 'string' ? slotOrId : slotOrId?.id
  return getSlotOccupancy(slotId).remaining
}

export function findUserActiveServiceAppointment(userId, serviceId, excludeAppointmentId = null) {
  return (
    state.appointments.find((a) => {
      if (a.id === excludeAppointmentId) return false
      if (a.userId !== userId || a.status === 'Cancelled') return false
      const slot = slotById.get(a.slotId)
      return slot?.serviceId === serviceId
    }) ?? null
  )
}

export function findOverlappingAppointment(userId, candidateSlot, excludeAppointmentId = null) {
  const newStart = toMinutes(candidateSlot.startTime)
  const newEnd = toMinutes(candidateSlot.endTime)

  for (const appt of state.appointments) {
    if (appt.id === excludeAppointmentId) continue
    if (appt.userId !== userId || appt.status === 'Cancelled') continue
    const existingSlot = slotById.get(appt.slotId)
    if (!existingSlot || existingSlot.date !== candidateSlot.date) continue
    const existingStart = toMinutes(existingSlot.startTime)
    const existingEnd = toMinutes(existingSlot.endTime)
    if (newStart < existingEnd && existingStart < newEnd) {
      return { appointment: appt, slot: existingSlot, service: serviceById.get(existingSlot.serviceId) }
    }
  }
  return null
}

export function getOfficeQueue(officeId) {
  const targetOffice = normalizeOfficeId(officeId)
  return state.appointments
    .filter((a) => {
      if (a.status !== 'Checked In') return false
      const slot = slotById.get(a.slotId)
      const service = slot ? serviceById.get(slot.serviceId) : null
      return normalizeOfficeId(service?.officeId) === targetOffice
    })
    .sort((a, b) => (a.checkInSeq ?? 0) - (b.checkInSeq ?? 0))
}

export function getQueuePosition(appointmentId) {
  const appt = state.appointments.find((a) => a.id === appointmentId)
  if (!appt || appt.status !== 'Checked In') return null
  const slot = slotById.get(appt.slotId)
  const service = slot ? serviceById.get(slot.serviceId) : null
  if (!service) return null

  const officeId = normalizeOfficeId(service.officeId)
  const queue = getOfficeQueue(officeId)
  const index = queue.findIndex((item) => item.id === appointmentId)
  if (index === -1) return null
  return {
    officeId,
    officeName: OFFICES[officeId]?.name ?? officeId,
    position: index + 1,
    aheadCount: index,
    totalInQueue: queue.length,
  }
}

export function setSelectedUser(userId) {
  if (!DEMO_USERS.includes(userId)) {
    return { ok: false, message: 'Invalid demo user selected.' }
  }
  state.selectedUserId = userId
  persistState()
  return { ok: true, userId }
}

export function setTheme(theme) {
  if (theme !== 'light' && theme !== 'high-contrast') {
    return { ok: false, message: 'Unsupported theme.' }
  }
  state.theme = theme
  applyThemeToDocument(theme)
  persistState()
  return { ok: true, theme }
}

export function toggleTheme() {
  return setTheme(state.theme === 'light' ? 'high-contrast' : 'light')
}

export function clearLastBooked() {
  state.lastBookedId = null
}

export function bookSlot(slotId) {
  if (state.isMutating) {
    return { ok: false, message: 'Booking already in progress. Please wait.' }
  }
  state.isMutating = true
  try {
    const slot = slotById.get(slotId)
    if (!slot) {
      return { ok: false, message: `Unknown slot ID (${String(slotId)}).` }
    }
    const service = serviceById.get(slot.serviceId)
    if (!service) {
      return { ok: false, message: 'Associated service could not be found.' }
    }

    const { remaining } = getSlotOccupancy(slot.id)
    if (remaining <= 0) {
      return {
        ok: false,
        message: `Slot ${slot.startTime}–${slot.endTime} for ${service.title} is already full.`,
      }
    }

    const existingForService = findUserActiveServiceAppointment(state.selectedUserId, service.id)
    if (existingForService) {
      return {
        ok: false,
        message: `${state.selectedUserId} already has a ${existingForService.status} appointment for ${service.title}. Cancel it before booking another slot for the same service.`,
      }
    }

    const conflict = findOverlappingAppointment(state.selectedUserId, slot)
    if (conflict) {
      return {
        ok: false,
        message: `Time conflict: ${slot.startTime}–${slot.endTime} overlaps with ${conflict.service?.title ?? 'another booking'} (${conflict.slot.startTime}–${conflict.slot.endTime}).`,
      }
    }

    const now = new Date().toISOString()
    const appointment = {
      id: generateAppointmentId(),
      userId: state.selectedUserId,
      slotId: slot.id,
      status: 'Booked',
      createdAt: now,
      updatedAt: now,
      checkInSeq: null,
      ticketNumber: null,
    }

    state.appointments.push(appointment)
    state.lastBookedId = appointment.id
    persistState()

    const office = getOfficeById(service.officeId)
    return {
      ok: true,
      appointment,
      message: `Booked ${service.title} at ${office.name} on 7 December 2026 (${slot.startTime}–${slot.endTime}) for ${state.selectedUserId}.`,
    }
  } finally {
    state.isMutating = false
  }
}

export function rescheduleAppointment(appointmentId, newSlotId) {
  const appt = state.appointments.find((a) => a.id === appointmentId)
  if (!appt) {
    return { ok: false, message: `Appointment ${String(appointmentId)} was not found.` }
  }
  if (appt.userId !== state.selectedUserId) {
    return { ok: false, message: `Access blocked: ${appt.id} belongs to ${appt.userId}.` }
  }
  if (appt.status !== 'Booked') {
    return {
      ok: false,
      message: `Only Booked appointments can be rescheduled (${appt.id} is ${appt.status}).`,
    }
  }

  const oldSlot = slotById.get(appt.slotId)
  const newSlot = slotById.get(newSlotId)
  if (!oldSlot || !newSlot) {
    return { ok: false, message: 'Selected slot does not exist.' }
  }
  if (newSlot.serviceId !== oldSlot.serviceId) {
    return { ok: false, message: 'Rescheduling must stay within the same service.' }
  }
  if (newSlot.id === oldSlot.id) {
    return { ok: false, message: 'Please choose a different slot from the current time.' }
  }

  const { remaining } = getSlotOccupancy(newSlot.id)
  if (remaining <= 0) {
    return {
      ok: false,
      message: `Slot ${newSlot.startTime}–${newSlot.endTime} is full. Original booking kept unchanged.`,
    }
  }

  const conflict = findOverlappingAppointment(appt.userId, newSlot, appt.id)
  if (conflict) {
    return {
      ok: false,
      message: `Time conflict with ${conflict.service?.title ?? 'another booking'} (${conflict.slot.startTime}–${conflict.slot.endTime}). Original booking kept unchanged.`,
    }
  }

  appt.slotId = newSlot.id
  appt.updatedAt = new Date().toISOString()
  persistState()

  const service = serviceById.get(newSlot.serviceId)
  return {
    ok: true,
    appointment: appt,
    message: `Rescheduled ${service?.title ?? appt.id} from ${oldSlot.startTime}–${oldSlot.endTime} to ${newSlot.startTime}–${newSlot.endTime}.`,
  }
}

export function checkInAppointment(appointmentId) {
  const appt = state.appointments.find((a) => a.id === appointmentId)
  if (!appt) {
    return { ok: false, message: `Appointment ${String(appointmentId)} was not found.` }
  }
  if (appt.userId !== state.selectedUserId) {
    return { ok: false, message: `Access blocked: ${appt.id} belongs to ${appt.userId}.` }
  }
  if (appt.status !== 'Booked') {
    return {
      ok: false,
      message: `Cannot check in: ${appt.id} is currently ${appt.status}.`,
    }
  }

  const slot = slotById.get(appt.slotId)
  const service = slot ? serviceById.get(slot.serviceId) : null
  const office = service ? getOfficeById(service.officeId) : null
  if (!slot || !service || !office) {
    return { ok: false, message: 'Invalid slot or office reference for check-in.' }
  }

  const seq = state.nextSequenceByOffice[office.id]
  const ticketNumber = formatTicket(office.prefix, seq)
  state.nextSequenceByOffice[office.id] = seq + 1

  appt.status = 'Checked In'
  appt.checkInSeq = seq
  appt.ticketNumber = ticketNumber
  appt.updatedAt = new Date().toISOString()
  persistState()

  const queueInfo = getQueuePosition(appt.id)
  return {
    ok: true,
    appointment: appt,
    queueInfo,
    message: `Checked in ${service.title}. Ticket ${ticketNumber} assigned (${office.name}, position #${queueInfo?.position ?? 1}).`,
  }
}

export function cancelAppointment(appointmentId) {
  const appt = state.appointments.find((a) => a.id === appointmentId)
  if (!appt) {
    return { ok: false, message: `Appointment ${String(appointmentId)} was not found.` }
  }
  if (appt.userId !== state.selectedUserId) {
    return { ok: false, message: `Access blocked: ${appt.id} belongs to ${appt.userId}.` }
  }
  if (appt.status !== 'Booked' && appt.status !== 'Checked In') {
    return {
      ok: false,
      message: `${appt.status} appointments are read-only and cannot be cancelled.`,
    }
  }

  const wasCheckedIn = appt.status === 'Checked In'
  const oldTicket = appt.ticketNumber
  const slot = slotById.get(appt.slotId)
  const service = slot ? serviceById.get(slot.serviceId) : null

  appt.status = 'Cancelled'
  appt.updatedAt = new Date().toISOString()
  persistState()

  return {
    ok: true,
    appointment: appt,
    message: wasCheckedIn
      ? `Cancelled ${service?.title ?? appt.id}. Slot ${slot?.startTime ?? ''} released and ticket ${oldTicket} removed from the queue.`
      : `Cancelled ${service?.title ?? appt.id}. Slot ${slot?.startTime ?? ''} is now available again.`,
  }
}

export function serveNext(officeId) {
  const targetOffice = normalizeOfficeId(officeId)
  const office = OFFICES[targetOffice]
  if (!office) {
    return { ok: false, message: `Unknown office (${String(officeId)}).` }
  }
  const queue = getOfficeQueue(targetOffice)
  if (queue.length === 0) {
    return { ok: false, message: `${office.name} queue is empty. No changes made.` }
  }

  const nextAppt = queue[0]
  nextAppt.status = 'Completed'
  nextAppt.updatedAt = new Date().toISOString()
  persistState()

  const slot = slotById.get(nextAppt.slotId)
  const service = slot ? serviceById.get(slot.serviceId) : null
  return {
    ok: true,
    appointment: nextAppt,
    message: `Served ${nextAppt.ticketNumber} (${nextAppt.userId} - ${service?.title ?? nextAppt.slotId}) in ${office.name}.`,
  }
}

export function resetDemo() {
  const fresh = createDefaultState()
  state.schemaVersion = fresh.schemaVersion
  state.selectedUserId = fresh.selectedUserId
  state.theme = fresh.theme
  state.nextSequenceByOffice = { ...fresh.nextSequenceByOffice }
  state.appointments = []
  state.lastBookedId = null
  state.malformedError = null
  applyThemeToDocument(state.theme)
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh))
      state.storageWarning = null
    } catch {
      state.storageWarning =
        'Browser storage is blocked. Demo was reset in memory for this session only.'
    }
  }
  return { ok: true, message: 'Demo state reset: 0 appointments, sequences at 1, user DEMO01, light theme.' }
}

export function retryLoadStorage() {
  loadFromStorage()
  return { ok: !state.malformedError, malformedError: state.malformedError }
}

export const loadState = retryLoadStorage
export const saveState = persistState

export function usePlannerStore() {
  const selectedUserAppointments = computed(() =>
    state.appointments
      .filter((a) => a.userId === state.selectedUserId)
      .map((appt) => {
        const slot = slotById.get(appt.slotId)
        const service = slot ? serviceById.get(slot.serviceId) : null
        const office = service ? getOfficeById(service.officeId) : null
        const queueInfo = appt.status === 'Checked In' ? getQueuePosition(appt.id) : null
        return {
          ...appt,
          slot,
          service,
          office,
          queueInfo,
        }
      })
      .sort((a, b) => {
        const timeA = a.slot?.startTime ?? ''
        const timeB = b.slot?.startTime ?? ''
        return timeA.localeCompare(timeB) || b.createdAt.localeCompare(a.createdAt)
      }),
  )

  const selectedUserCounts = computed(() => {
    let booked = 0
    let checkedIn = 0
    let completed = 0
    let cancelled = 0
    for (const appt of state.appointments) {
      if (appt.userId !== state.selectedUserId) continue
      if (appt.status === 'Booked') booked += 1
      else if (appt.status === 'Checked In') checkedIn += 1
      else if (appt.status === 'Completed') completed += 1
      else if (appt.status === 'Cancelled') cancelled += 1
    }
    return {
      total: booked + checkedIn + completed + cancelled,
      active: booked + checkedIn,
      booked,
      checkedIn,
      completed,
      cancelled,
    }
  })

  const lastBookedAppointment = computed(() => {
    if (!state.lastBookedId) return null
    return (
      selectedUserAppointments.value.find((a) => a.id === state.lastBookedId) ?? null
    )
  })

  return {
    state,
    SIMULATION_DATE,
    DEMO_USERS,
    OFFICES,
    SERVICES,
    SLOTS,
    selectedUserAppointments,
    selectedUserCounts,
    lastBookedAppointment,
    getServiceById,
    getSlotById,
    getOfficeById,
    getSlotsForService,
    getSlotOccupancy,
    getRemainingPlaces,
    findUserActiveServiceAppointment,
    findOverlappingAppointment,
    getOfficeQueue,
    getQueuePosition,
    setSelectedUser,
    setTheme,
    toggleTheme,
    clearLastBooked,
    bookSlot,
    rescheduleAppointment,
    checkInAppointment,
    cancelAppointment,
    serveNext,
    resetDemo,
    retryLoadStorage,
  }
}
