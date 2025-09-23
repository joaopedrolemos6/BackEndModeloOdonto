/**
 * CONFIGURAÇÃO DE CONEXÃO COM MYSQL
 * Pool de conexões otimizado para performance
 */

import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

/**
 * Interface para configuração do banco
 */
interface DatabaseConfig {
  host: string;
  port: number;
  user: string;
  password: string;
  database: string;
  connectionLimit: number;
  queueLimit: number;
  charset: string;
  timezone: string;
}

/**
 * Configurações do banco de dados
 */
const config: DatabaseConfig = {
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '3306'),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'oral_prime_flow',
  connectionLimit: parseInt(process.env.DB_CONNECTION_LIMIT || '10'),
  queueLimit: parseInt(process.env.DB_QUEUE_LIMIT || '0'),
  charset: 'utf8mb4',
  timezone: 'local',
};

/**
 * Pool de conexões MySQL
 */
export const pool = mysql.createPool({
  ...config,
  acquireTimeout: parseInt(process.env.DB_ACQUIRE_TIMEOUT || '60000'),
  timeout: parseInt(process.env.DB_TIMEOUT || '60000'),
  waitForConnections: true,
  supportBigNumbers: true,
  bigNumberStrings: true,
  dateStrings: false,
  debug: process.env.NODE_ENV === 'development' ? false : false,
  multipleStatements: false,
  namedPlaceholders: true,
});

/**
 * Testar conexão com o banco
 */
export const createConnection = async (): Promise<void> => {
  try {
    const connection = await pool.getConnection();
    
    // Testar conexão
    await connection.ping();
    
    // CORREÇÃO: Usar o offset UTC em vez do nome da timezone para máxima compatibilidade
    await connection.query("SET time_zone = '-03:00'");
    
    // Configurar modo SQL para garantir compatibilidade
    await connection.query(`SET sql_mode = 'STRICT_TRANS_TABLES,NO_ZERO_DATE,NO_ZERO_IN_DATE,ERROR_FOR_DIVISION_BY_ZERO'`);
    
    connection.release();
    
    console.log(`✅ Conectado ao MySQL: ${config.host}:${config.port}/${config.database}`);
    console.log(`📊 Pool configurado com ${config.connectionLimit} conexões máximas`);
  } catch (error) {
    console.error('❌ Erro ao conectar com MySQL:', error);
    process.exit(1); // Encerra a aplicação se não conseguir conectar ao banco
  }
};

/**
 * Executar query com tratamento de erro
 */
export const executeQuery = async <T = any>(
  query: string, 
  params?: any[]
): Promise<T[]> => {
  let connection;
  try {
    connection = await pool.getConnection();
    const [rows] = await connection.execute(query, params);
    return rows as T[];
  } catch (error) {
    console.error('❌ Erro ao executar query:', {
      query: query.substring(0, 100) + '...',
      error: error instanceof Error ? error.message : error
    });
    throw error;
  } finally {
    if (connection) connection.release();
  }
};

/**
 * Executar query com resultado único
 */
export const executeQuerySingle = async <T = any>(
  query: string,
  params?: any[]
): Promise<T | null> => {
  const results = await executeQuery<T>(query, params);
  return results.length > 0 ? results[0] : null;
};

/**
 * Executar transação
 */
export const executeTransaction = async <T = any>(
  queries: Array<{ query: string; params?: any[] }>
): Promise<T[]> => {
  const connection = await pool.getConnection();
  
  try {
    await connection.beginTransaction();
    
    const results: T[] = [];
    
    for (const { query, params } of queries) {
      const [rows] = await connection.execute(query, params);
      results.push(rows as T);
    }
    
    await connection.commit();
    return results;
  } catch (error) {
    await connection.rollback();
    console.error('❌ Erro na transação:', error);
    throw error;
  } finally {
    connection.release();
  }
};

/**
 * Obter estatísticas do pool de conexões
 */
export const getPoolStats = () => {
  return {
    totalConnections: pool.pool.config.connectionLimit,
    activeConnections: pool.pool.allConnections.length,
    freeConnections: pool.pool.freeConnections.length,
    queuedConnections: pool.pool._acquiringConnections.length,
  };
};

/**
 * Fechar pool de conexões
 */
export const closePool = async (): Promise<void> => {
  try {
    await pool.end();
    console.log('✅ Pool de conexões MySQL fechado');
  } catch (error) {
    console.error('❌ Erro ao fechar pool MySQL:', error);
    throw error;
  }
};

/**
 * Health check do banco
 */
export const healthCheck = async (): Promise<{
  status: 'healthy' | 'unhealthy';
  details: {
    connected: boolean;
    poolStats: ReturnType<typeof getPoolStats>;
    responseTime?: number;
    error?: string;
  };
}> => {
  const startTime = Date.now();
  
  try {
    const connection = await pool.getConnection();
    await connection.ping();
    connection.release();
    
    const responseTime = Date.now() - startTime;
    
    return {
      status: 'healthy',
      details: {
        connected: true,
        poolStats: getPoolStats(),
        responseTime,
      },
    };
  } catch (error: any) {
    return {
      status: 'unhealthy',
      details: {
        connected: false,
        poolStats: getPoolStats(),
        error: error.message
      },
    };
  }
};

// Event listeners para monitoramento do pool
pool.on('connection', (connection) => {
  console.log(`🔗 Nova conexão estabelecida: ${connection.threadId}`);
});

pool.on('error', (error) => {
  console.error('❌ Erro no pool MySQL:', error);
});

// Cleanup automático de conexões idle (opcional)
if (process.env.NODE_ENV === 'production') {
  setInterval(() => {
    const stats = getPoolStats();
    if (stats.freeConnections > 5) {
      console.log(`📊 Pool stats: ${stats.freeConnections} conexões livres de ${stats.totalConnections}`);
    }
  }, 300000); // A cada 5 minutos
}

export default pool;