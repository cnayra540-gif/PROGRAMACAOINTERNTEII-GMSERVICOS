-- Script para uma instalação NOVA do banco gm_servicos.
-- Se você já possui o banco criado seguindo os scripts anteriores,
-- use api/atualizar-banco-existente.sql em vez de executar este arquivo.

CREATE DATABASE IF NOT EXISTS gm_servicos;
USE gm_servicos;

CREATE TABLE IF NOT EXISTS categorias (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(100) NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS empresas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(150) NOT NULL,
    cidade VARCHAR(100),
    email VARCHAR(150)
);

CREATE TABLE IF NOT EXISTS vagas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    titulo VARCHAR(150) NOT NULL,
    categoria VARCHAR(100) NOT NULL,
    cidade VARCHAR(100) NOT NULL DEFAULT '',
    tipo_contrato VARCHAR(50) NOT NULL,
    descricao TEXT NOT NULL,
    requisitos TEXT,
    pcd BOOLEAN DEFAULT FALSE,
    status ENUM('Ativa', 'Inativa') DEFAULT 'Ativa',
    data_cadastro TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    id_categoria INT NOT NULL,
    id_empresa INT NOT NULL,
    CONSTRAINT fk_vagas_categoria
        FOREIGN KEY (id_categoria) REFERENCES categorias(id),
    CONSTRAINT fk_vagas_empresa
        FOREIGN KEY (id_empresa) REFERENCES empresas(id)
);

INSERT IGNORE INTO categorias (nome) VALUES
('Administrativo'),
('Tecnologia'),
('Limpeza e conservação'),
('Alimentação'),
('Obras e maquinário'),
('Manutenção elétrica');

INSERT INTO empresas (nome, cidade, email)
SELECT 'GM Serviços', 'Canoinhas', 'contato@gmservicos.com.br'
WHERE NOT EXISTS (SELECT 1 FROM empresas WHERE nome = 'GM Serviços');
