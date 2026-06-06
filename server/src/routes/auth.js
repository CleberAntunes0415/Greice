import { Router } from 'express';
import db from '../db.js';
import { hashPassword, verifyPassword, signToken, authMiddleware } from '../auth.js';

const r = Router();

r.post('/register', (req, res) => {
  const { email, password, name, professionalId } = req.body || {};
  const profId = String(professionalId || '').trim();
  if (!email || !password || !name || !profId) {
    return res.status(400).json({
      error: 'Nome, e-mail, identificação profissional e senha são obrigatórios',
    });
  }
  if (profId.length < 3) {
    return res.status(400).json({
      error: 'Identificação profissional deve ter pelo menos 3 caracteres',
    });
  }
  if (password.length < 6) {
    return res.status(400).json({ error: 'Senha deve ter pelo menos 6 caracteres' });
  }
  try {
    const hash = hashPassword(password);
    const info = db
      .prepare(
        `INSERT INTO users (email, password_hash, name, professional_id) VALUES (?, ?, ?, ?)`
      )
      .run(email.trim().toLowerCase(), hash, name.trim(), profId);
    const user = db
      .prepare(
        `SELECT id, email, name, role, professional_id FROM users WHERE id = ?`
      )
      .get(info.lastInsertRowid);
    const token = signToken({
      sub: user.id,
      email: user.email,
      name: user.name,
    });
    res.status(201).json({ user, token });
  } catch (e) {
    if (String(e.message).includes('UNIQUE')) {
      const msg = String(e.message).includes('professional_id')
        ? 'Identificação profissional já cadastrada'
        : 'E-mail já cadastrado';
      return res.status(409).json({ error: msg });
    }
    throw e;
  }
});

r.post('/login', (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({ error: 'E-mail e senha são obrigatórios' });
  }
  const user = db
    .prepare(`SELECT * FROM users WHERE email = ?`)
    .get(email.trim().toLowerCase());
  if (!user || !verifyPassword(password, user.password_hash)) {
    return res.status(401).json({ error: 'Credenciais inválidas' });
  }
  const token = signToken({
    sub: user.id,
    email: user.email,
    name: user.name,
  });
  res.json({
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    },
    token,
  });
});

r.get('/me', authMiddleware, (req, res) => {
  const user = db
    .prepare(`SELECT id, email, name, role, created_at FROM users WHERE id = ?`)
    .get(req.user.id);
  res.json(user);
});

export default r;
