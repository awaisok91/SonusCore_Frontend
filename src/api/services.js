// SAVE AS: src/api/services.js  (REPLACE EXISTING FILE)

import api from './axios'

// ── Auth ──────────────────────────────────────────────────────────
export const register = (data) => api.post('/register', data)
export const login    = (data) => api.post('/login', data)
export const logout   = ()     => api.post('/logout')
export const getMe    = ()     => api.get('/me')

// ── Meetings ──────────────────────────────────────────────────────
export const getMeetings   = ()    => api.get('/meetings')
export const getMeeting    = (id)  => api.get(`/meetings/${id}`)
export const deleteMeeting = (id)  => api.delete(`/meetings/${id}`)

export const uploadMeeting = (formData, onProgress) =>
  api.post('/meetings', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress: (e) => {
      if (onProgress) onProgress(Math.round((e.loaded * 100) / e.total))
    }
  })

// ── Live Recording (Chrome Extension) ────────────────────────────
export const createLiveMeeting  = (title) =>
  api.post('/meetings/create-live', { title })

export const uploadRecording    = (formData, onProgress) =>
  api.post('/meetings/upload-recording', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress: (e) => {
      if (onProgress) onProgress(Math.round((e.loaded * 100) / e.total))
    }
  })

export const sendLiveUpdate     = (meetingId, durationSeconds) =>
  api.post(`/meetings/${meetingId}/live-update`, {
    duration_seconds: durationSeconds
  })