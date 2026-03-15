const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const dbDir = path.join(__dirname, 'database');
if (!fs.existsSync(dbDir)) fs.mkdirSync(dbDir, { recursive: true });

const dbPath = path.join(dbDir, 'servidores.db');
const db = new sqlite3.Database(dbPath);

db.serialize(() => {
    // Tabela de servidores
    db.run(`CREATE TABLE IF NOT EXISTS servidores (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nome TEXT NOT NULL,
        tipo TEXT NOT NULL,
        ip TEXT NOT NULL UNIQUE,
        descricao TEXT,
        status TEXT DEFAULT 'ativo',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    // Tabela de logs
    db.run(`CREATE TABLE IF NOT EXISTS logs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        servidor_id INTEGER,
        acao TEXT NOT NULL,
        detalhes TEXT,
        usuario TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (servidor_id) REFERENCES servidores(id) ON DELETE SET NULL
    )`);

    // Usuário admin (opcional, mas útil)
    db.run(`CREATE TABLE IF NOT EXISTS usuarios (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT NOT NULL UNIQUE,
        password TEXT NOT NULL,
        nome TEXT NOT NULL,
        email TEXT UNIQUE,
        role TEXT DEFAULT 'user',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    // Inserir admin padrão
    db.get('SELECT * FROM usuarios WHERE username = ?', [process.env.ADMIN_USERNAME || 'admin'], (err, row) => {
        if (!row) {
            const salt = bcrypt.genSaltSync(10);
            const hash = bcrypt.hashSync(process.env.ADMIN_PASSWORD || 'admin123', salt);
            db.run('INSERT INTO usuarios (username, password, nome, email, role) VALUES (?, ?, ?, ?, ?)',
                [process.env.ADMIN_USERNAME || 'admin', hash, 'Administrador', process.env.ADMIN_EMAIL || 'admin@sistema.com', 'admin']
            );
        }
    });

    // Trigger para updated_at
    db.run(`CREATE TRIGGER IF NOT EXISTS update_servidores_timestamp 
        AFTER UPDATE ON servidores
        BEGIN UPDATE servidores SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id; END;`);
});

module.exports = db;