#!/usr/bin/env node

import { existsSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

console.log('🔍 Verificando configuración del Backend...\n');

// Verificar archivos necesarios
const requiredFiles = [
  'package.json',
  'src/server.js',
  'src/libs/mongo.js',
  'src/controllers/estadisticasController.js',
  'src/routes/estadisticas.routes.js'
];

let allFilesExist = true;

requiredFiles.forEach(file => {
  const filePath = join(__dirname, file);
  if (existsSync(filePath)) {
    console.log(`✅ ${file}`);
  } else {
    console.log(`❌ ${file} - FALTANTE`);
    allFilesExist = false;
  }
});

console.log('\n📋 Instrucciones para ejecutar el backend:');
console.log('1. Asegúrate de tener MongoDB ejecutándose');
console.log('2. Crea un archivo .env con: MONGODB_URI=mongodb://localhost:27017/escuela-normal');
console.log('3. Ejecuta: npm install');
console.log('4. Ejecuta: npm run dev');
console.log('\n🌐 El servidor estará disponible en: http://localhost:4000');

if (!allFilesExist) {
  console.log('\n❌ Faltan archivos necesarios. Revisa la configuración.');
  process.exit(1);
} else {
  console.log('\n✅ Todos los archivos necesarios están presentes.');
}

