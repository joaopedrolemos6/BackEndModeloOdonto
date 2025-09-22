/**
 * MIDDLEWARE DE LOGGING DE REQUISIÇÕES
 * Sistema de logs detalhado para monitoramento
 */

import { Request, Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '@/types';

/**
 * Interface para dados do log
 */
interface LogData {
  timestamp: string;
  method: string;
  url: string;
  statusCode: number;
  responseTime: number;
  ip: string;
  userAgent?: string;
  userId?: number;
  userEmail?: string;
  requestId: string;
  contentLength?: number;
  error?: string;
}

/**
 * Gerar ID único para a requisição
 */
const generateRequestId = (): string => {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
};

/**
 * Obter cor para o status code
 */
const getStatusColor = (statusCode: number): string => {
  if (statusCode >= 500) return '\x1b[31m'; // Vermelho
  if (statusCode >= 400) return '\x1b[33m'; // Amarelo
  if (statusCode >= 300) return '\x1b[36m'; // Ciano
  if (statusCode >= 200) return '\x1b[32m'; // Verde
  return '\x1b[37m'; // Branco
};

/**
 * Formatar tempo de resposta
 */
const formatResponseTime = (ms: number): string => {
  if (ms < 1000) return `${ms.toFixed(0)}ms`;
  return `${(ms / 1000).toFixed(2)}s`;
};

/**
 * Middleware principal de logging
 */
export const requestLogger = (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): void => {
  const startTime = Date.now();
  const requestId = generateRequestId();
  const timestamp = new Date().toISOString();

  // Adicionar requestId aos headers de resposta para debug
  res.setHeader('X-Request-ID', requestId);

  // Armazenar dados iniciais no request
  req.requestId = requestId;
  req.startTime = startTime;

  // Override do método end para capturar o log quando a resposta for enviada
  const originalEnd = res.end;
  res.end = function(chunk?: any, encoding?: any, ...args: any[]) {
    const endTime = Date.now();
    const responseTime = endTime - startTime;
    const statusCode = res.statusCode;

    // Dados do log
    const logData: LogData = {
      timestamp,
      method: req.method,
      url: req.originalUrl,
      statusCode,
      responseTime,
      ip: req.ip || req.connection.remoteAddress || 'unknown',
      userAgent: req.headers['user-agent'],
      userId: req.user?.id,
      userEmail: req.user?.email,
      requestId,
      contentLength: chunk ? Buffer.byteLength(chunk) : 0
    };

    // Log no console
    logToConsole(logData);

    // Log em arquivo (em produção, usar um logger apropriado como Winston)
    if (process.env.NODE_ENV === 'production') {
      logToFile(logData);
    }

    // Log de auditoria para ações importantes
    if (shouldAuditLog(req)) {
      logAuditAction(req, logData);
    }

    // Chamar o método original
    originalEnd.call(this, chunk, encoding, ...args);
  };

  next();
};

/**
 * Log formatado no console
 */
const logToConsole = (logData: LogData): void => {
  const { method, url, statusCode, responseTime, userId, requestId } = logData;
  
  const statusColor = getStatusColor(statusCode);
  const resetColor = '\x1b[0m';
  const timeColor = responseTime > 1000 ? '\x1b[31m' : responseTime > 500 ? '\x1b[33m' : '\x1b[32m';
  
  const userInfo = userId ? ` [User: ${userId}]` : '';
  const timeFormatted = formatResponseTime(responseTime);

  if (process.env.NODE_ENV === 'development') {
    console.log(
      `${statusColor}${method} ${url} ${statusCode}${resetColor} ` +
      `${timeColor}${timeFormatted}${resetColor}${userInfo} ` +
      `[${requestId.substr(-6)}]`
    );
  } else {
    // Log mais simples em produção
    console.log(
      `${new Date().toISOString()} ${method} ${url} ${statusCode} ${timeFormatted}${userInfo}`
    );
  }
};

/**
 * Log em arquivo (implementar com Winston em produção)
 */
const logToFile = (logData: LogData): void => {
  // Em um sistema real, usar Winston ou similar
  // winston.info('Request completed', logData);
  
  // Por enquanto, só um placeholder
  if (logData.statusCode >= 400) {
    console.error('Error request:', JSON.stringify(logData));
  }
};

/**
 * Verificar se deve fazer log de auditoria
 */
const shouldAuditLog = (req: AuthenticatedRequest): boolean => {
  const auditMethods = ['POST', 'PUT', 'PATCH', 'DELETE'];
  const auditPaths = ['/auth/', '/admin/', '/appointments/', '/users/', '/dentists/'];
  
  return (
    auditMethods.includes(req.method) &&
    auditPaths.some(path => req.originalUrl.includes(path)) &&
    req.user // Só fazer log se estiver autenticado
  );
};

/**
 * Log de auditoria para ações importantes
 */
const logAuditAction = (req: AuthenticatedRequest, logData: LogData): void => {
  const auditData = {
    user_id: req.user?.id,
    action: `${req.method}_${req.route?.path || req.originalUrl}`,
    ip_address: logData.ip,
    user_agent: logData.userAgent,
    request_id: logData.requestId,
    status_code: logData.statusCode,
    response_time: logData.responseTime,
    timestamp: logData.timestamp
  };

  // Em um sistema real, salvar no banco de dados
  if (process.env.NODE_ENV === 'development') {
    console.log('🔍 Audit Log:', auditData);
  }
};

/**
 * Middleware para logs de erros específicos
 */
export const errorLogger = (
  error: Error,
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): void => {
  const errorData = {
    requestId: req.requestId,
    timestamp: new Date().toISOString(),
    method: req.method,
    url: req.originalUrl,
    userId: req.user?.id,
    error: {
      name: error.name,
      message: error.message,
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
    },
    ip: req.ip,
    userAgent: req.headers['user-agent']
  };

  console.error('🚨 Request Error:', errorData);
  next(error);
};

/**
 * Middleware para log de requisições lentas
 */
export const slowRequestLogger = (threshold: number = 1000) => {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    const startTime = Date.now();

    res.on('finish', () => {
      const responseTime = Date.now() - startTime;
      
      if (responseTime > threshold) {
        console.warn('🐌 Slow Request Detected:', {
          method: req.method,
          url: req.originalUrl,
          responseTime: `${responseTime}ms`,
          userId: req.user?.id,
          requestId: req.requestId
        });
      }
    });

    next();
  };
};

/**
 * Middleware para log de requisições grandes
 */
export const largePayloadLogger = (threshold: number = 1024 * 1024) => { // 1MB
  return (req: Request, res: Response, next: NextFunction): void => {
    const contentLength = parseInt(req.headers['content-length'] || '0');
    
    if (contentLength > threshold) {
      console.warn('📦 Large Payload Detected:', {
        method: req.method,
        url: req.originalUrl,
        size: `${(contentLength / 1024 / 1024).toFixed(2)}MB`,
        ip: req.ip
      });
    }

    next();
  };
};

/**
 * Estatísticas de requisições (para monitoramento)
 */
class RequestStats {
  private stats = {
    totalRequests: 0,
    errorRequests: 0,
    averageResponseTime: 0,
    slowRequests: 0,
    requestsByStatus: {} as Record<number, number>
  };

  updateStats(statusCode: number, responseTime: number): void {
    this.stats.totalRequests++;
    
    if (statusCode >= 400) {
      this.stats.errorRequests++;
    }
    
    if (responseTime > 1000) {
      this.stats.slowRequests++;
    }

    this.stats.requestsByStatus[statusCode] = (this.stats.requestsByStatus[statusCode] || 0) + 1;
    
    // Calcular média móvel do tempo de resposta
    this.stats.averageResponseTime = (
      (this.stats.averageResponseTime * (this.stats.totalRequests - 1) + responseTime) /
      this.stats.totalRequests
    );
  }

  getStats() {
    return { ...this.stats };
  }

  reset(): void {
    this.stats = {
      totalRequests: 0,
      errorRequests: 0,
      averageResponseTime: 0,
      slowRequests: 0,
      requestsByStatus: {}
    };
  }
}

export const requestStats = new RequestStats();

/**
 * Middleware para coletar estatísticas
 */
export const statsCollector = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const startTime = Date.now();

  res.on('finish', () => {
    const responseTime = Date.now() - startTime;
    requestStats.updateStats(res.statusCode, responseTime);
  });

  next();
};

// Tipos para estender o Request
declare global {
  namespace Express {
    interface Request {
      requestId?: string;
      startTime?: number;
    }
  }
}

export default {
  requestLogger,
  errorLogger,
  slowRequestLogger,
  largePayloadLogger,
  statsCollector,
  requestStats
};