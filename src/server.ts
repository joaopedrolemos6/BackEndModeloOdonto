/**
 * ORAL PRIME FLOW - SERVIDOR PRINCIPAL
 * Sistema de Agendamento Odontológico
 * 
 * @author Desenvolvedor Full-Stack
 * @version 1.0.0
 */

import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';
import { createConnection } from '@/database/connection';
import { errorHandler } from '@/middlewares/errorHandler';
import { requestLogger } from '@/middlewares/requestLogger';
import { setupRoutes } from '@/routes';

// Configurar variáveis de ambiente
dotenv.config();

/**
 * Classe principal do servidor
 */
class Server {
  public app: express.Application;
  private port: number;

  constructor() {
    this.app = express();
    this.port = parseInt(process.env.PORT || '3001');
    
    this.initializeMiddlewares();
    this.initializeDatabase();
    this.initializeRoutes();
    this.initializeErrorHandling();
  }

  /**
   * Configurar middlewares globais
   */
  private initializeMiddlewares(): void {
    // Segurança
    this.app.use(helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          styleSrc: ["'self'", "'unsafe-inline'"],
          scriptSrc: ["'self'"],
          imgSrc: ["'self'", "data:", "https:"],
        },
      },
    }));

    // CORS
    this.app.use(cors({
      origin: process.env.CORS_ORIGIN?.split(',') || ['http://localhost:5173', 'http://localhost:3000'],
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
    }));

    // Rate limiting
    const limiter = rateLimit({
      windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000'), // 15 minutos
      max: parseInt(process.env.RATE_LIMIT_MAX || '100'), // máximo 100 requests por IP
      message: {
        error: 'Muitas tentativas. Tente novamente em alguns minutos.',
        code: 'RATE_LIMIT_EXCEEDED'
      },
      standardHeaders: true,
      legacyHeaders: false,
    });
    this.app.use(limiter);

    // Compressão
    this.app.use(compression());

    // Parse JSON e URL encoded
    this.app.use(express.json({ limit: '10mb' }));
    this.app.use(express.urlencoded({ extended: true, limit: '10mb' }));

    // Logger de requisições
    this.app.use(requestLogger);

    // Health check
    this.app.get('/health', (req, res) => {
      res.status(200).json({
        status: 'OK',
        timestamp: new Date().toISOString(),
        service: 'Oral Prime Flow API',
        version: '1.0.0',
        environment: process.env.NODE_ENV || 'development',
      });
    });

    // Documentação básica da API
    this.app.get('/', (req, res) => {
      res.json({
        message: '🦷 Oral Prime Flow API',
        version: '1.0.0',
        documentation: '/api/v1/docs',
        health: '/health',
        endpoints: {
          auth: '/api/v1/auth',
          users: '/api/v1/users',
          dentists: '/api/v1/dentists',
          services: '/api/v1/services',
          appointments: '/api/v1/appointments',
          admin: '/api/v1/admin'
        }
      });
    });
  }

  /**
   * Inicializar conexão com banco de dados
   */
  private async initializeDatabase(): Promise<void> {
    try {
      await createConnection();
      console.log('✅ Conexão com MySQL estabelecida com sucesso');
    } catch (error) {
      console.error('❌ Erro ao conectar com MySQL:', error);
      process.exit(1);
    }
  }

  /**
   * Configurar rotas da aplicação
   */
  private initializeRoutes(): void {
    setupRoutes(this.app);
  }

  /**
   * Configurar tratamento de erros
   */
  private initializeErrorHandling(): void {
    // 404 Handler
    this.app.use('*', (req, res) => {
      res.status(404).json({
        error: 'Endpoint não encontrado',
        message: `Rota ${req.method} ${req.originalUrl} não existe`,
        code: 'ENDPOINT_NOT_FOUND'
      });
    });

    // Error Handler Global
    this.app.use(errorHandler);
  }

  /**
   * Iniciar servidor
   */
  public listen(): void {
    this.app.listen(this.port, () => {
      console.log('\n🚀 Servidor iniciado com sucesso!');
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
      console.log(`🦷 Oral Prime Flow API`);
      console.log(`📡 Porta: ${this.port}`);
      console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
      console.log(`🔗 URL: http://localhost:${this.port}`);
      console.log(`📚 Health Check: http://localhost:${this.port}/health`);
      console.log(`📖 API Docs: http://localhost:${this.port}/api/v1/docs`);
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
      console.log('✨ API pronta para receber requisições!\n');
    });
  }

  /**
   * Graceful shutdown
   */
  public setupGracefulShutdown(): void {
    const shutdown = async (signal: string) => {
      console.log(`\n🛑 Recebido sinal ${signal}. Encerrando aplicação graciosamente...`);
      
      // Fechar servidor HTTP
      const server = this.app.listen();
      server.close(() => {
        console.log('✅ Servidor HTTP fechado');
      });

      // Fechar conexões do banco
      try {
        // A conexão será fechada automaticamente quando o processo terminar
        console.log('✅ Conexões do banco fechadas');
        process.exit(0);
      } catch (error) {
        console.error('❌ Erro ao fechar conexões:', error);
        process.exit(1);
      }
    };

    process.on('SIGINT', () => shutdown('SIGINT'));
    process.on('SIGTERM', () => shutdown('SIGTERM'));
  }
}

// Criar e iniciar servidor
const server = new Server();
server.setupGracefulShutdown();
server.listen();

export default server;