// importando os modulos
const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const multer = require('multer');
const bcrypt = require('bcryptjs');
const db = require('./bd');

const port = 3000;
const app = express();

app.use(cors());          // libera o front acessar a API mesmo em outra origem
app.use(express.json());  // le corpo em JSON (usado no login)

// pasta onde as fotos dos produtos sao guardadas (so o nome do arquivo vai pro banco)
const pastaUploads = path.join(__dirname, 'uploads');
if (!fs.existsSync(pastaUploads)) fs.mkdirSync(pastaUploads);

// arquivos estaticos: fotos dos produtos e o site (pasta Front) na raiz do servidor
app.use('/uploads', express.static(pastaUploads));
app.use(express.static(path.join(__dirname, '..', 'Front')));

// configura onde e com que nome o multer salva a foto enviada
const armazenamento = multer.diskStorage({
    destination: pastaUploads,
    filename: (req, file, cb) => {
        const nomeUnico = Date.now() + '-' + file.originalname.replace(/\s+/g, '_');
        cb(null, nomeUnico);
    }
});
const upload = multer({ storage: armazenamento });

// na primeira vez que o servidor roda, cria um usuario admin padrao
async function criarAdminPadrao() {
    const [usuarios] = await db.query('SELECT ID FROM USUARIOS WHERE TIPO = "admin" LIMIT 1');
    if (usuarios.length === 0) {
        const senhaCriptografada = await bcrypt.hash('admin123', 10);
        await db.query(
            'INSERT INTO USUARIOS (NOME, LOGIN, SENHA, TIPO) VALUES (?, ?, ?, ?)',
            ['Administrador', 'admin', senhaCriptografada, 'admin']
        );
        console.log('Usuario admin criado -> login: admin / senha: admin123');
    }
}
criarAdminPadrao().catch((error) => console.log('Aviso: nao foi possivel checar usuario admin -', error.message));

// ================= PRODUTOS =================

// listar produtos da vitrine (aceita filtro por categoria e busca por nome)
app.get('/produtos', async (req, resp) => {
    try {
        const { categoria, busca } = req.query;
        let sql = 'SELECT * FROM PRODUTOS WHERE 1 = 1';
        const parametros = [];

        if (categoria) {
            sql += ' AND CATEGORIA = ?';
            parametros.push(categoria);
        }
        if (busca) {
            sql += ' AND NOME LIKE ?';
            parametros.push(`%${busca}%`);
        }
        sql += ' ORDER BY ID DESC';

        const [linhas] = await db.query(sql, parametros);
        resp.json(linhas);
    } catch (error) {
        resp.status(500).json({ erro: error.message });
    }
});

// cadastrar produto novo (a foto chega no campo "foto" do formulario)
app.post('/produtos', upload.single('foto'), async (req, resp) => {
    try {
        const { nome, valor, estoque, categoria } = req.body;
        const foto = req.file ? req.file.filename : null;

        const sql = 'INSERT INTO PRODUTOS (FOTO, NOME, VALOR, ESTOQUE, CATEGORIA) VALUES (?, ?, ?, ?, ?)';
        const [resultado] = await db.query(sql, [foto, nome, valor, estoque, categoria]);

        resp.json({ status: 'cadastrado', id: resultado.insertId });
    } catch (error) {
        resp.status(500).json({ erro: error.message });
    }
});

// atualizar produto (a foto so e trocada se uma nova for enviada)
app.put('/produtos/:id', upload.single('foto'), async (req, resp) => {
    try {
        const { id } = req.params;
        const { nome, valor, estoque, categoria } = req.body;

        if (req.file) {
            const sql = 'UPDATE PRODUTOS SET FOTO = ?, NOME = ?, VALOR = ?, ESTOQUE = ?, CATEGORIA = ? WHERE ID = ?';
            await db.query(sql, [req.file.filename, nome, valor, estoque, categoria, id]);
        } else {
            const sql = 'UPDATE PRODUTOS SET NOME = ?, VALOR = ?, ESTOQUE = ?, CATEGORIA = ? WHERE ID = ?';
            await db.query(sql, [nome, valor, estoque, categoria, id]);
        }

        resp.json({ status: 'atualizado', id });
    } catch (error) {
        resp.status(500).json({ erro: error.message });
    }
});

// excluir produto
app.delete('/produtos/:id', async (req, resp) => {
    try {
        const { id } = req.params;

        // busca o produto antes de excluir, para saber o nome do arquivo da foto
        const [produtos] = await db.query('SELECT FOTO FROM PRODUTOS WHERE ID = ?', [id]);

        await db.query('DELETE FROM PRODUTOS WHERE ID = ?', [id]);

        // se o produto tinha foto, apaga o arquivo dela na pasta uploads tambem
        if (produtos.length > 0 && produtos[0].FOTO) {
            try {
                await fs.promises.unlink(path.join(pastaUploads, produtos[0].FOTO));
            } catch (erroArquivo) {
                // nao trava a exclusao se o arquivo ja nao existir por algum motivo
                console.log('Aviso: nao foi possivel apagar a foto -', erroArquivo.message);
            }
        }

        resp.json({ status: 'excluido', id });
    } catch (error) {
        resp.status(500).json({ erro: error.message });
    }
});

// ================= USUARIOS (cadastro de cliente) =================

// cria uma conta de cliente (usado pelo "Criar conta" da vitrine).
// o TIPO e sempre "cliente" aqui: ninguem vira admin cadastrando uma conta.
app.post('/usuarios', async (req, resp) => {
    try {
        const { nome, login, senha } = req.body;
        const senhaCriptografada = await bcrypt.hash(senha, 10);

        const sql = 'INSERT INTO USUARIOS (NOME, LOGIN, SENHA, TIPO) VALUES (?, ?, ?, ?)';
        const [resultado] = await db.query(sql, [nome, login, senhaCriptografada, 'cliente']);

        resp.json({ status: 'cadastrado', id: resultado.insertId });
    } catch (error) {
        // ER_DUP_ENTRY acontece quando o LOGIN escolhido ja existe (coluna e UNIQUE)
        if (error.code === 'ER_DUP_ENTRY') {
            return resp.status(409).json({ erro: 'Esse login já está em uso' });
        }
        resp.status(500).json({ erro: error.message });
    }
});

// ================= LOGIN =================

// autentica cliente ou administrador (compara a senha com o hash do banco)
app.post('/login', async (req, resp) => {
    try {
        const { login, senha } = req.body;
        const [usuarios] = await db.query('SELECT * FROM USUARIOS WHERE LOGIN = ?', [login]);

        if (usuarios.length === 0) {
            return resp.status(401).json({ erro: 'Login ou senha inválidos' });
        }

        const usuario = usuarios[0];
        const senhaCorreta = await bcrypt.compare(senha, usuario.SENHA); //bcrypt incipta a senha e compara
        if (!senhaCorreta) {
            return resp.status(401).json({ erro: 'Login ou senha inválidos' });
        }

        // manda o TIPO junto pra o front saber se quem logou e cliente ou admin
        resp.json({ status: 'autenticado', nome: usuario.NOME, tipo: usuario.TIPO });
    } catch (error) {
        resp.status(500).json({ erro: error.message });
    }
});

// criar o servidor
app.listen(port, () => {
    console.log(`Servidor rodando em http://localhost:${port}`);
});
