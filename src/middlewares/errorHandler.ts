/**
 * MIDDLEWARE GLOBAL DE TRATAMENTO DE ERROS
 * Centraliza o tratamento de todos os erros da aplicação
 */

import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import { ApiError } from '@/utils/errors';
import { ValidationError } from '@/types';

/**
 * Middleware global para tratamento de erros
 */
export const errorHandler = (
  error: Error,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  // Log do erro (em produção, usar um logger apropriado)
  console.error('🚨 Erro capturado:', {
    name: error.name,
    message: error.message,
    stack: process.env.NODE_ENV === 'development' ? error.stack : undefined,
    url: req.originalUrl,
    method: req.method,
    ip: req.ip,
    userAgent: req.headers['user-agent'],
    timestamp: new Date().toISOString()
  });

  // Erro personalizado da API
  if (error instanceof ApiError) {
    res.status(error.statusCode).json({
      success: false,
      error: error.message,
      code: error.code,
      details: error.details || undefined,
      ...(process.env.NODE_ENV === 'development' && {
        stack: error.stack
      })
    });
    return;
  }

  // Erro de validação Zod
  if (error instanceof ZodError) {
    const validationErrors: ValidationError[] = error.errors.map(err => ({
      field: err.path.join('.'),
      message: err.message,
      code: err.code
    }));

    res.status(400).json({
      success: false,
      error: 'Dados inválidos',
      code: 'VALIDATION_ERROR',
      details: validationErrors
    });
    return;
  }

  // Erros do MySQL
  if (error.name === 'Error' && 'code' in error) {
    const mysqlError = error as any;
    
    switch (mysqlError.code) {
      case 'ER_DUP_ENTRY':
        const field = extractDuplicateField(mysqlError.message);
        res.status(409).json({
          success: false,
          error: `Já existe um registro com este ${field}`,
          code: 'DUPLICATE_ENTRY',
          field
        });
        return;

      case 'ER_NO_REFERENCED_ROW_2':
        res.status(400).json({
          success: false,
          error: 'Referência inválida. Verifique se os dados relacionados existem.',
          code: 'FOREIGN_KEY_ERROR'
        });
        return;

      case 'ER_ROW_IS_REFERENCED_2':
        res.status(400).json({
          success: false,
          error: 'Não é possível excluir este registro pois ele está sendo usado por outros dados.',
          code: 'FOREIGN_KEY_CONSTRAINT'
        });
        return;

      case 'ER_DATA_TOO_LONG':
        res.status(400).json({
          success: false,
          error: 'Um ou mais campos excedem o tamanho máximo permitido.',
          code: 'DATA_TOO_LONG'
        });
        return;

      case 'ER_BAD_NULL_ERROR':
        res.status(400).json({
          success: false,
          error: 'Campo obrigatório não foi fornecido.',
          code: 'REQUIRED_FIELD_MISSING'
        });
        return;

      case 'ER_ACCESS_DENIED_ERROR':
        res.status(500).json({
          success: false,
          error: 'Erro de conexão com o banco de dados.',
          code: 'DATABASE_ACCESS_ERROR'
        });
        return;

      case 'ECONNREFUSED':
        res.status(503).json({
          success: false,
          error: 'Serviço temporariamente indisponível. Tente novamente em alguns minutos.',
          code: 'DATABASE_CONNECTION_ERROR'
        });
        return;
    }
  }

  // Erro de JWT
  if (error.name === 'JsonWebTokenError') {
    res.status(401).json({
      success: false,
      error: 'Token inválido',
      code: 'INVALID_TOKEN'
    });
    return;
  }

  if (error.name === 'TokenExpiredError') {
    res.status(401).json({
      success: false,
      error: 'Token expirado',
      code: 'TOKEN_EXPIRED'
    });
    return;
  }

  // Erro de sintaxe JSON
  if (error instanceof SyntaxError && 'body' in error) {
    res.status(400).json({
      success: false,
      error: 'JSON inválido no corpo da requisição',
      code: 'INVALID_JSON'
    });
    return;
  }

  // Erro genérico do servidor
  res.status(500).json({
    success: false,
    error: process.env.NODE_ENV === 'development' 
      ? error.message 
      : 'Erro interno do servidor',
    code: 'INTERNAL_SERVER_ERROR',
    ...(process.env.NODE_ENV === 'development' && {
      stack: error.stack,
      details: error
    })
  });
};

/**
 * Middleware para capturar erros assíncronos
 */
export const asyncHandler = (
  fn: (req: Request, res: Response, next: NextFunction) => Promise<any>
) => {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

/**
 * Middleware para tratar rotas não encontradas (404)
 */
export const notFoundHandler = (req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    error: 'Rota não encontrada',
    code: 'ROUTE_NOT_FOUND',
    message: `${req.method} ${req.originalUrl} não existe`,
    availableRoutes: {
      auth: '/api/v1/auth/*',
      users: '/api/v1/users/*',
      dentists: '/api/v1/dentists/*',
      services: '/api/v1/services/*',
      appointments: '/api/v1/appointments/*',
      admin: '/api/v1/admin/*'
    }
  });
};

/**
 * Extrair campo duplicado da mensagem de erro do MySQL
 */
const extractDuplicateField = (message: string): string => {
  const patterns = [
    /for key '.*\.(.+)'/i,
    /Duplicate entry .* for key '(.+)'/i,
    /key '(.+)'/i
  ];

  for (const pattern of patterns) {
    const match = message.match(pattern);
    if (match) {
      let field = match[1];
      
      // Converter nomes técnicos para nomes amigáveis
      const fieldMap: Record<string, string> = {
        'email': 'e-mail',
        'cpf': 'CPF',
        'cro': 'CRO',
        'phone': 'telefone',
        'users.email': 'e-mail',
        'users.cpf': 'CPF',
        'dentists.cro': 'CRO',
        'dentists.email': 'e-mail do dentista',
        'unique_appointment_slot': 'horário (já existe agendamento neste horário)',
        'PRIMARY': 'identificador'
      };

      return fieldMap[field] || field;
    }
  }
  
  return 'campo único';
};

/**
 * Middleware para validar Content-Type em requisições POST/PUT/PATCH
 */
export const validateContentType = (req: Request, res: Response, next: NextFunction): void => {
  const methods = ['POST', 'PUT', 'PATCH'];
  
  if (methods.includes(req.method)) {
    const contentType = req.headers['content-type'];
    
    if (!contentType || !contentType.includes('application/json')) {
      res.status(400).json({
        success: false,
        error: 'Content-Type deve ser application/json',
        code: 'INVALID_CONTENT_TYPE'
      });
      return;
    }
  }
  
  next();
};

/**
 * Middleware para limitar tamanho do payload
 */
export const validatePayloadSize = (req: Request, res: Response, next: NextFunction): void => {
  const contentLength = req.headers['content-length'];
  const maxSize = 10 * 1024 * 1024; // 10MB
  
  if (contentLength && parseInt(contentLength) > maxSize) {
    res.status(413).json({
      success: false,
      error: 'Payload muito grande. Máximo: 10MB',
      code: 'PAYLOAD_TOO_LARGE'
    });
    return;
  }
  
  next();
};

/**
 * Wrapper para tratamento de erros em controllers
 */
export const catchAsync = <T extends Request = Request>(
  fn: (req: T, res: Response, next: NextFunction) => Promise<void>
) => {
  return (req: T, res: Response, next: NextFunction): void => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

/**
 * Middleware para logs detalhados de erro em desenvolvimento
 */
export const developmentErrorLogger = (
  error: Error,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  if (process.env.NODE_ENV === 'development') {
    console.log('\n' + '='.repeat(60));
    console.log('🚨 ERRO DETALHADO - MODO DESENVOLVIMENTO');
    console.log('='.repeat(60));
    console.log(`📍 URL: ${req.method} ${req.originalUrl}`);
    console.log(`🕐 Timestamp: ${new Date().toISOString()}`);
    console.log(`🌐 IP: ${req.ip}`);
    console.log(`📱 User-Agent: ${req.headers['user-agent']}`);
    
    if (req.body && Object.keys(req.body).length > 0) {
      console.log(`📝 Body:`, JSON.stringify(req.body, null, 2));
    }
    
    if (req.query && Object.keys(req.query).length > 0) {
      console.log(`🔍 Query:`, req.query);
    }
    
    if (req.params && Object.keys(req.params).length > 0) {
      console.log(`📋 Params:`, req.params);
    }
    
    console.log(`❌ Erro: ${error.name}`);
    console.log(`💬 Mensagem: ${error.message}`);
    
    if (error.stack) {
      console.log(`📚 Stack Trace:`);
      console.log(error.stack);
    }
    
    console.log('='.repeat(60) + '\n');
  }
  
  next(error);
};

/**
 * Middleware para sanitizar erros em produção
 */
export const productionErrorSanitizer = (
  error: Error,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  if (process.env.NODE_ENV === 'production') {
    // Em produção, não expor detalhes internos
    if (!(error instanceof ApiError)) {
      // Converter erros internos em erros genéricos
      const sanitizedError = new ApiError(
        'Erro interno do servidor',
        500,
        'INTERNAL_SERVER_ERROR'
      );
      return next(sanitizedError);
    }
  }
  
  next(error);
};

/**
 * Função helper para criar resposta de erro padronizada
 */
export const createErrorResponse = (
  message: string,
  code: string,
  statusCode: number = 400,
  details?: any
) => {
  return {
    success: false,
    error: message,
    code,
    details: details || undefined,
    timestamp: new Date().toISOString()
  };
};

export default {
  errorHandler,
  asyncHandler,
  notFoundHandler,
  validateContentType,
  validatePayloadSize,
  catchAsync,
  developmentErrorLogger,
  productionErrorSanitizer,
  createErrorResponse
};