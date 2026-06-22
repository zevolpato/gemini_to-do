const express = require('express');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Serve arquivos estáticos (index.html e assets)
app.use(express.static(path.join(__dirname)));

// Inicializar DB SQLite (arquivo: data.db)
const db = new sqlite3.Database(path.join(__dirname, 'data.db'));

db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS todos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      texto TEXT NOT NULL,
      concluida INTEGER DEFAULT 0
    )
  `);
});

// Endpoints CRUD
app.get('/api/todos', (req, res) => {
  db.all('SELECT id, texto, concluida FROM todos ORDER BY id DESC', (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    const todos = rows.map(r => ({ id: r.id, texto: r.texto, concluida: !!r.concluida }));
    res.json(todos);
  });
});

app.post('/api/todos', (req, res) => {
  const { texto } = req.body;
  if (!texto || !texto.trim()) return res.status(400).json({ error: 'texto é obrigatório' });
  const stmt = db.prepare('INSERT INTO todos (texto, concluida) VALUES (?, 0)');
  stmt.run(texto.trim(), function (err) {
    if (err) return res.status(500).json({ error: err.message });
    db.get('SELECT id, texto, concluida FROM todos WHERE id = ?', [this.lastID], (err2, row) => {
      if (err2) return res.status(500).json({ error: err2.message });
      res.status(201).json({ id: row.id, texto: row.texto, concluida: !!row.concluida });
    });
  });
  stmt.finalize();
});

app.put('/api/todos/:id', (req, res) => {
  const id = Number(req.params.id);
  const { texto, concluida } = req.body;
  const updates = [];
  const params = [];
  if (typeof texto === 'string') {
    updates.push('texto = ?');
    params.push(texto);
  }
  if (typeof concluida === 'boolean') {
    updates.push('concluida = ?');
    params.push(concluida ? 1 : 0);
  }
  if (updates.length === 0) return res.status(400).json({ error: 'Nada para atualizar' });
  params.push(id);
  const sql = `UPDATE todos SET ${updates.join(', ')} WHERE id = ?`;
  db.run(sql, params, function (err) {
    if (err) return res.status(500).json({ error: err.message });
    db.get('SELECT id, texto, concluida FROM todos WHERE id = ?', [id], (err2, row) => {
      if (err2) return res.status(500).json({ error: err2.message });
      if (!row) return res.status(404).json({ error: 'Tarefa não encontrada' });
      res.json({ id: row.id, texto: row.texto, concluida: !!row.concluida });
    });
  });
});

app.delete('/api/todos/:id', (req, res) => {
  const id = Number(req.params.id);
  db.run('DELETE FROM todos WHERE id = ?', [id], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    if (this.changes === 0) return res.status(404).json({ error: 'Tarefa não encontrada' });
    res.status(204).end();
  });
});

// Limpar concluídas
app.post('/api/clear-completed', (req, res) => {
  db.run('DELETE FROM todos WHERE concluida = 1', function (err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ cleared: this.changes });
  });
});

app.listen(PORT, () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`);
});
