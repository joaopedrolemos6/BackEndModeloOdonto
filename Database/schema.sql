-- =====================================================
-- ORAL PRIME FLOW - DATABASE SCHEMA
-- Sistema de Agendamento Odontológico
-- =====================================================

-- Remover banco se existir e criar novo
DROP DATABASE IF EXISTS oral_prime_flow;
CREATE DATABASE oral_prime_flow CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE oral_prime_flow;

-- =====================================================
-- TABELA DE USUÁRIOS
-- =====================================================
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    name VARCHAR(255) NOT NULL,
    phone VARCHAR(20),
    date_of_birth DATE,
    cpf VARCHAR(14) UNIQUE,
    role ENUM('admin', 'patient') DEFAULT 'patient',
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_email (email),
    INDEX idx_cpf (cpf),
    INDEX idx_role (role),
    INDEX idx_created_at (created_at)
);

-- =====================================================
-- TABELA DE DENTISTAS
-- =====================================================
CREATE TABLE dentists (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    cro VARCHAR(20) NOT NULL UNIQUE,
    specialties TEXT,
    phone VARCHAR(20),
    email VARCHAR(255) UNIQUE,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_cro (cro),
    INDEX idx_email (email),
    INDEX idx_name (name)
);

-- =====================================================
-- TABELA DE SERVIÇOS ODONTOLÓGICOS
-- =====================================================
CREATE TABLE services (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    duration_minutes INT NOT NULL DEFAULT 60,
    price DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    category VARCHAR(100),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_name (name),
    INDEX idx_category (category),
    INDEX idx_price (price)
);

-- =====================================================
-- TABELA DE AGENDAMENTOS
-- =====================================================
CREATE TABLE appointments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    patient_id INT NOT NULL,
    dentist_id INT NOT NULL,
    service_id INT NOT NULL,
    appointment_date DATE NOT NULL,
    appointment_time TIME NOT NULL,
    end_time TIME NOT NULL,
    status ENUM('pending', 'confirmed', 'cancelled', 'completed', 'no_show') DEFAULT 'pending',
    notes TEXT,
    cancellation_reason TEXT,
    total_price DECIMAL(10, 2),
    created_by INT,
    confirmed_by INT,
    cancelled_by INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (patient_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (dentist_id) REFERENCES dentists(id) ON DELETE RESTRICT,
    FOREIGN KEY (service_id) REFERENCES services(id) ON DELETE RESTRICT,
    FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL,
    FOREIGN KEY (confirmed_by) REFERENCES users(id) ON DELETE SET NULL,
    FOREIGN KEY (cancelled_by) REFERENCES users(id) ON DELETE SET NULL,
    
    UNIQUE KEY unique_appointment_slot (dentist_id, appointment_date, appointment_time),
    INDEX idx_patient_id (patient_id),
    INDEX idx_dentist_id (dentist_id),
    INDEX idx_service_id (service_id),
    INDEX idx_appointment_date (appointment_date),
    INDEX idx_appointment_datetime (appointment_date, appointment_time),
    INDEX idx_status (status),
    INDEX idx_created_at (created_at)
);

-- =====================================================
-- TABELA DE HORÁRIOS DISPONÍVEIS DOS DENTISTAS
-- =====================================================
CREATE TABLE dentist_availability (
    id INT AUTO_INCREMENT PRIMARY KEY,
    dentist_id INT NOT NULL,
    day_of_week TINYINT NOT NULL, -- 0=Domingo, 1=Segunda, ..., 6=Sábado
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (dentist_id) REFERENCES dentists(id) ON DELETE CASCADE,
    UNIQUE KEY unique_dentist_schedule (dentist_id, day_of_week, start_time),
    INDEX idx_dentist_day (dentist_id, day_of_week)
);

-- =====================================================
-- TABELA DE EXCEÇÕES DE HORÁRIO (FERIADOS, FOLGAS, ETC.)
-- =====================================================
CREATE TABLE schedule_exceptions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    dentist_id INT NOT NULL,
    exception_date DATE NOT NULL,
    start_time TIME,
    end_time TIME,
    type ENUM('unavailable', 'special_hours') DEFAULT 'unavailable',
    reason VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (dentist_id) REFERENCES dentists(id) ON DELETE CASCADE,
    UNIQUE KEY unique_dentist_exception (dentist_id, exception_date, start_time),
    INDEX idx_dentist_date (dentist_id, exception_date)
);

-- =====================================================
-- TABELA DE TOKENS DE REFRESH JWT
-- =====================================================
CREATE TABLE refresh_tokens (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    token VARCHAR(255) NOT NULL UNIQUE,
    expires_at TIMESTAMP NOT NULL,
    is_revoked BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user_id (user_id),
    INDEX idx_token (token),
    INDEX idx_expires_at (expires_at)
);

-- =====================================================
-- TABELA DE LOGS DE AUDITORIA
-- =====================================================
CREATE TABLE audit_logs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    action VARCHAR(100) NOT NULL,
    table_name VARCHAR(50) NOT NULL,
    record_id INT,
    old_values JSON,
    new_values JSON,
    ip_address VARCHAR(45),
    user_agent TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_user_id (user_id),
    INDEX idx_action (action),
    INDEX idx_table_record (table_name, record_id),
    INDEX idx_created_at (created_at)
);

-- =====================================================
-- TABELA DE CONFIGURAÇÕES DO SISTEMA
-- =====================================================
CREATE TABLE system_settings (
    id INT AUTO_INCREMENT PRIMARY KEY,
    setting_key VARCHAR(100) NOT NULL UNIQUE,
    setting_value TEXT,
    description TEXT,
    data_type ENUM('string', 'number', 'boolean', 'json') DEFAULT 'string',
    is_public BOOLEAN DEFAULT FALSE,
    updated_by INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (updated_by) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_setting_key (setting_key),
    INDEX idx_is_public (is_public)
);

-- =====================================================
-- TRIGGERS PARA AUDITORIA AUTOMÁTICA
-- =====================================================

DELIMITER $$

-- Trigger para auditoria de usuários
CREATE TRIGGER users_audit_insert 
AFTER INSERT ON users 
FOR EACH ROW 
BEGIN
    INSERT INTO audit_logs (user_id, action, table_name, record_id, new_values, created_at)
    VALUES (NEW.id, 'INSERT', 'users', NEW.id, 
            JSON_OBJECT('email', NEW.email, 'name', NEW.name, 'role', NEW.role), 
            NOW());
END$$

CREATE TRIGGER users_audit_update 
AFTER UPDATE ON users 
FOR EACH ROW 
BEGIN
    INSERT INTO audit_logs (user_id, action, table_name, record_id, old_values, new_values, created_at)
    VALUES (NEW.id, 'UPDATE', 'users', NEW.id,
            JSON_OBJECT('email', OLD.email, 'name', OLD.name, 'role', OLD.role, 'is_active', OLD.is_active),
            JSON_OBJECT('email', NEW.email, 'name', NEW.name, 'role', NEW.role, 'is_active', NEW.is_active),
            NOW());
END$$

-- Trigger para auditoria de agendamentos
CREATE TRIGGER appointments_audit_insert 
AFTER INSERT ON appointments 
FOR EACH ROW 
BEGIN
    INSERT INTO audit_logs (user_id, action, table_name, record_id, new_values, created_at)
    VALUES (NEW.created_by, 'INSERT', 'appointments', NEW.id,
            JSON_OBJECT('patient_id', NEW.patient_id, 'dentist_id', NEW.dentist_id, 
                       'service_id', NEW.service_id, 'appointment_date', NEW.appointment_date,
                       'appointment_time', NEW.appointment_time, 'status', NEW.status),
            NOW());
END$$

CREATE TRIGGER appointments_audit_update 
AFTER UPDATE ON appointments 
FOR EACH ROW 
BEGIN
    INSERT INTO audit_logs (user_id, action, table_name, record_id, old_values, new_values, created_at)
    VALUES (COALESCE(NEW.confirmed_by, NEW.cancelled_by, NEW.created_by), 'UPDATE', 'appointments', NEW.id,
            JSON_OBJECT('status', OLD.status, 'notes', OLD.notes),
            JSON_OBJECT('status', NEW.status, 'notes', NEW.notes),
            NOW());
END$$

DELIMITER ;

-- =====================================================
-- VIEWS ÚTEIS PARA RELATÓRIOS
-- =====================================================

-- View para agendamentos com informações completas
CREATE VIEW appointments_detailed AS
SELECT 
    a.id,
    a.appointment_date,
    a.appointment_time,
    a.end_time,
    a.status,
    a.notes,
    a.total_price,
    u.name AS patient_name,
    u.phone AS patient_phone,
    u.email AS patient_email,
    d.name AS dentist_name,
    d.cro AS dentist_cro,
    s.name AS service_name,
    s.duration_minutes,
    s.category AS service_category,
    a.created_at,
    a.updated_at
FROM appointments a
JOIN users u ON a.patient_id = u.id
JOIN dentists d ON a.dentist_id = d.id
JOIN services s ON a.service_id = s.id;

-- View para estatísticas de agendamentos
CREATE VIEW appointment_statistics AS
SELECT 
    DATE(appointment_date) as date,
    COUNT(*) as total_appointments,
    COUNT(CASE WHEN status = 'confirmed' THEN 1 END) as confirmed_count,
    COUNT(CASE WHEN status = 'pending' THEN 1 END) as pending_count,
    COUNT(CASE WHEN status = 'cancelled' THEN 1 END) as cancelled_count,
    COUNT(CASE WHEN status = 'completed' THEN 1 END) as completed_count,
    SUM(CASE WHEN status IN ('confirmed', 'completed') THEN total_price ELSE 0 END) as total_revenue
FROM appointments 
GROUP BY DATE(appointment_date);

-- =====================================================
-- ÍNDICES ADICIONAIS PARA PERFORMANCE
-- =====================================================

-- Índice composto para busca eficiente de agendamentos
CREATE INDEX idx_appointments_patient_date_status ON appointments (patient_id, appointment_date, status);

-- Índice para busca por período
CREATE INDEX idx_appointments_date_range ON appointments (appointment_date, appointment_time, status);

-- Índice para dentista e data
CREATE INDEX idx_appointments_dentist_date ON appointments (dentist_id, appointment_date, status);

-- =====================================================
-- COMENTÁRIOS NAS TABELAS
-- =====================================================

ALTER TABLE users COMMENT = 'Tabela de usuários do sistema (pacientes e administradores)';
ALTER TABLE dentists COMMENT = 'Tabela de dentistas cadastrados na clínica';
ALTER TABLE services COMMENT = 'Tabela de serviços odontológicos oferecidos';
ALTER TABLE appointments COMMENT = 'Tabela principal de agendamentos de consultas';
ALTER TABLE dentist_availability COMMENT = 'Horários de trabalho dos dentistas por dia da semana';
ALTER TABLE schedule_exceptions COMMENT = 'Exceções de horário (feriados, folgas, horários especiais)';
ALTER TABLE refresh_tokens COMMENT = 'Tokens de refresh para autenticação JWT';
ALTER TABLE audit_logs COMMENT = 'Log de auditoria para rastreamento de mudanças';
ALTER TABLE system_settings COMMENT = 'Configurações globais do sistema';

-- =====================================================
-- FINALIZAÇÃO
-- =====================================================

-- Habilitar event scheduler para limpeza automática
SET GLOBAL event_scheduler = ON;

-- Evento para limpeza de tokens expirados (executa diariamente às 2h)
CREATE EVENT IF NOT EXISTS cleanup_expired_tokens
ON SCHEDULE EVERY 1 DAY STARTS TIMESTAMP(CURRENT_DATE) + INTERVAL 2 HOUR
DO
  DELETE FROM refresh_tokens WHERE expires_at < NOW() OR is_revoked = TRUE;

COMMIT;