// src/routes/index.ts

/**
 * CONFIGURAÇÃO PRINCIPAL DE ROTAS
 * Centraliza todas as rotas da aplicação
 */

import { Application } from 'express';
import authRoutes from './authRoutes';
import userRoutes from './userRoutes';
import dentistRoutes from './dentistRoutes';
import serviceRoutes from './serviceRoutes';
import appointmentRoutes from './appointmentRoutes';
import adminRoutes from './adminRoutes';

/**
 * Configurar todas as rotas da aplicação
 */
export const setupRoutes = (app: Application): void => {
  const API_PREFIX = process.env.API_PREFIX || '/api/v1';

  // Rota de teste da API
  app.get(`${API_PREFIX}/ping`, (req, res) => {
    res.json({
      success: true,
      message: 'Pong! API funcionando corretamente',
      timestamp: new Date().toISOString(),
      version: '1.0.0'
    });
  });

  // Rotas de autenticação
  app.use(`${API_PREFIX}/auth`, authRoutes);

  // Rotas de usuários
  app.use(`${API_PREFIX}/users`, userRoutes);

  // Rotas de dentistas
  app.use(`${API_PREFIX}/dentists`, dentistRoutes);

  // Rotas de serviços
  app.use(`${API_PREFIX}/services`, serviceRoutes);

  // Rotas de agendamentos
  app.use(`${API_PREFIX}/appointments`, appointmentRoutes);

  // Rotas administrativas
  app.use(`${API_PREFIX}/admin`, adminRoutes);

  // Documentação da API (placeholder)
  app.get(`${API_PREFIX}/docs`, (req, res) => {
    res.json({
      title: '🦷 Oral Prime Flow API Documentation',
      version: '1.0.0',
      description: 'Sistema de agendamento odontológico',
      baseUrl: `${req.protocol}://${req.get('host')}${API_PREFIX}`,
      endpoints: {
        auth: {
          login: 'POST /auth/login',
          register: 'POST /auth/register',
          refresh: 'POST /auth/refresh',
          logout: 'POST /auth/logout',
          me: 'GET /auth/me',
          changePassword: 'PUT /auth/change-password'
        },
        users: {
          list: 'GET /users',
          create: 'POST /users',
          get: 'GET /users/:id',
          update: 'PUT /users/:id',
          delete: 'DELETE /users/:id'
        },
        dentists: {
          list: 'GET /dentists',
          create: 'POST /dentists',
          get: 'GET /dentists/:id',
          update: 'PUT /dentists/:id',
          availability: 'GET /dentists/:id/availability'
        },
        services: {
          list: 'GET /services',
          create: 'POST /services',
          get: 'GET /services/:id',
          update: 'PUT /services/:id'
        },
        appointments: {
          list: 'GET /appointments',
          create: 'POST /appointments',
          get: 'GET /appointments/:id',
          update: 'PUT /appointments/:id/status',
          cancel: 'POST /appointments/:id/cancel',
          confirm: 'POST /appointments/:id/confirm'
        },
        admin: {
          dashboard: 'GET /admin/dashboard',
          stats: 'GET /admin/stats'
        }
      }
    });
  });
};

export default setupRoutes;