import axios from 'axios'
import { EVENT_ID } from './constants.js'

const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080'

const api = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 60000,
})

// ── Events ───────────────────────────────────────────────────────────────────
export const getEvent    = (id = EVENT_ID) => api.get(`/api/events/${id}`)
export const createEvent = (data)          => api.post('/api/events', data)
export const updateEvent = (id = EVENT_ID, data) => api.put(`/api/events/${id}`, data)
export const verifyAdmin = (id = EVENT_ID, pin) =>
  api.post(`/api/events/${id}/verify-admin`, { adminPin: pin })

// ── Families ─────────────────────────────────────────────────────────────────
export const getFamilies  = (id = EVENT_ID)              => api.get(`/api/events/${id}/families`)
export const createFamily = (id = EVENT_ID, data)        => api.post(`/api/events/${id}/families`, data)
export const deleteFamily = (eventId = EVENT_ID, familyId) =>
  api.delete(`/api/events/${eventId}/families/${familyId}`)

// ── Participants ──────────────────────────────────────────────────────────────
export const getParticipants   = (eventId = EVENT_ID, familyId) =>
  api.get(`/api/events/${eventId}/families/${familyId}/participants`)
export const addParticipant    = (eventId = EVENT_ID, familyId, data) =>
  api.post(`/api/events/${eventId}/families/${familyId}/participants`, data)
export const deleteParticipant = (eventId = EVENT_ID, pid) =>
  api.delete(`/api/events/${eventId}/participants/${pid}`)

// ── Draw ─────────────────────────────────────────────────────────────────────
export const runDraw   = (eventId = EVENT_ID, adminPin) =>
  api.post(`/api/events/${eventId}/draw`, { adminPin })
export const resetDraw = (eventId = EVENT_ID, adminPin) =>
  api.post(`/api/events/${eventId}/reset-draw`, { adminPin })
export const revealAll = (eventId = EVENT_ID, adminPin) =>
  api.post(`/api/events/${eventId}/reveal-all`, { adminPin })

// ── Participant Reveal ────────────────────────────────────────────────────────
export const reveal = (eventId = EVENT_ID, participantId, pin) =>
  api.post(`/api/events/${eventId}/reveal`, { participantId, pin })

// ── Wishlist ──────────────────────────────────────────────────────────────────
export const updateWishlist = (eventId = EVENT_ID, pid, participantId, pin, wishlist) =>
  api.put(`/api/events/${eventId}/participants/${pid}/wishlist`, { participantId, pin, wishlist })

export default api
