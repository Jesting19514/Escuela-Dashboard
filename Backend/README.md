# Backend - Sistema de Gestión Escuela Normal

## 🚀 Configuración Rápida

### 1. Instalar dependencias
```bash
npm install
```

### 2. Configurar variables de entorno
Crea un archivo `.env` en la raíz del backend con:
```env
MONGODB_URI=mongodb://localhost:27017/escuela-normal
PORT=4000
```

### 3. Ejecutar el servidor
```bash
# Desarrollo
npm run dev

# Producción
npm start
```

## 🔧 Solución de Problemas

### Error: ECONNREFUSED
Si ves este error en el frontend, significa que el backend no está ejecutándose:

1. **Verifica que el backend esté ejecutándose:**
   ```bash
   cd Backend
   npm run dev
   ```

2. **Verifica que MongoDB esté ejecutándose:**
   ```bash
   # En Windows
   net start MongoDB
   
   # En macOS/Linux
   brew services start mongodb-community
   ```

3. **Verifica la conexión:**
   - Abre http://localhost:4000 en tu navegador
   - Deberías ver: `{"message":"Backend funcionando correctamente","timestamp":"..."}`

### Error: Cannot find module
Si ves errores de módulos faltantes:

```bash
cd Backend
npm install
```

## 📊 Endpoints disponibles

- `GET /` - Verificación de estado
- `GET /api/estadisticas` - Estadísticas generales
- `GET /api/alumnos` - Lista de alumnos
- `POST /api/alumnos` - Crear alumno
- `GET /api/alumnos/:id` - Obtener alumno por ID
- `PUT /api/alumnos/:id` - Actualizar alumno
- `DELETE /api/alumnos/:id` - Eliminar alumno
- `GET /api/escuelas` - Lista de escuelas
- `GET /api/filtros` - Filtros disponibles

## 🌐 URLs de Prueba

- **Backend**: http://localhost:4000
- **Estadísticas**: http://localhost:4000/api/estadisticas
- **Alumnos**: http://localhost:4000/api/alumnos
- **Escuelas**: http://localhost:4000/api/escuelas

## 🔍 Verificación

Para verificar que todo esté funcionando:

1. **Backend ejecutándose**: http://localhost:4000
2. **Frontend ejecutándose**: http://localhost:3000
3. **Sin errores en consola**: Revisa la consola del navegador
4. **Estadísticas cargando**: La página de inicio debe mostrar datos reales
