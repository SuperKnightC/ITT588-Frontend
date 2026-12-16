import { reactive } from 'vue'
import { SLOTS } from './data/seedData.js'

const STORAGE_KEY = 'itt588.queue.v1'

export const state = reactive({
  selectedUserId: 'DEMO01',
  theme: 'light',
  appointments: [],
  nextSequenceByOffice: { North: 1, South: 1 },
  schemaVersion: 1,
  storageWarning: '',
})

// Load saved data from localStorage when the app starts
export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return
    const saved = JSON.parse(raw)
    if (Array.isArray(saved.appointments)) state.appointments = saved.appointments
    if (saved.selectedUserId) state.selectedUserId = saved.selectedUserId
    if (saved.theme) state.theme = saved.theme
    if (saved.nextSequenceByOffice) state.nextSequenceByOffice = saved.nextSequenceByOffice
  } catch {
    state.storageWarning = 'Saved browser data could not be loaded. Starting with empty records.'
  }
}

// Save current state to localStorage
export function saveState() {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        selectedUserId: state.selectedUserId,
        theme: state.theme,
        appointments: state.appointments,
        nextSequenceByOffice: state.nextSequenceByOffice,
        schemaVersion: state.schemaVersion,
      })
    )
    state.storageWarning = ''
  } catch {
    state.storageWarning = 'Browser storage is unavailable. Changes will not survive a reload.'
  }
}

// Section 5 formula: remaining = 1 - otherReserved - non-Cancelled bookings in this slot
export function getRemainingPlaces(slot) {
  const taken = state.appointments.filter(
    a => a.slotId === slot.id && a.status !== 'Cancelled'
  ).length
  return 1 - slot.otherReserved - taken
}

// Book a slot for the currently selected demo user (F04 & F05)
export function bookSlot(slotId) {
  const slot = SLOTS.find(s => s.id === slotId)
  if (!slot) {
    return { ok: false, message: 'Slot not found.' }
  }

  // 1. Check capacity
  if (getRemainingPlaces(slot) <= 0) {
    return { ok: false, message: 'This slot is already full.' }
  }

  // 2. Reject duplicate active booking for the same service (also stops double-click)
  const alreadyBookedService = state.appointments.some(a => {
    if (a.userId !== state.selectedUserId || a.status === 'Cancelled') return false
    const bookedSlot = SLOTS.find(s => s.id === a.slotId)
    return bookedSlot && bookedSlot.serviceId === slot.serviceId
  })
  if (alreadyBookedService) {
    return { ok: false, message: 'You already have an active booking for this service.' }
  }

  // 3. Reject overlapping times on the same date (adjacent times are allowed)
  const hasOverlap = state.appointments.some(a => {
    if (a.userId !== state.selectedUserId || a.status === 'Cancelled') return false
    const bookedSlot = SLOTS.find(s => s.id === a.slotId)
    if (!bookedSlot || bookedSlot.date !== slot.date) return false
    return slot.startTime < bookedSlot.endTime && bookedSlot.startTime < slot.endTime
  })
  if (hasOverlap) {
    return { ok: false, message: 'This time overlaps with another appointment you already booked.' }
  }

  // 4. Create the Booked appointment and save
  const now = new Date().toISOString()
  const appointment = {
    id: 'A' + String(state.appointments.length + 1).padStart(3, '0'),
    userId: state.selectedUserId,
    slotId: slot.id,
    status: 'Booked',
    createdAt: now,
    updatedAt: now,
    checkInSeq: null,
    ticketNumber: null,
  }

  state.appointments.push(appointment)
  saveState()
  return { ok: true, appointment }
}

loadState()
