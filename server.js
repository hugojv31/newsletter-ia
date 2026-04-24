require('dotenv').config();
const express = require('express');
const Database = require('better-sqlite3');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'admin2024';

const db = new Database(process.env.DB_PATH || './newsletter.db');

db.exec(`
  CREATE TABLE IF NOT EXISTS subscribers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    first_name TEXT NOT NULL,
    last_name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    subscribed_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

app.post('/subscribe', (req, res) => {
  const { firstName, lastName, email } = req.body;

  if (!firstName?.trim() || !lastName?.trim() || !email?.trim()) {
    return res.status(400).json({ error: 'Tous les champs sont obligatoires.' });
  }

  if (!EMAIL_REGEX.test(email.trim())) {
    return res.status(400).json({ error: 'Adresse email invalide.' });
  }

  if (firstName.trim().length < 2 || lastName.trim().length < 2) {
    return res.status(400).json({ error: 'Le prénom et le nom doivent contenir au moins 2 caractères.' });
  }

  try {
    const stmt = db.prepare(
      'INSERT INTO subscribers (first_name, last_name, email) VALUES (?, ?, ?)'
    );
    stmt.run(firstName.trim(), lastName.trim(), email.toLowerCase().trim());

    console.log(`[${new Date().toISOString()}] Nouvel inscrit: ${email.toLowerCase().trim()}`);
    res.status(201).json({ success: true, message: 'Inscription réussie !' });
  } catch (err) {
    if (err.code === 'SQLITE_CONSTRAINT_UNIQUE') {
      return res.status(409).json({ error: 'Cette adresse email est déjà inscrite.' });
    }
    console.error('Erreur DB:', err.message);
    res.status(500).json({ error: 'Erreur serveur. Veuillez réessayer.' });
  }
});

app.get('/subscribers', (req, res) => {
  const { password, format } = req.query;

  if (password !== ADMIN_PASSWORD) {
    return res.status(401).json({ error: 'Mot de passe incorrect.' });
  }

  const subscribers = db
    .prepare('SELECT id, first_name, last_name, email, subscribed_at FROM subscribers ORDER BY subscribed_at DESC')
    .all();

  if (format === 'csv') {
    const csv = [
      'ID,Prénom,Nom,Email,Date inscription',
      ...subscribers.map(s =>
        `${s.id},"${s.first_name}","${s.last_name}",${s.email},${s.subscribed_at}`
      ),
    ].join('\n');

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="subscribers.csv"');
    return res.send('﻿' + csv);
  }

  res.json({ count: subscribers.length, subscribers });
});

app.listen(PORT, () => {
  console.log(`\n🚀 Serveur Newsletter IA démarré`);
  console.log(`   → http://localhost:${PORT}\n`);
});
