// ── Shared API types ──

export interface ApiError {
  status: number;
  message: string;
  timestamp?: string | number;
  path?: string;
}

// ── Auth DTOs ──

export interface LoginRequest {
  email: string;
  password: string;
}

export interface PatientRegisterRequest {
  name: string;
  dob: string;
  gender: string;
  address: string;
  contactInfo: string;
  email: string;
  password: string;
}

export interface PatientResponse {
  patientID: number;
  patientId?: number;
  userID: number;
  userId?: number;
  name: string;
  dob: string;
  gender: string;
  address: string;
  contactInfo: string;
  status: string;
  email?: string;
}

// ── User DTOs ──

export interface UserResponse {
  userID: number;
  name: string;
  role: string;
  email: string;
  phone: string;
  status: string;
  address?: string;
  contactInfo?: string;
}

export interface UserStatusRequest {
  status: string;
}

export interface UserProfileUpdateRequest {
  name?: string;
  email?: string;
  address: string;
  contactInfo: string;
}

export interface UserProfileResponse {
  userId: number;
  name: string;
  email: string;
  address: string;
  contactInfo: string;
  status: string;
}

export interface DocumentUploadRequest {
  patientID: number;
  docType: string;
  fileURI: string;
}

export interface DocumentStatusRequest {
  status: string;
}

export interface DocumentResponse {
  documentID: number;
  patientID: number;
  docType: string;
  fileURI: string;
  uploadedDate: string;
  verificationStatus: string;
}

export interface DoctorSearchDTO {
  id: number;
  name: string;
  specialization: string;
}

// ── Hospital DTOs ──

export interface HospitalRequest {
  name: string;
  location: string;
  capacity: number;
  status: string;
}

export interface HospitalResponse {
  hospitalID: number;
  name: string;
  location: string;
  capacity: number;
  status: string;
}

// ── Resource DTOs ──

export interface ResourceRequest {
  hospitalID: number;
  type: string;
  quantity: number;
  status: string;
}

export interface ResourceResponse {
  resourceID: number;
  hospitalID: number;
  hospitalName: string;
  type: string;
  quantity: number;
  status: string;
}

// ── Appointment DTOs ──

export interface AvailabilityRequest {
  doctorid: number;
  date: string;
  slotPeriod: number[];
}

export interface BookingRequest {
  patientid: number;
  scheduleid: number;
  requestedTime: string;
}

export interface AppointmentDTO {
  appointmentid: number;
  date: string;
  status: string;
  time: string;
  doctorid: number;
  hospitalid: number;
  patientid: number;
}

export interface SlotResponseDTO {
  scheduleid: number;
  timeRange: string;
}

export interface ScheduleResponseDTO {
  scheduleid: number;
  doctorid: number;
  availableDate: string;
  startHour: number;
  timeRange: string;
  status: string;
}

// ── Treatment DTOs ──

export interface TreatmentRequest {
  patientId: number;
  doctorId: number;
  diagnosis: string;
  prescription: string;
  status: string;
}

export interface TreatmentUpdateRequest {
  patientId: number;
  doctorId: number;
  diagnosis: string;
  prescription: string;
  status: string;
}

export interface TreatmentResponse {
  treatmentID: number;
  patientID: number;
  doctorID: number;
  patientName: string;
  doctorName: string;
  diagnosis: string;
  prescription: string;
  status: string;
  date: string;
}

export interface MedicalHistoryDTO {
  patientId: number;
  patientName: string;
  treatments: TreatmentResponse[];
}

// ── Compliance DTOs ──

export interface ComplianceRequest {
  entityId: string;
  type: string;
  result: string;
  notes: string;
  date: string;
}

export interface ComplianceResponse {
  complianceID: number;
  entityId: string;
  type: string;
  result: string;
  date: string;
  notes: string;
}

export interface AuditLogResponse {
  auditLogID: number;
  userId: number;
  userName: string;
  action: string;
  resource: string;
  timestamp: string;
}

// ── Audit DTOs ──

export interface AuditRequest {
  officerId: number;
  scope: string;
  findings: string;
  status: string;
}

export interface AuditResponse {
  auditID: number;
  officerId: number;
  officerName: string;
  scope: string;
  findings: string;
  date: string;
  status: string;
}

// ── User (raw from GET /users/login/{email}) ──

export interface User {
  userID: number;
  name: string;
  email: string;
  role: string;
  phone?: string;
  status?: string;
  address?: string;
  contactInfo?: string;
}

// ── Reporting DTOs ──

export interface DashboardSummary {
  totalPatients: number;
  totalDoctors: number;
  totalAppointments: number;
  pendingAppointments: number;
  completedAppointments: number;
  cancelledAppointments: number;
  totalTreatments: number;
  totalHospitals: number;
  totalBeds: number;
  compliancePass: number;
  complianceFail: number;
  compliancePending: number;
  totalComplianceChecks: number;
  openComplianceChecks: number;
  attentionNeeded: number;
  failedCompliance: number;
}

export interface ReportRequest {
  title: string;
  type: string;
}

export interface ReportResponse {
  reportId: number;
  title: string;
  type: string;
  generatedBy: number;
  generatedAt: string;
  data: string;
}

export interface NotificationDTO {
  notificationId: number;
  userId: number;
  entityId: number;
  message: string;
  category: string;
  status: string;
  createdDate: string;
}
