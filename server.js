const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const helmet = require('helmet');
const path = require('path');
require('dotenv').config();

const db = require('./db');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(helmet());
app.use(morgan('combined'));
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Log de requisições
app.use((req, res, next) => {
    console.log(`[${new Date().toLocaleTimeString()}] ${req.method} ${req.url}`);
    next();
});

// Rota de status
app.get('/api/status', (req, res) => {
    res.json({ status: 'online', versao: '2.0.0', timestamp: new Date().toISOString() });
});

// Listar todos os servidores
app.get('/api/servidores', (req, res) => {
    db.all('SELECT * FROM servidores ORDER BY id DESC', [], (err, rows) => {
        if (err) return res.status(500).json({ erro: err.message });
        res.json(rows);
    });
});

// Buscar servidor por ID
app.get('/api/servidores/:id', (req, res) => {
    db.get('SELECT * FROM servidores WHERE id = ?', [req.params.id], (err, row) => {
        if (err) return res.status(500).json({ erro: err.message });
        if (!row) return res.status(404).json({ erro: 'Servidor não encontrado' });
        res.json(row);
    });
});

// Criar novo servidor
app.post('/api/servidores', (req, res) => {
    const { nome, tipo, ip, descricao = '' } = req.body;
    if (!nome || !tipo || !ip) {
        return res.status(400).json({ erro: 'Nome, tipo e IP são obrigatórios' });
    }
    const ipPattern = /^(\d{1,3}\.){3}\d{1,3}$/;
    if (!ipPattern.test(ip)) {
        return res.status(400).json({ erro: 'IP inválido' });
    }
    db.run(
        'INSERT INTO servidores (nome, tipo, ip, descricao) VALUES (?, ?, ?, ?)',
        [nome, tipo, ip, descricao],
        function(err) {
            if (err) {
                if (err.message.includes('UNIQUE')) {
                    return res.status(400).json({ erro: 'IP já cadastrado' });
                }
                return res.status(500).json({ erro: err.message });
            }
            res.status(201).json({ id: this.lastID, nome, tipo, ip, descricao });
        }
    );
});

// Atualizar servidor
app.put('/api/servidores/:id', (req, res) => {
    const { nome, tipo, ip, descricao, status } = req.body;
    db.run(
        'UPDATE servidores SET nome = ?, tipo = ?, ip = ?, descricao = ?, status = ? WHERE id = ?',
        [nome, tipo, ip, descricao, status, req.params.id],
        function(err) {
            if (err) return res.status(500).json({ erro: err.message });
            if (this.changes === 0) return res.status(404).json({ erro: 'Servidor não encontrado' });
            res.json({ mensagem: 'Servidor atualizado com sucesso' });
        }
    );
});

// Excluir servidor
app.delete('/api/servidores/:id', (req, res) => {
    db.run('DELETE FROM servidores WHERE id = ?', [req.params.id], function(err) {
        if (err) return res.status(500).json({ erro: err.message });
        if (this.changes === 0) return res.status(404).json({ erro: 'Servidor não encontrado' });
        res.json({ mensagem: 'Servidor excluído com sucesso' });
    });
});

// Rota raiz
app.get('/', (req, res) => {
    res.json({
        mensagem: '🚀 Simulador de Redes Profissional',
        versao: '2.0.0',
        endpoints: {
            status: '/api/status',
            servidores: '/api/servidores'
        }
    });
});

// Servir arquivos estáticos do frontend (opcional, mas prático)
app.use('/frontend', express.static(path.join(__dirname, '../frontend')));

app.listen(PORT, '0.0.0.0', () => {
    console.log('\n=================================');
    console.log('🚀 SERVIDOR PROFISSIONAL (v2.0)');
    console.log('=================================');
    console.log(`📍 URL: http://localhost:${PORT}`);
    console.log(`📊 Status: http://localhost:${PORT}/api/status`);
    console.log(`📋 Servidores: http://localhost:${PORT}/api/servidores`);
    console.log('=================================\n');
});