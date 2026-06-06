import 'dotenv/config';
import { migrate } from './db.js';
import db from './db.js';
import { hashPassword } from './auth.js';

migrate();

const demo = [
  {
    email: 'maria.silva@exemplo.org',
    password: 'demo123',
    name: 'Maria Silva',
    professionalId: 'CRAS-1001',
  },
  {
    email: 'joao.santos@exemplo.org',
    password: 'demo123',
    name: 'João Santos',
    professionalId: 'CRAS-1002',
  },
  {
    email: 'ana.costa@exemplo.org',
    password: 'demo123',
    name: 'Ana Costa',
    professionalId: 'CRAS-1003',
  },
];

const insert = db.prepare(
  `INSERT OR IGNORE INTO users (email, password_hash, name, professional_id) VALUES (?, ?, ?, ?)`
);

for (const u of demo) {
  insert.run(u.email, hashPassword(u.password), u.name, u.professionalId);
}

console.log('Seed concluído. Usuários de demonstração (senha demo123):');
for (const u of demo) console.log(`  ${u.email}`);
