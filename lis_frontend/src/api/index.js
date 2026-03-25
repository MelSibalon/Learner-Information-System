import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
})

// ---- Learners ----
export const learnersApi = {
  getAll: (params = {}) => api.get('/learners/', { params }),
  getById: (id) => api.get(`/learners/${id}/`),
  create: (data) => api.post('/learners/', data),
  update: (id, data) => api.put(`/learners/${id}/`, data),
  delete: (id) => api.delete(`/learners/${id}/`),
  getStats: () => api.get('/learners/stats/'),
}

// ---- Subjects ----
export const subjectsApi = {
  getAll: (params = {}) => api.get('/academics/subjects/', { params }),
  getById: (id) => api.get(`/academics/subjects/${id}/`),
  create: (data) => api.post('/academics/subjects/', data),
  update: (id, data) => api.put(`/academics/subjects/${id}/`, data),
  delete: (id) => api.delete(`/academics/subjects/${id}/`),
}

// ---- Sections ----
export const sectionsApi = {
  getAll: (params = {}) => api.get('/academics/sections/', { params }),
  getById: (id) => api.get(`/academics/sections/${id}/`),
  create: (data) => api.post('/academics/sections/', data),
  update: (id, data) => api.put(`/academics/sections/${id}/`, data),
  delete: (id) => api.delete(`/academics/sections/${id}/`),
}

// ---- Enrollments ----
export const enrollmentsApi = {
  getAll: (params = {}) => api.get('/academics/enrollments/', { params }),
  create: (data) => api.post('/academics/enrollments/', data),
  update: (id, data) => api.put(`/academics/enrollments/${id}/`, data),
  delete: (id) => api.delete(`/academics/enrollments/${id}/`),
}

// ---- Grades ----
export const gradesApi = {
  getAll: (params = {}) => api.get('/grades/', { params }),
  create: (data) => api.post('/grades/', data),
  update: (id, data) => api.put(`/grades/${id}/`, data),
  delete: (id) => api.delete(`/grades/${id}/`),
  getSummary: () => api.get('/grades/summary/'),
}

// ---- Attendance ----
export const attendanceApi = {
  getAll: (params = {}) => api.get('/attendance/', { params }),
  create: (data) => api.post('/attendance/', data),
  update: (id, data) => api.put(`/attendance/${id}/`, data),
  delete: (id) => api.delete(`/attendance/${id}/`),
  getTodaySummary: () => api.get('/attendance/today_summary/'),
  bulkCreate: (data) => api.post('/attendance/bulk_create/', data),
}

export default api
