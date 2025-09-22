-- =====================================================
-- ORAL PRIME FLOW - SEED DATA
-- Dados iniciais para o sistema
-- =====================================================

USE oral_prime_flow;

-- Desabilitar verificação de chaves estrangeiras temporariamente
SET FOREIGN_KEY_CHECKS = 0;

-- =====================================================
-- USUÁRIOS INICIAIS
-- =====================================================

-- Admin principal (senha: admin123)
INSERT INTO users (id, email, password, name, phone, date_of_birth, cpf, role, is_active, created_at) VALUES
(1, 'admin@oralprime.com', '$2b$12$LQv3c1yqBwlVHpPjrXFuQOKKs5dLRLhqzQH0WSqDFfCXG8P0wJ.O2', 'Administrador Geral', '(11) 99999-9999', '1985-01-15', '123.456.789-00', 'admin', TRUE, NOW()),
(2, 'admin2@oralprime.com', '$2b$12$LQv3c1yqBwlVHpPjrXFuQOKKs5dLRLhqzQH0WSqDFfCXG8P0wJ.O2', 'Administrador Auxiliar', '(11) 98888-8888', '1990-05-20', '987.654.321-11', 'admin', TRUE, NOW());

-- Pacientes de exemplo (senha: patient123)
INSERT INTO users (id, email, password, name, phone, date_of_birth, cpf, role, is_active, created_at) VALUES
(3, 'joao.silva@email.com', '$2b$12$8Qv9EfgKDtNnX7vL2mRzEOHjq4xQWkP3nN1zKL5jM9pX8rY2sA6B.', 'João Silva', '(11) 91111-1111', '1992-03-10', '111.222.333-44', 'patient', TRUE, NOW()),
(4, 'maria.santos@email.com', '$2b$12$8Qv9EfgKDtNnX7vL2mRzEOHjq4xQWkP3nN1zKL5jM9pX8rY2sA6B.', 'Maria Santos', '(11) 92222-2222', '1988-07-25', '222.333.444-55', 'patient', TRUE, NOW()),
(5, 'pedro.oliveira@email.com', '$2b$12$8Qv9EfgKDtNnX7vL2mRzEOHjq4xQWkP3nN1zKL5jM9pX8rY2sA6B.', 'Pedro Oliveira', '(11) 93333-3333', '1995-12-05', '333.444.555-66', 'patient', TRUE, NOW()),
(6, 'ana.costa@email.com', '$2b$12$8Qv9EfgKDtNnX7vL2mRzEOHjq4xQWkP3nN1zKL5jM9pX8rY2sA6B.', 'Ana Costa', '(11) 94444-4444', '1987-09-15', '444.555.666-77', 'patient', TRUE, NOW()),
(7, 'carlos.ferreira@email.com', '$2b$12$8Qv9EfgKDtNnX7vL2mRzEOHjq4xQWkP3nN1zKL5jM9pX8rY2sA6B.', 'Carlos Ferreira', '(11) 95555-5555', '1990-11-30', '555.666.777-88', 'patient', TRUE, NOW());

-- =====================================================
-- DENTISTAS
-- =====================================================

INSERT INTO dentists (id, name, cro, specialties, phone, email, is_active, created_at) VALUES
(1, 'Dr. Ricardo Mendoza', 'SP-12345', 'Ortodontia, Implantodontia', '(11) 3001-1001', 'ricardo.mendoza@oralprime.com', TRUE, NOW()),
(2, 'Dra. Fernanda Alves', 'SP-23456', 'Periodontia, Cirurgia Oral', '(11) 3001-1002', 'fernanda.alves@oralprime.com', TRUE, NOW()),
(3, 'Dr. Lucas Barbosa', 'SP-34567', 'Endodontia, Prótese', '(11) 3001-1003', 'lucas.barbosa@oralprime.com', TRUE, NOW()),
(4, 'Dra. Patricia Rocha', 'SP-45678', 'Odontopediatria, Estética', '(11) 3001-1004', 'patricia.rocha@oralprime.com', TRUE, NOW()),
(5, 'Dr. Guilherme Nunes', 'SP-56789', 'Cirurgia Buco-maxilo-facial', '(11) 3001-1005', 'guilherme.nunes@oralprime.com', TRUE, NOW());

-- =====================================================
-- SERVIÇOS ODONTOLÓGICOS
-- =====================================================

INSERT INTO services (id, name, description, duration_minutes, price, category, is_active, created_at) VALUES
-- Consultas e Exames
(1, 'Consulta de Avaliação', 'Primeira consulta com avaliação completa e plano de tratamento', 60, 150.00, 'Consulta', TRUE, NOW()),
(2, 'Consulta de Retorno', 'Consulta de acompanhamento e revisão', 30, 80.00, 'Consulta', TRUE, NOW()),
(3, 'Radiografia Panorâmica', 'Exame radiográfico completo da arcada dentária', 15, 120.00, 'Exame', TRUE, NOW()),
(4, 'Radiografia Periapical', 'Radiografia específica de dente individual', 10, 50.00, 'Exame', TRUE, NOW()),

-- Procedimentos Preventivos
(5, 'Limpeza Dental (Profilaxia)', 'Remoção de placa bacteriana e tártaro', 45, 180.00, 'Preventivo', TRUE, NOW()),
(6, 'Aplicação de Flúor', 'Tratamento preventivo com flúor', 20, 80.00, 'Preventivo', TRUE, NOW()),
(7, 'Selante de Sulcos e Fissuras', 'Proteção preventiva para molares', 30, 120.00, 'Preventivo', TRUE, NOW()),

-- Procedimentos Restauradores
(8, 'Restauração com Resina', 'Restauração estética com resina composta', 60, 250.00, 'Restaurador', TRUE, NOW()),
(9, 'Restauração com Amálgama', 'Restauração com amálgama de prata', 45, 180.00, 'Restaurador', TRUE, NOW()),
(10, 'Coroa Protética', 'Prótese unitária (coroa)', 90, 1200.00, 'Prótese', TRUE, NOW()),
(11, 'Faceta de Porcelana', 'Laminado cerâmico estético', 120, 1800.00, 'Estético', TRUE, NOW()),

-- Endodontia
(12, 'Tratamento de Canal (Anterior)', 'Endodontia de dente anterior', 90, 800.00, 'Endodontia', TRUE, NOW()),
(13, 'Tratamento de Canal (Posterior)', 'Endodontia de dente posterior', 120, 1200.00, 'Endodontia', TRUE, NOW()),
(14, 'Retratamento Endodôntico', 'Retratamento de canal já realizado', 150, 1500.00, 'Endodontia', TRUE, NOW()),

-- Cirurgia
(15, 'Extração Simples', 'Remoção de dente sem complicações', 30, 200.00, 'Cirurgia', TRUE, NOW()),
(16, 'Extração de Siso', 'Remoção de terceiro molar', 60, 400.00, 'Cirurgia', TRUE, NOW()),
(17, 'Extração Cirúrgica', 'Remoção cirúrgica complexa', 90, 600.00, 'Cirurgia', TRUE, NOW()),
(18, 'Implante Dentário', 'Colocação de implante de titânio', 120, 2500.00, 'Implante', TRUE, NOW()),

-- Ortodontia
(19, 'Consulta Ortodôntica', 'Avaliação para aparelho ortodôntico', 60, 200.00, 'Ortodontia', TRUE, NOW()),
(20, 'Instalação de Aparelho Fixo', 'Colocação inicial do aparelho fixo', 180, 1500.00, 'Ortodontia', TRUE, NOW()),
(21, 'Manutenção Ortodôntica', 'Ajuste mensal do aparelho ortodôntico', 30, 200.00, 'Ortodontia', TRUE, NOW()),
(22, 'Remoção de Aparelho Ortodôntico', 'Retirada do aparelho e contenção', 120, 800.00, 'Ortodontia', TRUE, NOW()),

-- Periodontia
(23, 'Raspagem e Alisamento Radicular', 'Tratamento de doença periodontal', 90, 400.00, 'Periodontia', TRUE, NOW()),
(24, 'Cirurgia Periodontal', 'Procedimento cirúrgico periodontal', 120, 800.00, 'Periodontia', TRUE, NOW()),
(25, 'Enxerto Gengival', 'Cirurgia de enxerto de gengiva', 150, 1200.00, 'Periodontia', TRUE, NOW()),

-- Estética
(26, 'Clareamento Dental (Consultório)', 'Clareamento profissional', 90, 800.00, 'Estético', TRUE, NOW()),
(27, 'Clareamento Caseiro', 'Kit para clareamento domiciliar', 30, 500.00, 'Estético', TRUE, NOW()),
(28, 'Harmonização Orofacial', 'Procedimentos estéticos faciais', 120, 1500.00, 'Estético', TRUE, NOW()),

-- Odontopediatria
(29, 'Consulta Infantil', 'Consulta odontológica para crianças', 45, 120.00, 'Infantil', TRUE, NOW()),
(30, 'Aplicação de Selante Infantil', 'Selante preventivo para crianças', 30, 100.00, 'Infantil', TRUE, NOW());

-- =====================================================
-- HORÁRIOS DE FUNCIONAMENTO DOS DENTISTAS
-- =====================================================

-- Dr. Ricardo Mendoza (Segunda a Sexta: 8h-17h)
INSERT INTO dentist_availability (dentist_id, day_of_week, start_time, end_time, is_active) VALUES
(1, 1, '08:00:00', '17:00:00', TRUE), -- Segunda
(1, 2, '08:00:00', '17:00:00', TRUE), -- Terça
(1, 3, '08:00:00', '17:00:00', TRUE), -- Quarta
(1, 4, '08:00:00', '17:00:00', TRUE), -- Quinta
(1, 5, '08:00:00', '17:00:00', TRUE); -- Sexta

-- Dra. Fernanda Alves (Segunda a Sexta: 9h-18h)
INSERT INTO dentist_availability (dentist_id, day_of_week, start_time, end_time, is_active) VALUES
(2, 1, '09:00:00', '18:00:00', TRUE),
(2, 2, '09:00:00', '18:00:00', TRUE),
(2, 3, '09:00:00', '18:00:00', TRUE),
(2, 4, '09:00:00', '18:00:00', TRUE),
(2, 5, '09:00:00', '18:00:00', TRUE);

-- Dr. Lucas Barbosa (Terça a Sábado: 8h-16h)
INSERT INTO dentist_availability (dentist_id, day_of_week, start_time, end_time, is_active) VALUES
(3, 2, '08:00:00', '16:00:00', TRUE), -- Terça
(3, 3, '08:00:00', '16:00:00', TRUE), -- Quarta
(3, 4, '08:00:00', '16:00:00', TRUE), -- Quinta
(3, 5, '08:00:00', '16:00:00', TRUE), -- Sexta
(3, 6, '08:00:00', '16:00:00', TRUE); -- Sábado

-- Dra. Patricia Rocha (Segunda a Sexta: 13h-21h)
INSERT INTO dentist_availability (dentist_id, day_of_week, start_time, end_time, is_active) VALUES
(4, 1, '13:00:00', '21:00:00', TRUE),
(4, 2, '13:00:00', '21:00:00', TRUE),
(4, 3, '13:00:00', '21:00:00', TRUE),
(4, 4, '13:00:00', '21:00:00', TRUE),
(4, 5, '13:00:00', '21:00:00', TRUE);

-- Dr. Guilherme Nunes (Segunda a Quinta: 7h-15h)
INSERT INTO dentist_availability (dentist_id, day_of_week, start_time, end_time, is_active) VALUES
(5, 1, '07:00:00', '15:00:00', TRUE),
(5, 2, '07:00:00', '15:00:00', TRUE),
(5, 3, '07:00:00', '15:00:00', TRUE),
(5, 4, '07:00:00', '15:00:00', TRUE);

-- =====================================================
-- AGENDAMENTOS DE EXEMPLO
-- =====================================================

-- Agendamentos para os próximos dias (confirmados)
INSERT INTO appointments (patient_id, dentist_id, service_id, appointment_date, appointment_time, end_time, status, notes, total_price, created_by, confirmed_by, created_at) VALUES
(3, 1, 1, DATE_ADD(CURDATE(), INTERVAL 1 DAY), '09:00:00', '10:00:00', 'confirmed', 'Primeira consulta - avaliação geral', 150.00, 1, 1, NOW()),
(4, 2, 5, DATE_ADD(CURDATE(), INTERVAL 1 DAY), '10:00:00', '10:45:00', 'confirmed', 'Limpeza de rotina', 180.00, 1, 1, NOW()),
(5, 3, 12, DATE_ADD(CURDATE(), INTERVAL 2 DAY), '14:00:00', '15:30:00', 'confirmed', 'Tratamento de canal - dente 11', 800.00, 1, 1, NOW()),
(6, 4, 29, DATE_ADD(CURDATE(), INTERVAL 2 DAY), '15:00:00', '15:45:00', 'confirmed', 'Consulta infantil - primeira vez', 120.00, 1, 1, NOW()),
(7, 1, 8, DATE_ADD(CURDATE(), INTERVAL 3 DAY), '11:00:00', '12:00:00', 'confirmed', 'Restauração em resina - molar inferior', 250.00, 1, 1, NOW());

-- Agendamentos pendentes de confirmação
INSERT INTO appointments (patient_id, dentist_id, service_id, appointment_date, appointment_time, end_time, status, notes, total_price, created_by, created_at) VALUES
(3, 2, 23, DATE_ADD(CURDATE(), INTERVAL 4 DAY), '16:00:00', '17:30:00', 'pending', 'Raspagem periodontal', 400.00, 3, NOW()),
(4, 3, 13, DATE_ADD(CURDATE(), INTERVAL 5 DAY), '09:00:00', '11:00:00', 'pending', 'Canal em molar - sessão única', 1200.00, 4, NOW()),
(5, 4, 26, DATE_ADD(CURDATE(), INTERVAL 6 DAY), '18:00:00', '19:30:00', 'pending', 'Clareamento dental', 800.00, 5, NOW());

-- Agendamentos passados (completados)
INSERT INTO appointments (patient_id, dentist_id, service_id, appointment_date, appointment_time, end_time, status, notes, total_price, created_by, confirmed_by, created_at) VALUES
(3, 1, 5, DATE_SUB(CURDATE(), INTERVAL 15 DAY), '10:00:00', '10:45:00', 'completed', 'Limpeza realizada com sucesso', 180.00, 1, 1, DATE_SUB(NOW(), INTERVAL 20 DAY)),
(4, 2, 15, DATE_SUB(CURDATE(), INTERVAL 10 DAY), '14:00:00', '14:30:00', 'completed', 'Extração de pré-molar sem complicações', 200.00, 1, 1, DATE_SUB(NOW(), INTERVAL 15 DAY)),
(6, 3, 8, DATE_SUB(CURDATE(), INTERVAL 7 DAY), '16:00:00', '17:00:00', 'completed', 'Restauração concluída', 250.00, 1, 1, DATE_SUB(NOW(), INTERVAL 12 DAY));

-- Alguns agendamentos cancelados
INSERT INTO appointments (patient_id, dentist_id, service_id, appointment_date, appointment_time, end_time, status, notes, cancellation_reason, total_price, created_by, cancelled_by, created_at) VALUES
(7, 4, 19, DATE_SUB(CURDATE(), INTERVAL 5 DAY), '15:00:00', '16:00:00', 'cancelled', 'Reagendamento solicitado', 'Paciente teve imprevisto', 200.00, 1, 1, DATE_SUB(NOW(), INTERVAL 10 DAY)),
(5, 1, 18, DATE_ADD(CURDATE(), INTERVAL 7 DAY), '08:00:00', '10:00:00', 'cancelled', 'Cancelado pelo dentista', 'Dentista ficou doente', 2500.00, 5, 1, NOW());

-- =====================================================
-- EXCEÇÕES DE HORÁRIO (EXEMPLO)
-- =====================================================

-- Dr. Ricardo indisponível no feriado
INSERT INTO schedule_exceptions (dentist_id, exception_date, type, reason) VALUES
(1, DATE_ADD(CURDATE(), INTERVAL 15 DAY), 'unavailable', 'Feriado Nacional'),
(2, DATE_ADD(CURDATE(), INTERVAL 15 DAY), 'unavailable', 'Feriado Nacional');

-- Dra. Patricia com horário especial
INSERT INTO schedule_exceptions (dentist_id, exception_date, start_time, end_time, type, reason) VALUES
(4, DATE_ADD(CURDATE(), INTERVAL 10 DAY), '09:00:00', '17:00:00', 'special_hours', 'Horário especial - congresso');

-- =====================================================
-- CONFIGURAÇÕES DO SISTEMA
-- =====================================================

INSERT INTO system_settings (setting_key, setting_value, description, data_type, is_public) VALUES
('clinic_name', 'Oral Prime Flow', 'Nome da clínica', 'string', TRUE),
('clinic_address', 'Rua das Flores, 123 - Centro, São Paulo - SP', 'Endereço da clínica', 'string', TRUE),
('clinic_phone', '(11) 3001-1000', 'Telefone principal da clínica', 'string', TRUE),
('clinic_email', 'contato@oralprime.com', 'E-mail de contato', 'string', TRUE),
('appointment_duration_default', '60', 'Duração padrão dos agendamentos em minutos', 'number', FALSE),
('appointment_buffer_time', '15', 'Tempo de buffer entre consultas em minutos', 'number', FALSE),
('max_appointments_per_day', '12', 'Máximo de agendamentos por dentista por dia', 'number', FALSE),
('advance_booking_days', '90', 'Dias de antecedência máxima para agendamento', 'number', FALSE),
('cancellation_deadline_hours', '24', 'Prazo mínimo para cancelamento em horas', 'number', FALSE),
('business_hours_start', '07:00', 'Horário de início de funcionamento', 'string', TRUE),
('business_hours_end', '21:00', 'Horário de término de funcionamento', 'string', TRUE),
('lunch_break_start', '12:00', 'Início do intervalo de almoço', 'string', FALSE),
('lunch_break_end', '13:00', 'Fim do intervalo de almoço', 'string', FALSE),
('enable_sms_notifications', 'false', 'Habilitar notificações por SMS', 'boolean', FALSE),
('enable_email_notifications', 'true', 'Habilitar notificações por e-mail', 'boolean', FALSE),
('appointment_reminder_hours', '24', 'Lembrete de consulta em horas de antecedência', 'number', FALSE);

-- =====================================================
-- ALGUNS LOGS DE AUDITORIA DE EXEMPLO
-- =====================================================

INSERT INTO audit_logs (user_id, action, table_name, record_id, new_values, ip_address, user_agent, created_at) VALUES
(1, 'LOGIN', 'users', 1, JSON_OBJECT('login_time', NOW()), '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)', DATE_SUB(NOW(), INTERVAL 1 HOUR)),
(1, 'CREATE_APPOINTMENT', 'appointments', 1, JSON_OBJECT('patient_id', 3, 'dentist_id', 1), '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)', DATE_SUB(NOW(), INTERVAL 30 MINUTE)),
(2, 'LOGIN', 'users', 2, JSON_OBJECT('login_time', NOW()), '192.168.1.100', 'Mozilla/5.0 (Macintosh; Intel Mac OS X)', DATE_SUB(NOW(), INTERVAL 15 MINUTE));

-- Reabilitar verificação de chaves estrangeiras
SET FOREIGN_KEY_CHECKS = 1;

-- =====================================================
-- VERIFICAÇÕES DE INTEGRIDADE
-- =====================================================

-- Verificar se todos os agendamentos têm pacientes válidos
SELECT 'Verificando integridade dos agendamentos...' as status;
SELECT COUNT(*) as total_appointments FROM appointments;
SELECT COUNT(*) as appointments_with_valid_patients FROM appointments a JOIN users u ON a.patient_id = u.id;

-- Verificar se todos os dentistas têm horários definidos
SELECT 'Verificando horários dos dentistas...' as status;
SELECT d.name, COUNT(da.id) as availability_slots 
FROM dentists d 
LEFT JOIN dentist_availability da ON d.id = da.dentist_id 
WHERE d.is_active = TRUE 
GROUP BY d.id, d.name;

-- Estatísticas gerais
SELECT 'Estatísticas do sistema:' as info;
SELECT 
    (SELECT COUNT(*) FROM users WHERE role = 'patient') as total_patients,
    (SELECT COUNT(*) FROM users WHERE role = 'admin') as total_admins,
    (SELECT COUNT(*) FROM dentists WHERE is_active = TRUE) as active_dentists,
    (SELECT COUNT(*) FROM services WHERE is_active = TRUE) as active_services,
    (SELECT COUNT(*) FROM appointments) as total_appointments,
    (SELECT COUNT(*) FROM appointments WHERE status = 'confirmed') as confirmed_appointments,
    (SELECT COUNT(*) FROM appointments WHERE status = 'pending') as pending_appointments;

-- =====================================================
-- MENSAGEM DE SUCESSO
-- =====================================================

SELECT '✅ Dados iniciais inseridos com sucesso!' as message,
       'Sistema pronto para uso!' as status,
       'Usuários criados: admin@oralprime.com e vários pacientes' as credentials,
       'Senha padrão: admin123 (admin) | patient123 (pacientes)' as passwords;