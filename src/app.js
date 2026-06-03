import express from 'express';
import session from 'express-session';
import crypto from 'crypto';
import { ObjectId } from 'mongodb';
import Usuario from './Usuario.js';
import Produto from './Produto.js';
import Pedido from './Pedido.js';

const app = express();

// Middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Sessão
app.use(session({
    secret: 'chave_secreta_projeto2_wbe', 
    resave: false,
    saveUninitialized: false,
    cookie: { secure: false }
}));

// Autenticação
const verificarLogin = (req, res, next) => {
    if (req.session && req.session.usuarioId) {
        next();
    } else {
        res.status(401).json({ erro: 'Acesso negado. Por favor, faça login.' });
    }
};

// ================================
// ROTAS DE USUÁRIOS E AUTENTICAÇÃO
// ================================

// Cadastrar novo usuário
app.post('/usuarios', async (req, res) => {
    try {
        const { nome, email, senha } = req.body;
        
        if (!nome || !email || !senha) {
            return res.status(400).json({ erro: 'Os campos nome, email e senha são obrigatórios.' });
        }

        const existentes = await Usuario.findAll({ email });
        if (existentes.length > 0) {
            return res.status(400).json({ erro: 'Este email já está cadastrado.' });
        }

        const salt = crypto.randomBytes(16).toString('hex');
        const hash = crypto.pbkdf2Sync(senha, salt, 100000, 64, 'sha512').toString('hex');
        const novoUsuario = new Usuario({ nome, email, senha: hash });
        novoUsuario.salt = salt;

        await novoUsuario.save();
        res.status(201).json({ mensagem: 'Usuário cadastrado com sucesso!', id: novoUsuario._id });
    } catch (error) {
        res.status(500).json({ erro: error.message });
    }
});

// Login de Usuário
app.post('/login', async (req, res) => {
    try {
        const { email, senha } = req.body;
        if (!email || !senha) {
            return res.status(400).json({ erro: 'Email e senha são obrigatórios para o login.' });
        }

        const usuarios = await Usuario.findAll({ email });
        const usuario = usuarios[0];

        if (!usuario || !usuario.salt) {
            return res.status(401).json({ erro: 'Email ou senha inválidos.' });
        }

        const hashFornecido = crypto.pbkdf2Sync(senha, usuario.salt, 100000, 64, 'sha512').toString('hex');
        const hashSalvo = Buffer.from(usuario.senha, 'hex');
        const hashRecebido = Buffer.from(hashFornecido, 'hex');

        if (hashSalvo.length !== hashRecebido.length) {
            return res.status(401).json({ erro: 'Email ou senha inválidos.' });
        }

        const senhaValida = crypto.timingSafeEqual(hashSalvo, hashRecebido);
        if (!senhaValida) {
            return res.status(401).json({ erro: 'Email ou senha inválidos.' });
        }
        req.session.usuarioId = usuario._id;
        res.status(200).json({ mensagem: 'Login realizado com sucesso!' });
    } catch (error) {
        res.status(500).json({ erro: error.message });
    }
});

// Logout
app.post('/logout', (req, res) => {
    req.session.destroy(err => {
        if (err) return res.status(500).json({ erro: 'Erro ao deslogar.' });
        res.status(200).json({ mensagem: 'Logout bem-sucedido.' });
    });
});

// ================================
// ROTAS DE PRODUTOS
// ================================

// Listar catálogo de produtos
app.get('/produtos', async (req, res) => {
    try {
        const produtos = await Produto.findAll();
        res.status(200).json(produtos);
    } catch (error) {
        res.status(500).json({ erro: error.message });
    }
});

// Criar novo produto
app.post('/produtos', verificarLogin, async (req, res) => {
    try {
        const novoProduto = new Produto(req.body);
        await novoProduto.save();
        res.status(201).json({ mensagem: 'Produto cadastrado com sucesso!', id: novoProduto._id });
    } catch (error) {
        res.status(400).json({ erro: error.message });
    }
});

// ================================
// ROTAS DE PEDIDOS
// ================================

// Listar pedidos do usuário logado
app.get('/pedidos', verificarLogin, async (req, res) => {
    try {
        const usuarioId = req.session.usuarioId;
        const pedidos = await Pedido.findAll({ usuarioId: new ObjectId(usuarioId) });

        res.status(200).json(pedidos);
    } catch (error) {
        res.status(500).json({ erro: `Erro ao buscar pedidos: ${error.message}` });
    }
});

// Criar novo pedido
app.post('/pedidos', verificarLogin, async (req, res) => {
    try {
        const { produtos: produtosRequest } = req.body; // Ex: [{ produtoId: "...", quantidade: 1 }]
        const usuarioId = req.session.usuarioId;

        if (!produtosRequest || !Array.isArray(produtosRequest) || produtosRequest.length === 0) {
            return res.status(400).json({ erro: 'A lista de produtos é obrigatória e não pode ser vazia.' });
        }

        let totalPedido = 0;
        const produtosDoPedido = [];
        const produtosParaAtualizar = [];

        for (const item of produtosRequest) {
            const produto = await Produto.findById(item.produtoId);

            if (!produto) {
                return res.status(404).json({ erro: `Produto com ID ${item.produtoId} não encontrado.` });
            }

            if (produto.estoque < item.quantidade) {
                return res.status(400).json({ erro: `Estoque insuficiente para "${produto.nome}". Disponível: ${produto.estoque}.` });
            }

            totalPedido += produto.preco * item.quantidade;
            
            produtosDoPedido.push({
                produtoId: produto._id,
                quantidade: item.quantidade,
                precoUnitario: produto.preco
            });

            produto.estoque -= item.quantidade;
            const produtoModel = new Produto(produto);
            produtoModel._id = produto._id;
            produtosParaAtualizar.push(produtoModel);
        }

        const novoPedido = new Pedido({ usuarioId, produtos: produtosDoPedido, total: totalPedido });
        await novoPedido.save();

        // TODO: Envolver a criação do pedido e a atualização de estoque em uma transação.
        for (const produtoModel of produtosParaAtualizar) {
            await produtoModel.save();
        }

        res.status(201).json({ mensagem: 'Pedido criado com sucesso!', pedido: novoPedido });
    } catch (error) {
        res.status(500).json({ erro: `Erro ao criar o pedido: ${error.message}` });
    }
});

export default app;