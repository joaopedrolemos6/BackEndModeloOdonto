/**
 * CLASSES DE ERRO PERSONALIZADAS
 * Sistema centralizado de gerenciamento de erros
 */

import { ValidationError } from '@/types';

/**
 * Classe base para erros da API
 */
export class ApiError extends Error {
  public statusCode: number;
  public code: string;
  public details?: ValidationError[];
  public isOperational: boolean;

  constructor(
    message: string,
    statusCode: number = 500,
    code: string = 'INTERNAL_ERROR',
    details?: ValidationError[]
  ) {
    super(message);
    
    this.name = this.constructor.name;
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
    this.isOperational = true; // Erro operacional (não de programação)

    // Manter stack trace limpo
    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, this.constructor);
    }
  }
}

/**
 * Erro de validação
 */
export class ValidationError extends ApiError {
  constructor(message: string, details?: ValidationError[]) {
    super(message, 400, 'VALIDATION_ERROR', details);
  }

  static fromZod(zodError: any): ValidationError {
    const details: ValidationError[] = zodError.errors.map((err: any) => ({
      field: err.path.join('.'),
      message: err.message,
      code: err.code
    }));

    return new ValidationError('Dados inválidos fornecidos', details);
  }
}

/**
 * Erro de autenticação
 */
export class AuthenticationError extends ApiError {
  constructor(message: string = 'Não autorizado', code: string = 'UNAUTHORIZED') {
    super(message, 401, code);
  }
}

/**
 * Erro de autorização (permissões)
 */
export class AuthorizationError extends ApiError {
  constructor(message: string = 'Acesso negado', code: string = 'FORBIDDEN') {
    super(message, 403, code);
  }
}

/**
 * Erro de recurso não encontrado
 */
export class NotFoundError extends ApiError {
  constructor(resource: string = 'Recurso', id?: string | number) {
    const message = id 
      ? `${resource} com ID ${id} não encontrado`
      : `${resource} não encontrado`;
    
    super(message, 404, 'NOT_FOUND');
  }
}

/**
 * Erro de conflito (ex: duplicação)
 */
export class ConflictError extends ApiError {
  constructor(message: string, field?: string) {
    super(message, 409, 'CONFLICT');
    if (field) {
      this.details = [{ field, message, code: 'DUPLICATE' }];
    }
  }
}

/**
 * Erro de negócio/regra
 */
export class BusinessRuleError extends ApiError {
  constructor(message: string, code: string = 'BUSINESS_RULE_VIOLATION') {
    super(message, 422, code);
  }
}

/**
 * Erro de rate limiting
 */
export class RateLimitError extends ApiError {
  constructor(message: string = 'Muitas requisições. Tente novamente mais tarde.') {
    super(message, 429, 'RATE_LIMIT_EXCEEDED');
  }
}

/**
 * Erro de serviço indisponível
 */
export class ServiceUnavailableError extends ApiError {
  constructor(message: string = 'Serviço temporariamente indisponível') {
    super(message, 503, 'SERVICE_UNAVAILABLE');
  }
}

/**
 * Erro de banco de dados
 */
export class DatabaseError extends ApiError {
  constructor(message: string, originalError?: Error) {
    super(message, 500, 'DATABASE_ERROR');
    
    if (originalError && process.env.NODE_ENV === 'development') {
      this.stack = originalError.stack;
    }
  }
}

/**
 * Funções helper para criar erros comuns
 */
export const ErrorHelpers = {
  /**
   * Erro de usuário não encontrado
   */
  userNotFound: (id?: number) => new NotFoundError('Usuário', id),

  /**
   * Erro de dentista não encontrado
   */
  dentistNotFound: (id?: number) => new NotFoundError('Dentista', id),

  /**
   * Erro de serviço não encontrado
   */
  serviceNotFound: (id?: number) => new NotFoundError('Serviço', id),

  /**
   * Erro de agendamento não encontrado
   */
  appointmentNotFound: (id?: number) => new NotFoundError('Agendamento', id),

  /**
   * Erro de credenciais inválidas
   */
  invalidCredentials: () => new AuthenticationError('E-mail ou senha inválidos', 'INVALID_CREDENTIALS'),

  /**
   * Erro de token inválido
   */
  invalidToken: () => new AuthenticationError('Token inválido', 'INVALID_TOKEN'),

  /**
   * Erro de token expirado
   */
  tokenExpired: () => new AuthenticationError('Token expirado', 'TOKEN_EXPIRED'),

  /**
   * Erro de email já cadastrado
   */
  emailAlreadyExists: () => new ConflictError('Este e-mail já está cadastrado', 'email'),

  /**
   * Erro de CPF já cadastrado
   */
  cpfAlreadyExists: () => new ConflictError('Este CPF já está cadastrado', 'cpf'),

  /**
   * Erro de CRO já cadastrado
   */
  croAlreadyExists: () => new ConflictError('Este CRO já está cadastrado', 'cro'),

  /**
   * Erro de horário já ocupado
   */
  timeSlotTaken: () => new ConflictError('Este horário já está ocupado'),

  /**
   * Erro de agendamento no passado
   */
  appointmentInPast: () => new BusinessRuleError('Não é possível agendar consultas no passado', 'PAST_APPOINTMENT'),

  /**
   * Erro de horário de funcionamento
   */
  outsideBusinessHours: () => new BusinessRuleError('Horário fora do funcionamento da clínica', 'OUTSIDE_BUSINESS_HOURS'),

  /**
   * Erro de dentista indisponível
   */
  dentistUnavailable: () => new BusinessRuleError('Dentista não disponível neste horário', 'DENTIST_UNAVAILABLE'),

  /**
   * Erro de cancelamento tardio
   */
  lateCancellation: (hours: number) => new BusinessRuleError(
    `Cancelamento deve ser feito com pelo menos ${hours}h de antecedência`, 
    'LATE_CANCELLATION'
  ),

  /**
   * Erro de permissão insuficiente
   */
  insufficientPermissions: () => new AuthorizationError('Permissões insuficientes', 'INSUFFICIENT_PERMISSIONS'),

  /**
   * Erro de conta inativa
   */
  accountInactive: () => new AuthenticationError('Conta inativa', 'ACCOUNT_INACTIVE'),

  /**
   * Erro de dados obrigatórios
   */
  requiredFields: (fields: string[]) => new ValidationError(
    `Campos obrigatórios: ${fields.join(', ')}`,
    fields.map(field => ({ field, message: 'Campo obrigatório', code: 'required' }))
  ),

  /**
   * Erro de formato inválido
   */
  invalidFormat: (field: string, format: string) => new ValidationError(
    `Formato inválido para ${field}`,
    [{ field, message: `Deve estar no formato ${format}`, code: 'invalid_format' }]
  ),

  /**
   * Erro de valor fora do intervalo
   */
  outOfRange: (field: string, min: number, max: number) => new ValidationError(
    `${field} deve estar entre ${min} e ${max}`,
    [{ field, message: `Valor deve estar entre ${min} e ${max}`, code: 'out_of_range' }]
  )
};

/**
 * Verificar se um erro é operacional
 */
export const isOperationalError = (error: Error): boolean => {
  if (error instanceof ApiError) {
    return error.isOperational;
  }
  return false;
};

/**
 * Converter erro genérico em ApiError
 */
export const normalizeError = (error: unknown): ApiError => {
  if (error instanceof ApiError) {
    return error;
  }

  if (error instanceof Error) {
    return new ApiError(error.message, 500, 'INTERNAL_ERROR');
  }

  if (typeof error === 'string') {
    return new ApiError(error, 500, 'INTERNAL_ERROR');
  }

  return new ApiError('Erro desconhecido', 500, 'UNKNOWN_ERROR');
};

/**
 * Códigos de erro padronizados
 */
export const ERROR_CODES = {
  // Autenticação
  INVALID_CREDENTIALS: 'INVALID_CREDENTIALS',
  INVALID_TOKEN: 'INVALID_TOKEN',
  TOKEN_EXPIRED: 'TOKEN_EXPIRED',
  ACCOUNT_INACTIVE: 'ACCOUNT_INACTIVE',
  UNAUTHORIZED: 'UNAUTHORIZED',

  // Autorização
  FORBIDDEN: 'FORBIDDEN',
  INSUFFICIENT_PERMISSIONS: 'INSUFFICIENT_PERMISSIONS',

  // Validação
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  REQUIRED_FIELD: 'REQUIRED_FIELD',
  INVALID_FORMAT: 'INVALID_FORMAT',
  OUT_OF_RANGE: 'OUT_OF_RANGE',

  // Recursos
  NOT_FOUND: 'NOT_FOUND',
  USER_NOT_FOUND: 'USER_NOT_FOUND',
  DENTIST_NOT_FOUND: 'DENTIST_NOT_FOUND',
  SERVICE_NOT_FOUND: 'SERVICE_NOT_FOUND',
  APPOINTMENT_NOT_FOUND: 'APPOINTMENT_NOT_FOUND',

  // Conflitos
  CONFLICT: 'CONFLICT',
  EMAIL_ALREADY_EXISTS: 'EMAIL_ALREADY_EXISTS',
  CPF_ALREADY_EXISTS: 'CPF_ALREADY_EXISTS',
  CRO_ALREADY_EXISTS: 'CRO_ALREADY_EXISTS',
  TIME_SLOT_TAKEN: 'TIME_SLOT_TAKEN',

  // Regras de negócio
  BUSINESS_RULE_VIOLATION: 'BUSINESS_RULE_VIOLATION',
  PAST_APPOINTMENT: 'PAST_APPOINTMENT',
  OUTSIDE_BUSINESS_HOURS: 'OUTSIDE_BUSINESS_HOURS',
  DENTIST_UNAVAILABLE: 'DENTIST_UNAVAILABLE',
  LATE_CANCELLATION: 'LATE_CANCELLATION',

  // Sistema
  INTERNAL_ERROR: 'INTERNAL_ERROR',
  DATABASE_ERROR: 'DATABASE_ERROR',
  SERVICE_UNAVAILABLE: 'SERVICE_UNAVAILABLE',
  RATE_LIMIT_EXCEEDED: 'RATE_LIMIT_EXCEEDED',

  // HTTP
  BAD_REQUEST: 'BAD_REQUEST',
  METHOD_NOT_ALLOWED: 'METHOD_NOT_ALLOWED',
  PAYLOAD_TOO_LARGE: 'PAYLOAD_TOO_LARGE',
  UNSUPPORTED_MEDIA_TYPE: 'UNSUPPORTED_MEDIA_TYPE'
} as const;

export default {
  ApiError,
  ValidationError,
  AuthenticationError,
  AuthorizationError,
  NotFoundError,
  ConflictError,
  BusinessRuleError,
  RateLimitError,
  ServiceUnavailableError,
  DatabaseError,
  ErrorHelpers,
  isOperationalError,
  normalizeError,
  ERROR_CODES
};