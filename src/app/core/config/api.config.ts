export const API_CONFIG = {
  baseUrl: 'http://localhost:9095',

  auth: {
    login: '/auth/login',
    register: '/auth/register',
  },

  users: {
    base: '/users',
    getByEmail: (email: string) => `/users/search/${email}`,
    getById: (id: number) => `/users/${id}`,
    updateStatus: (userId: number) => `/users/${userId}/status`,
    updateProfile: (userId: number) => `/users/${userId}/profile`,
    documents: '/users/documents',
    searchDoctors: '/users/doctors/search',
  },

  patients: {
    base: '/api/patients',
    register: (userId: number) => `/api/patients/register/${userId}`,
    documents: '/api/patients/documents',
    allDocuments: '/api/patients/documents/all',
    updateDocumentStatus: (documentId: number) => `/api/patients/documents/${documentId}/status`,
    documentsByPatient: (patientId: number) => `/api/patients/${patientId}/documents`,
    update: (patientId: number) => `/api/patients/${patientId}`,
    updateStatus: (userId: number) => `/api/patients/${userId}/status`,
    getByUserId: (userId: number) => `/api/patients/user/${userId}`,
  },

  hospitals: {
    base: '/api/hospitals',
    getById: (id: number) => `/api/hospitals/${id}`,
    search: '/api/hospitals/search',
  },

  resources: {
    base: '/api/resources',
    getById: (id: number) => `/api/resources/${id}`,
  },

  appointments: {
    base: '/api/appointments',
    availability: '/api/appointments/availability',
    book: '/api/appointments/book',
    slots: (doctorId: number) => `/api/appointments/slots/${doctorId}`,
    doctors: '/api/appointments/doctors',
    allDoctors: '/api/appointments/doctors/all',
    byDoctor: (doctorId: number) => `/api/appointments/doctor/${doctorId}`,
    byPatient: (patientId: number) => `/api/appointments/patient/${patientId}`,
    scheduleByDoctor: (doctorId: number) => `/api/appointments/schedule/doctor/${doctorId}`,
    all: '/api/appointments/all',
    checkin: (id: number) => `/api/appointments/checkin/${id}`,
    confirm: (id: number) => `/api/appointments/${id}/confirm`,
    adminCancel: (id: number) => `/api/appointments/${id}/admin-cancel`,
    cancel: (id: number) => `/api/appointments/${id}/cancel`,
  },

  treatments: {
    base: '/api/treatments',
    byPatient: (patientId: number) => `/api/treatments/patient/${patientId}`,
    history: (patientId: number) => `/api/treatments/${patientId}/history`,
    updatePatient: (id: number) => `/api/treatments/patients/${id}`,
  },

  compliance: {
    base: '/api/compliance',
    auditLogs: '/api/compliance/audit-logs',
  },

  audits: {
    base: '/api/audits',
    getById: (auditId: number) => `/api/audits/${auditId}`,
  },

  reports: {
    base: '/api/reports',
    dashboard: '/api/reports/dashboard',
    getById: (id: number) => `/api/reports/${id}`,
  },

  notifications: {
    byUser: (userId: number) => `/api/notifications/user/${userId}`,
    unreadByUser: (userId: number) => `/api/notifications/user/${userId}/unread`,
    markRead: (id: number) => `/api/notifications/${id}/read`,
  },
} as const;
