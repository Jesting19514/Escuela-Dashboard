#!/usr/bin/env node

import { spawn } from 'child_process';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

console.log('🚀 Iniciando Backend de la Escuela Normal...');
console.log('📁 Directorio:', __dirname);
console.log('⏰ Timestamp:', new Date().toISOString());
console.log('');

// Verificar si existe package.json
import { existsSync } from 'fs';
const packageJsonPath = join(__dirname, 'package.json');

if (!existsSync(packageJsonPath)) {
  console.error('❌ No se encontró package.json en el directorio Backend');
  console.error('   Asegúrate de estar en el directorio correcto');
  process.exit(1);
}

console.log('✅ package.json encontrado');

// Verificar si existe src/server.js
const serverPath = join(__dirname, 'src/server.js');
if (!existsSync(serverPath)) {
  console.error('❌ No se encontró src/server.js');
  console.error('   Verifica que el archivo del servidor existe');
  process.exit(1);
}

console.log('✅ src/server.js encontrado');
console.log('');

// Mostrar instrucciones
console.log('📋 Instrucciones:');
console.log('1. Asegúrate de tener MongoDB ejecutándose');
console.log('2. Crea un archivo .env con: MONGODB_URI=mongodb://localhost:27017/escuela-normal');
console.log('3. Ejecuta: npm install');
console.log('4. Ejecuta: npm run dev');
console.log('');

// Iniciar el servidor
console.log('🔄 Iniciando servidor...');
const server = spawn('node', ['src/server.js'], {
  cwd: __dirname,
  stdio: 'inherit',
  shell: true
});

server.on('error', (error) => {
  console.error('❌ Error al iniciar el servidor:', error);
  console.error('   Verifica que todas las dependencias estén instaladas');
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


