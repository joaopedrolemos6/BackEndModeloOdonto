// src/utils/validators.ts

/**
 * VALIDADORES COM ZOD
 * Esquemas de validação para todas as entidades
 */

import { z } from 'zod';
import { USER_ROLES, APPOINTMENT_STATUSES, DAYS_OF_WEEK } from '@/types';

// =====================================================
// VALIDADORES BÁSICOS REUTILIZÁVEIS
// =====================================================

// CPF
const cpfSchema = z
  .string()
  .regex(/^\d{3}\.\d{3}\.\d{3}-\d{2}$/, 'CPF deve estar no formato 000.000.000-00')
  .refine(isValidCPF, 'CPF inválido');

// Telefone
const phoneSchema = z
  .string()
  .regex(/^\(\d{2}\)\s\d{4,5}-\d{4}$/, 'Telefone deve estar no formato (00) 00000-0000');

// Email
const emailSchema = z
  .string()
  .email('Email inválido')
  .min(5, 'Email deve ter pelo menos 5 caracteres')
  .max(255, 'Email deve ter no máximo 255 caracteres');

// Senha
const passwordSchema = z
  .string()
  .min(6, 'Senha deve ter pelo menos 6 caracteres')
  .max(100, 'Senha deve ter no máximo 100 caracteres')
  .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, 'Senha deve conter pelo menos uma letra minúscula, maiúscula e um número');

// Data
const dateSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Data deve estar no formato YYYY-MM-DD')
  .refine(isValidDate, 'Data inválida');

// Horário
const timeSchema = z
  .string()
  .regex(/^\d{2}:\d{2}:\d{2}$/, 'Horário deve estar no formato HH:MM:SS');

// Preço
const priceSchema = z
  .number()
  .min(0, 'Preço deve ser maior ou igual a zero')
  .max(99999.99, 'Preço deve ser menor que R$ 100.000,00');

// =====================================================
// ESQUEMAS DE AUTENTICAÇÃO
// =====================================================

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, 'Senha é obrigatória')
});

export const registerSchema = z.object({
  email: emailSchema,
  password: passwordSchema,
  name: z.string().min(2, 'Nome deve ter pelo menos 2 caracteres').max(255, 'Nome muito longo'),
  phone: phoneSchema.optional(),
  date_of_birth: dateSchema.optional(),
  cpf: cpfSchema.optional()
});

export const changePasswordSchema = z.object({
  current_password: z.string().min(1, 'Senha atual é obrigatória'),
  new_password: passwordSchema
});

export const resetPasswordSchema = z.object({
  email: emailSchema
});

export const confirmResetPasswordSchema = z.object({
  token: z.string().min(1, 'Token é obrigatório'),
  new_password: passwordSchema
});

// =====================================================
// ESQUEMAS DE USUÁRIO
// =====================================================

export const createUserSchema = z.object({
  email: emailSchema,
  password: passwordSchema,
  name: z.string().min(2, 'Nome deve ter pelo menos 2 caracteres').max(255, 'Nome muito longo'),
  phone: phoneSchema.optional(),
  date_of_birth: dateSchema.optional(),
  cpf: cpfSchema.optional(),
  role: z.enum(USER_ROLES).default('patient')
});

export const updateUserSchema = z.object({
  name: z.string().min(2, 'Nome deve ter pelo menos 2 caracteres').max(255, 'Nome muito longo').optional(),
  phone: phoneSchema.optional(),
  date_of_birth: dateSchema.optional(),
  cpf: cpfSchema.optional()
});

export const updateUserRoleSchema = z.object({
  role: z.enum(USER_ROLES),
  is_active: z.boolean().optional()
});

// =====================================================
// ESQUEMAS DE DENTISTA
// =====================================================

export const createDentistSchema = z.object({
  name: z.string().min(2, 'Nome deve ter pelo menos 2 caracteres').max(255, 'Nome muito longo'),
  cro: z
    .string()
    .regex(/^[A-Z]{2}-\d{4,6}$/, 'CRO deve estar no formato UF-0000 (ex: SP-12345)')
    .max(20, 'CRO muito longo'),
  specialties: z.string().max(500, 'Especialidades muito longas').optional(),
  phone: phoneSchema.optional(),
  email: emailSchema.optional()
});

export const updateDentistSchema = z.object({
  name: z.string().min(2, 'Nome deve ter pelo menos 2 caracteres').max(255, 'Nome muito longo').optional(),
  cro: z
    .string()
    .regex(/^[A-Z]{2}-\d{4,6}$/, 'CRO deve estar no formato UF-0000 (ex: SP-12345)')
    .max(20, 'CRO muito longo')
    .optional(),
  specialties: z.string().max(500, 'Especialidades muito longas').optional(),
  phone: phoneSchema.optional(),
  email: emailSchema.optional(),
  is_active: z.boolean().optional()
});

// =====================================================
// ESQUEMAS DE SERVIÇO
// =====================================================

export const createServiceSchema = z.object({
  name: z.string().min(2, 'Nome deve ter pelo menos 2 caracteres').max(255, 'Nome muito longo'),
  description: z.string().max(1000, 'Descrição muito longa').optional(),
  duration_minutes: z
    .number()
    .int('Duração deve ser um número inteiro')
    .min(15, 'Duração mínima é 15 minutos')
    .max(480, 'Duração máxima é 8 horas'),
  price: priceSchema,
  category: z.string().max(100, 'Categoria muito longa').optional()
});

export const updateServiceSchema = z.object({
  name: z.string().min(2, 'Nome deve ter pelo menos 2 caracteres').max(255, 'Nome muito longo').optional(),
  description: z.string().max(1000, 'Descrição muito longa').optional(),
  duration_minutes: z
    .number()
    .int('Duração deve ser um número inteiro')
    .min(15, 'Duração mínima é 15 minutos')
    .max(480, 'Duração máxima é 8 horas')
    .optional(),
  price: priceSchema.optional(),
  category: z.string().max(100, 'Categoria muito longa').optional(),
  is_active: z.boolean().optional()
});

// =====================================================
// ESQUEMAS DE AGENDAMENTO
// =====================================================

export const createAppointmentSchema = z.object({
  dentist_id: z.number().int().positive('ID do dentista deve ser positivo'),
  service_id: z.number().int().positive('ID do serviço deve ser positivo'),
  appointment_date: dateSchema.refine(
    (date) => new Date(date) >= new Date(new Date().toISOString().split('T')[0]),
    'Data do agendamento deve ser hoje ou no futuro'
  ),
  appointment_time: timeSchema,
  notes: z.string().max(500, 'Observações muito longas').optional()
});

export const updateAppointmentSchema = z.object({
  appointment_date: dateSchema.optional(),
  appointment_time: timeSchema.optional(),
  notes: z.string().max(500, 'Observações muito longas').optional()
});

export const updateAppointmentStatusSchema = z.object({
  status: z.enum(APPOINTMENT_STATUSES),
  cancellation_reason: z.string().max(500, 'Motivo do cancelamento muito longo').optional(),
  notes: z.string().max(500, 'Observações muito longas').optional()
});

// =====================================================
// ESQUEMAS DE DISPONIBILIDADE
// =====================================================

export const createAvailabilitySchema = z.object({
  dentist_id: z.number().int().positive('ID do dentista deve ser positivo'),
  day_of_week: z.number().int().min(0).max(6, 'Dia da semana deve estar entre 0 (domingo) e 6 (sábado)'),
  start_time: timeSchema,
  end_time: timeSchema
}).refine(
  (data) => data.start_time < data.end_time,
  'Horário de início deve ser anterior ao horário de fim'
);

export const updateAvailabilitySchema = z.object({
  day_of_week: z.number().int().min(0).max(6, 'Dia da semana deve estar entre 0 (domingo) e 6 (sábado)').optional(),
  start_time: timeSchema.optional(),
  end_time: timeSchema.optional(),
  is_active: z.boolean().optional()
});

// =====================================================
// ESQUEMAS DE EXCEÇÃO DE HORÁRIO
// =====================================================

export const createScheduleExceptionSchema = z.object({
  dentist_id: z.number().int().positive('ID do dentista deve ser positivo'),
  exception_date: dateSchema,
  start_time: timeSchema.optional(),
  end_time: timeSchema.optional(),
  type: z.enum(['unavailable', 'special_hours']),
  reason: z.string().max(255, 'Motivo muito longo').optional()
}).refine(
  (data) => {
    if (data.type === 'special_hours') {
      return data.start_time && data.end_time;
    }
    return true;
  },
  'Horários especiais devem ter horário de início e fim definidos'
);

// =====================================================
// ESQUEMAS DE QUERY/FILTROS
// =====================================================

export const paginationSchema = z.object({
  page: z.coerce.number().int().min(1, 'Página deve ser maior que 0').default(1),
  limit: z.coerce.number().int().min(1, 'Limite deve ser maior que 0').max(100, 'Limite máximo é 100').default(10),
  sort_by: z.string().optional(),
  sort_order: z.enum(['ASC', 'DESC']).default('DESC')
});

export const appointmentFiltersSchema = z.object({
  dentist_id: z.coerce.number().int().positive().optional(),
  patient_id: z.coerce.number().int().positive().optional(),
  service_id: z.coerce.number().int().positive().optional(),
  status: z.enum(APPOINTMENT_STATUSES).optional(),
  date_from: dateSchema.optional(),
  date_to: dateSchema.optional(),
  search: z.string().max(255, 'Busca muito longa').optional()
});

export const availabilityQuerySchema = z.object({
  dentist_id: z.coerce.number().int().positive('ID do dentista deve ser positivo'),
  date_from: dateSchema,
  date_to: dateSchema,
  service_id: z.coerce.number().int().positive().optional()
}).refine(
  (data) => new Date(data.date_from) <= new Date(data.date_to),
  'Data inicial deve ser anterior ou igual à data final'
);

// =====================================================
// ESQUEMAS DE PARÂMETROS DE ROTA
// =====================================================

export const idParamSchema = z.object({
  id: z.coerce.number().int().positive('ID deve ser um número positivo')
});

export const userIdParamSchema = z.object({
  userId: z.coerce.number().int().positive('ID do usuário deve ser um número positivo')
});

export const appointmentIdParamSchema = z.object({
  appointmentId: z.coerce.number().int().positive('ID do agendamento deve ser um número positivo')
});

// =====================================================
// FUNÇÕES HELPER DE VALIDAÇÃO
// =====================================================

/**
 * Validar CPF
 */
function isValidCPF(cpf: string): boolean {
  if (!cpf) return false;
  const cleanCPF = cpf.replace(/[^\d]/g, '');
  
  if (cleanCPF.length !== 11) return false;
  if (/^(\d)\1{10}$/.test(cleanCPF)) return false; // Todos os dígitos iguais
  
  // Validar dígitos verificadores
  let sum = 0;
  for (let i = 0; i < 9; i++) {
    sum += parseInt(cleanCPF.charAt(i)) * (10 - i);
  }
  let digit1 = 11 - (sum % 11);
  if (digit1 > 9) digit1 = 0;
  
  sum = 0;
  for (let i = 0; i < 10; i++) {
    sum += parseInt(cleanCPF.charAt(i)) * (11 - i);
  }
  let digit2 = 11 - (sum % 11);
  if (digit2 > 9) digit2 = 0;
  
  return digit1 === parseInt(cleanCPF.charAt(9)) && digit2 === parseInt(cleanCPF.charAt(10));
}

/**
 * Validar data
 */
function isValidDate(dateString: string): boolean {
  // A regex no schema já garante o formato YYYY-MM-DD
  const [year, month, day] = dateString.split('-').map(Number);
  
  // Cria a data em UTC para evitar problemas de fuso horário
  const date = new Date(Date.UTC(year, month - 1, day));
  
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

/**
 * Validar se o horário está dentro do intervalo de funcionamento
 */
export const businessHoursSchema = z.object({
  appointment_time: timeSchema
}).refine(
  (data) => {
    const time = data.appointment_time;
    const [hours, minutes] = time.split(':').map(Number);
    const totalMinutes = hours * 60 + minutes;
    
    // Horário de funcionamento: 7:00 às 21:00
    const startMinutes = 7 * 60; // 7:00
    const endMinutes = 21 * 60;  // 21:00
    
    return totalMinutes >= startMinutes && totalMinutes <= endMinutes;
  },
  'Horário deve estar entre 07:00 e 21:00'
);

/**
 * Validar se não é fim de semana (para alguns serviços)
 */
export const weekdayOnlySchema = z.object({
  appointment_date: dateSchema
}).refine(
  (data) => {
    const date = new Date(data.appointment_date);
    const dayOfWeek = date.getDay();
    return dayOfWeek !== 0 && dayOfWeek !== 6; // 0 = domingo, 6 = sábado
  },
  'Agendamentos não são permitidos nos finais de semana'
);

/**
 * Esquema combinado para criação de agendamento com validações de negócio
 */
export const createAppointmentWithBusinessRulesSchema = createAppointmentSchema
  .merge(businessHoursSchema)
  .refine(
    (data) => {
      const appointmentDateTime = new Date(`${data.appointment_date}T${data.appointment_time}`);
      const now = new Date();
      const minAdvanceTime = new Date(now.getTime() + 60 * 60 * 1000); // 1 hora de antecedência
      
      return appointmentDateTime >= minAdvanceTime;
    },
    'Agendamento deve ser feito com pelo menos 1 hora de antecedência'
  );

// =====================================================
// TIPOS INFERIDOS DOS ESQUEMAS
// =====================================================

export type LoginData = z.infer<typeof loginSchema>;
export type RegisterData = z.infer<typeof registerSchema>;
export type ChangePasswordData = z.infer<typeof changePasswordSchema>;
export type CreateUserData = z.infer<typeof createUserSchema>;
export type UpdateUserData = z.infer<typeof updateUserSchema>;
export type CreateDentistData = z.infer<typeof createDentistSchema>;
export type UpdateDentistData = z.infer<typeof updateDentistSchema>;
export type CreateServiceData = z.infer<typeof createServiceSchema>;
export type UpdateServiceData = z.infer<typeof updateServiceSchema>;
export type CreateAppointmentData = z.infer<typeof createAppointmentSchema>;
export type UpdateAppointmentData = z.infer<typeof updateAppointmentSchema>;
export type UpdateAppointmentStatusData = z.infer<typeof updateAppointmentStatusSchema>;
export type PaginationData = z.infer<typeof paginationSchema>;
export type AppointmentFiltersData = z.infer<typeof appointmentFiltersSchema>;
export type AvailabilityQueryData = z.infer<typeof availabilityQuerySchema>;

export default {
  // Autenticação
  loginSchema,
  registerSchema,
  changePasswordSchema,
  resetPasswordSchema,
  confirmResetPasswordSchema,
  
  // Usuários
  createUserSchema,
  updateUserSchema,
  updateUserRoleSchema,
  
  // Dentistas
  createDentistSchema,
  updateDentistSchema,
  
  // Serviços
  createServiceSchema,
  updateServiceSchema,
  
  // Agendamentos
  createAppointmentSchema,
  updateAppointmentSchema,
  updateAppointmentStatusSchema,
  createAppointmentWithBusinessRulesSchema,
  
  // Disponibilidade
  createAvailabilitySchema,
  updateAvailabilitySchema,
  createScheduleExceptionSchema,
  
  // Queries
  paginationSchema,
  appointmentFiltersSchema,
  availabilityQuerySchema,
  
  // Parâmetros
  idParamSchema,
  userIdParamSchema,
  appointmentIdParamSchema,
  
  // Validações de negócio
  businessHoursSchema,
  weekdayOnlySchema
};