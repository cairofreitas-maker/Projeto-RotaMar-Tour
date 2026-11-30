
-- =====================================
-- BANCO DE DADOS ROTAMAR&TOUR
-- =====================================

CREATE DATABASE rotamar_tour
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;

USE rotamar_tour;

-- =====================================
-- 1. TABELA DE TERMINAIS
-- =====================================

CREATE TABLE terminais (
    id_terminal INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    cidade VARCHAR(100) NOT NULL,
    endereco VARCHAR(255),
    descricao TEXT,
    status ENUM('Ativo', 'Inativo') DEFAULT 'Ativo'
);

-- =====================================
-- 2. TABELA DE ROTAS
-- =====================================

CREATE TABLE rotas (
    id_rota INT AUTO_INCREMENT PRIMARY KEY,
    terminal_origem INT NOT NULL,
    terminal_destino INT NOT NULL,
    distancia_km DECIMAL(8,2),
    duracao_minutos INT,
    descricao TEXT,
    status ENUM('Ativa', 'Inativa') DEFAULT 'Ativa',

    FOREIGN KEY (terminal_origem)
        REFERENCES terminais(id_terminal),

    FOREIGN KEY (terminal_destino)
        REFERENCES terminais(id_terminal)
);

-- =====================================
-- 3. TABELA DE HORÁRIOS
-- =====================================

CREATE TABLE horarios (
    id_horario INT AUTO_INCREMENT PRIMARY KEY,
    id_rota INT NOT NULL,
    horario_saida TIME NOT NULL,
    horario_chegada TIME,
    dias_operacao VARCHAR(100),
    observacao TEXT,
    status ENUM('Disponível', 'Indisponível')
        DEFAULT 'Disponível',

    FOREIGN KEY (id_rota)
        REFERENCES rotas(id_rota)
);

-- =====================================
-- 4. TABELA DE AVISOS
-- =====================================

CREATE TABLE avisos (
    id_aviso INT AUTO_INCREMENT PRIMARY KEY,
    titulo VARCHAR(150) NOT NULL,
    mensagem TEXT NOT NULL,
    tipo ENUM('Informação', 'Atenção', 'Urgente')
        DEFAULT 'Informação',
    data_publicacao DATETIME DEFAULT CURRENT_TIMESTAMP,
    status ENUM('Publicado', 'Arquivado')
        DEFAULT 'Publicado'
);

-- =====================================
-- CADASTRO INICIAL DOS TERMINAIS
-- =====================================

INSERT INTO terminais
(nome, cidade, endereco, descricao)
VALUES
('Terminal de São Joaquim', 'Salvador',
 'Água de Meninos, Salvador - BA',
 'Terminal marítimo de Salvador.'),

('Terminal de Bom Despacho', 'Itaparica',
 'Bom Despacho, Ilha de Itaparica - BA',
 'Terminal marítimo de Bom Despacho.');

-- =====================================
-- CADASTRO DA ROTA
-- =====================================

INSERT INTO rotas
(terminal_origem, terminal_destino, descricao)
VALUES
(1, 2, 'Travessia marítima Salvador - Bom Despacho.');

-- =====================================
-- CADASTRO DE HORÁRIOS DEMONSTRATIVOS
-- =====================================

INSERT INTO horarios
(id_rota, horario_saida, horario_chegada,
 dias_operacao, observacao)
VALUES
(1, '08:00:00', '09:00:00',
 'Todos os dias', 'Horário demonstrativo.'),

(1, '10:00:00', '11:00:00',
 'Todos os dias', 'Horário demonstrativo.'),

(1, '12:00:00', '13:00:00',
 'Todos os dias', 'Horário demonstrativo.');

-- =====================================
-- AVISO INICIAL
-- =====================================

INSERT INTO avisos
(titulo, mensagem, tipo)
VALUES
('Bem-vindo ao RotaMar&Tour',
 'Consulte informações sobre as travessias marítimas.',
 'Informação');

-- =====================================
-- CONSULTA GERAL
-- =====================================

SELECT
    r.id_rota,
    origem.nome AS origem,
    destino.nome AS destino,
    h.horario_saida,
    h.horario_chegada,
    h.status
FROM rotas r
INNER JOIN terminais origem
    ON r.terminal_origem = origem.id_terminal
INNER JOIN terminais destino
    ON r.terminal_destino = destino.id_terminal
INNER JOIN horarios h
    ON r.id_rota = h.id_rota;
