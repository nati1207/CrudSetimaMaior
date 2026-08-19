## CRIAR UM BANCO

CREATE DATABASE PAM_2;

## ENTRAR NO BANCO

USE PAM_2;

## TABELA DE PRODUTOS (instrumentos da vitrine)
-- FOTO guarda apenas o NOME DO ARQUIVO (string). O arquivo em si fica
-- salvo na pasta Server/uploads, servida pelo Express em /uploads/<foto>.

CREATE TABLE PRODUTOS(
ID INT PRIMARY KEY AUTO_INCREMENT,
FOTO VARCHAR(255),
NOME VARCHAR(100) NOT NULL,
VALOR DECIMAL(10,2) NOT NULL,
ESTOQUE INT NOT NULL DEFAULT 0,
CATEGORIA VARCHAR(60) NOT NULL
);

## TABELA DE USUARIOS (clientes que se cadastram e o administrador)
-- SENHA guarda o hash gerado pelo bcrypt, nunca a senha em texto puro.
-- TIPO diferencia o usuario: 'cliente' (cadastro pela vitrine) ou 'admin'.

CREATE TABLE USUARIOS(
ID INT PRIMARY KEY AUTO_INCREMENT,
NOME VARCHAR(100) NOT NULL,
LOGIN VARCHAR(60) NOT NULL UNIQUE,
SENHA VARCHAR(255) NOT NULL,
TIPO VARCHAR(20) NOT NULL DEFAULT 'cliente'
);


## DADOS DE EXEMPLO

INSERT INTO PRODUTOS (FOTO, NOME, VALOR, ESTOQUE, CATEGORIA) VALUES
('1787101830182-Sax_tenor_Selmer_Mark_VI.jpg', 'Sax tenor Selmer Mark VI', 28500.00, 1, 'Saxofones'),
('1787102156522-Trompete_Bach_Stradivarius_37.jpg', 'Trompete Bach Stradivarius 37', 14200.00, 3, 'Trompetes'),
('1787101912399-Guitarra_Gibson_ES-175.jpg', 'Contrabaixo acústico Kay M-1', 31800.00, 1, 'Contrabaixo acústico'),
('1787102012864-Contrabaixo-acÃºstico-Kay-M-1.png', 'Guitarra Gibson ES-175', 26900.00, 2, 'Guitarras'),
('1787102046705-Bateria_Gretsch_Broadkaster.jpg', 'Clarinete Buffet R13', 9700.00, 0, 'Clarinetes'),
('1787102078358-Clarinete-Buffet-R13.png', 'Bateria Gretsch Broadkaster', 18400.00, 1, 'Bateria');

-- Não inserimos o usuário admin aqui porque a SENHA precisa ser um hash
-- bcrypt (não texto puro). O próprio servidor (index.js) cria o usuário
-- "admin" / senha "admin123" automaticamente na primeira vez que rodar,
-- se a tabela USUARIOS estiver vazia.
