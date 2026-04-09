
## About
Escuela - Dashboard es una aplicación web full-stack diseñada para centralizar la gestión de datos educativos de escuelas, estudiantes y reportes institucionales.

## Descripcion
Este proyecto combina un frontend en Next.js y un backend en Express + MongoDB para ofrecer un sistema orientado a administradores donde los usuarios pueden:

- Visualizar estadísticas institucionales y de estudiantes.
- Gestionar registros de estudiantes y escuelas.
- Explorar información geolocalizada de escuelas en mapas.
- Acceder a herramientas de reportes para la toma de decisiones.

## Tecnologias
- **Frontend:** Next.js 15, React 19, Tailwind CSS, Recharts, Leaflet.
- **Backend:** Node.js, Express, Mongoose, Zod, JWT, bcrypt.
- **Database:** MongoDB.

## Funcionalidades
- Flujo de autenticación (inicio de sesión y rutas protegidas).
- Operaciones CRUD para estudiantes y escuelas.
- Dashboard con gráficas y estadísticas.
- Filtros dinámicos para datos educativos.
- Visualización de mapas con ubicaciones de escuelas.
- Herramientas para generación de reportes.
  
## Proceso
1. **Configuración de la fuente y estructura de datos** en MongoDB.
2. **Desarrollo del API backend** para autenticación, filtros, estadísticas, estudiantes y escuelas.
3. **Desarrollo de módulos frontend** para dashboards, mapas y páginas administrativas.
4. **Integración y validación** entre las rutas del frontend y los endpoints del backend.
5. **Mejora de la interfaz (UI)** para usabilidad y diseño responsivo.  

## Cómo ejecutar el proyecto
1. Clona el repositorio:
   ```bash
   git clone <repository-url>
   cd Escuela-Normal
   ```

2. Instala las dependencias del backend:
   ```bash
   cd Backend
   npm install
   ```

3. Crea un archivo `.env` en `Backend/`:
   ```env
   MONGODB_URI=mongodb://localhost:27017/escuela-normal
   PORT=4000
   ```

4. Inicia el servidor backend:
   ```bash
   npm run dev
   ```

5. En otra terminal, instala y ejecuta el frontend:
   ```bash
   cd Frontend
   npm install
   npm run dev
   ```

6. Abre la aplicación en tu navegador:
   - Frontend: `http://localhost:3000`
   - Backend: `http://localhost:4000`

## Vista previa
Las principales secciones del proyecto incluyen:
- Dashboard principal con estadísticas.
- Vistas de gestión de estudiantes.
- Panel de administración de escuelas.
- Visualización en mapa con filtros geográficos.
- Módulos de generación de reportes.

