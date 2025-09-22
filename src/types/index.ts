/**
 * TIPOS E INTERFACES GLOBAIS
 * Sistema Oral Prime Flow
 */

import { Request } from 'express';

// =====================================================
// TIPOS BÁSICOS
// =====================================================

export type UserRole = 'admin' | 'patient';
export type AppointmentStatus = 'pending' | 'confirmed' | 'cancelled' | 'completed' | 'no_show';
export type ExceptionType = 'unavailable' | 'special_hours';
export type SettingDataType = 'string' | 'number' | 'boolean' | 'json';
export type DayOfWeek = 0 | 1 | 2 | 3 | 4 | 5 | 6; // 0=Domingo, 6=Sábado

// =====================================================
// INTERFACES DE ENTIDADES
// =====================================================

export interface User {
  id: number;
  email: string;
  password: string;
  name: string;
  phone?: string;
  date_of_birth?: string;
  cpf?: string;
  role: UserRole;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface UserPublic extends Omit<User, 'password'> {}

export interface Dentist {
  id: number;
  name: string;
  cro: string;
  specialties?: string;
  phone?: string;
  email?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Service {
  id: number;
  name: string;
  description?: string;
  duration_minutes: number;
  price: number;
  category?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Appointment {
  id: number;
  patient_id: number;
  dentist_id: number;
  service_id: number;
  appointment_date: string;
  appointment_time: string;
  end_time: string;
  status: AppointmentStatus;
  notes?: string;
  cancellation_reason?: string;
  total_price?: number;
  created_by?: number;
  confirmed_by?: number;
  cancelled_by?: number;
  created_at: string;
  updated_at: string;
}

export interface AppointmentDetailed extends Appointment {
  patient_name: string;
  patient_phone?: string;
  patient_email: string;
  dentist_name: string;
  dentist_cro: string;
  service_name: string;
  duration_minutes: number;
  service_category?: string;
}

export interface DentistAvailability {
  id: number;
  dentist_id: number;
  day_of_week: DayOfWeek;
  start_time: string;
  end_time: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface ScheduleException {
  id: number;
  dentist_id: number;
  exception_date: string;
  start_time?: string;
  end_time?: string;
  type: ExceptionType;
  reason?: string;
  created_at: string;
}

export interface RefreshToken {
  id: number;
  user_id: number;
  token: string;
  expires_at: string;
  is_revoked: boolean;
  created_at: string;
}

export interface AuditLog {
  id: number;
  user_id?: number;
  action: string;
  table_name: string;
  record_id?: number;
  old_values?: any;
  new_values?: any;
  ip_address?: string;
  user_agent?: string;
  created_at: string;
}

export interface SystemSetting {
  id: number;
  setting_key: string;
  setting_value?: string;
  description?: string;
  data_type: SettingDataType;
  is_public: boolean;
  updated_by?: number;
  created_at: string;
  updated_at: string;
}

// =====================================================
// INTERFACES DE REQUEST/RESPONSE
// =====================================================

export interface AuthenticatedRequest extends Request {
  user?: UserPublic;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  name: string;
  phone?: string;
  date_of_birth?: string;
  cpf?: string;
}

export interface CreateAppointmentRequest {
  dentist_id: number;
  service_id: number;
  appointment_date: string;
  appointment_time: string;
  notes?: string;
}

export interface UpdateAppointmentRequest {
  appointment_date?: string;
  appointment_time?: string;
  notes?: string;
  status?: AppointmentStatus;
  cancellation_reason?: string;
}

export interface CreateServiceRequest {
  name: string;
  description?: string;
  duration_minutes: number;
  price: number;
  category?: string;
}

export interface UpdateServiceRequest extends Partial<CreateServiceRequest> {
  is_active?: boolean;
}

export interface CreateDentistRequest {
  name: string;
  cro: string;
  specialties?: string;
  phone?: string;
  email?: string;
}

export interface UpdateDentistRequest extends Partial<CreateDentistRequest> {
  is_active?: boolean;
}

export interface UpdateUserRequest {
  name?: string;
  phone?: string;
  date_of_birth?: string;
  cpf?: string;
}

export interface ChangePasswordRequest {
  current_password: string;
  new_password: string;
}

// =====================================================
// INTERFACES DE RESPOSTA DA API
// =====================================================

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
  code?: string;
}

export interface PaginatedResponse<T = any> {
  success: boolean;
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

export interface AuthResponse {
  user: UserPublic;
  accessToken: string;
  refreshToken: string;
  expiresIn: string;
}

// =====================================================
// INTERFACES PARA CALENDAR (FULLCALENDAR)
// =====================================================

export interface CalendarEvent {
  id: string;
  title: string;
  start: string;
  end: string;
  backgroundColor?: string;
  borderColor?: string;
  textColor?: string;
  extendedProps?: {
    patient_name: string;
    dentist_name: string;
    service_name: string;
    status: AppointmentStatus;
    phone?: string;
    notes?: string;
    total_price?: number;
  };
}

// =====================================================
// INTERFACES PARA VALIDAÇÃO
// =====================================================

export interface ValidationError {
  field: string;
  message: string;
  code: string;
}

export interface ApiError extends Error {
  statusCode: number;
  code: string;
  details?: ValidationError[];
}

// =====================================================
// INTERFACES DE FILTROS E QUERIES
// =====================================================

export interface AppointmentFilters {
  dentist_id?: number;
  patient_id?: number;
  service_id?: number;
  status?: AppointmentStatus | AppointmentStatus[];
  date_from?: string;
  date_to?: string;
  search?: string;
}

export interface PaginationParams {
  page?: number;
  limit?: number;
  sort_by?: string;
  sort_order?: 'ASC' | 'DESC';
}

export interface AppointmentQuery extends AppointmentFilters, PaginationParams {}

// =====================================================
// INTERFACES PARA RELATÓRIOS
// =====================================================

export interface AppointmentStats {
  total_appointments: number;
  confirmed_count: number;
  pending_count: number;
  cancelled_count: number;
  completed_count: number;
  total_revenue: number;
}

export interface DentistStats {
  dentist_id: number;
  dentist_name: string;
  total_appointments: number;
  revenue: number;
  average_rating?: number;
}

export interface ServiceStats {
  service_id: number;
  service_name: string;
  total_bookings: number;
  revenue: number;
  average_duration: number;
}

// =====================================================
// INTERFACES PARA DISPONIBILIDADE
// =====================================================

export interface TimeSlot {
  time: string;
  available: boolean;
  reason?: string;
}

export interface DayAvailability {
  date: string;
  available: boolean;
  slots: TimeSlot[];
}

export interface AvailabilityQuery {
  dentist_id: number;
  date_from: string;
  date_to: string;
  service_id?: number;
}

// =====================================================
// INTERFACES PARA NOTIFICAÇÕES
// =====================================================

export interface NotificationTemplate {
  id: string;
  name: string;
  subject: string;
  body: string;
  type: 'email' | 'sms';
  variables: string[];
}

export interface NotificationData {
  to: string;
  template_id: string;
  variables: Record<string, string>;
  scheduled_for?: string;
}

// =====================================================
// TIPOS UTILITÁRIOS
// =====================================================

export type DeepPartial<T> = {
  [P in keyof T]?: T[P] extends object ? DeepPartial<T[P]> : T[P];
};

export type CreateEntity<T> = Omit<T, 'id' | 'created_at' | 'updated_at'>;
export type UpdateEntity<T> = Partial<CreateEntity<T>>;

// =====================================================
// CONSTANTES DE TIPOS
// =====================================================

export const USER_ROLES: UserRole[] = ['admin', 'patient'];
export const APPOINTMENT_STATUSES: AppointmentStatus[] = ['pending', 'confirmed', 'cancelled', 'completed', 'no_show'];
export const DAYS_OF_WEEK: DayOfWeek[] = [0, 1, 2, 3, 4, 5, 6];
export const EXCEPTION_TYPES: ExceptionType[] = ['unavailable', 'special_hours'];
export const SETTING_DATA_TYPES: SettingDataType[] = ['string', 'number', 'boolean', 'json'];

// =====================================================
// GUARDS DE TIPO
// =====================================================

export const isUserRole = (value: string): value is UserRole => {
  return USER_ROLES.includes(value as UserRole);
};

export const isAppointmentStatus = (value: string): value is AppointmentStatus => {
  return APPOINTMENT_STATUSES.includes(value as AppointmentStatus);
};

export const isDayOfWeek = (value: number): value is DayOfWeek => {
  return DAYS_OF_WEEK.includes(value as DayOfWeek);
};