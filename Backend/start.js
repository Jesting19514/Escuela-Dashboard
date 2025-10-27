#!/usr/bin/env node

import { spawn } from 'child_process';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

console.log('🚀 Iniciando Backend...');
console.log('📁 Directorio:', __dirname);

// Verificar si existe package.json
import { existsSync } from 'fs';
const packageJsonPath = join(__dirname, 'package.json');

if (!existsSync(packageJsonPath)) {
  console.error('❌ No se encontró package.json en el directorio Backend');
  process.exit(1);
}

console.log('✅ package.json encontrado');

// Iniciar el servidor
const server = spawn('node', ['src/server.js'], {
  cwd: __dirname,
  stdio: 'inherit',
  shell: true
});

server.on('error', (error) => {
  console.error('❌ Error al iniciar el servidor:', error);
  process.exit(1);
});

server.on('close', (code) => {
  console.log(`🔚 Servidor cerrado con código ${code}`);
});

// Manejar señales de terminación
process.on('SIGINT', () => {
  console.log('\n🛑 Deteniendo servidor...');
  server.kill('SIGINT');
});

process.on('SIGTERM', () => {
  console.log('\n🛑 Deteniendo servidor...');
  server.kill('SIGTERM');
});

