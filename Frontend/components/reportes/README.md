# 📄 Sistema de Generación de Reportes de Residencia

## Descripción

Este módulo permite generar permisos de residencia profesional para los alumnos de la Escuela Normal. Los permisos se pueden exportar a PDF de manera individual o en lote.

## Características

✨ **Funcionalidades Principales:**

- 🔍 **Búsqueda y filtros**: Encuentra alumnos por nombre, carrera o estado
- ✅ **Selección múltiple**: Genera permisos para varios alumnos a la vez
- 👁️ **Vista previa**: Visualiza el permiso antes de descargarlo
- 🖨️ **Impresión directa**: Imprime permisos individuales o en lote sin descargar
- 📥 **Exportación a PDF**: Descarga permisos individuales o en lote
- 🎨 **Diseño profesional**: Plantilla con formato oficial y formal

## Componentes

### 1. `page.jsx` - Página Principal
La página principal de reportes incluye:
- Filtros de búsqueda (nombre, carrera, estado)
- Lista de alumnos con checkbox de selección
- Botones de acción (seleccionar todos, exportar)
- Modal de vista previa

### 2. `PermisoTemplate.jsx` - Plantilla del Permiso
Plantilla profesional del documento de permiso que incluye:
- **Encabezado**: Logo y nombre de la institución
- **Datos del alumno**: Nombre, matrícula, carrera
- **Datos de residencia**: Escuela de servicio, fechas, duración
- **Estado**: Estado actual de la residencia
- **Firmas**: Espacios para firmas oficiales
- **Código de verificación**: ID único del documento

## Información incluida en el permiso

Cada permiso de residencia contiene:

1. **Datos del Alumno**
   - Nombre completo
   - Matrícula
   - Carrera/Programa educativo

2. **Datos de la Residencia**
   - Nombre de la escuela de servicio
   - Fecha de inicio
   - Duración del programa (calculada automáticamente)
   - Fecha de término (si aplica)
   - Estado actual (Realizando, Terminado, Cancelado)
   - Observaciones (opcional)

3. **Información Oficial**
   - Fecha de emisión
   - Código de verificación único
   - Espacios para firmas del Director y Coordinador

## Uso

### Para imprimir un permiso individual:

1. Navega a la página de **Reportes**
2. Encuentra el alumno usando los filtros
3. Haz clic en **"Vista previa"** para revisar el documento
4. En el modal de vista previa, haz clic en **"Imprimir"**
5. Se abrirá el diálogo de impresión del navegador

### Para imprimir permisos en lote:

1. Navega a la página de **Reportes**
2. Selecciona los alumnos usando los checkboxes
3. Opcionalmente usa **"Seleccionar todos"** para seleccionar todos los visibles
4. Haz clic en **"Imprimir (X)"** en la esquina superior derecha
5. Se abrirá el diálogo de impresión con todos los permisos seleccionados

### Para descargar un permiso individual como PDF:

1. Navega a la página de **Reportes**
2. Encuentra el alumno usando los filtros
3. Haz clic en **"Vista previa"** para revisar el documento
4. En el modal de vista previa, haz clic en **"Descargar PDF"**

### Para descargar permisos en lote como PDF:

1. Navega a la página de **Reportes**
2. Selecciona los alumnos usando los checkboxes
3. Opcionalmente usa **"Seleccionar todos"** para seleccionar todos los visibles
4. Haz clic en **"Exportar PDF (X)"** en la esquina superior derecha
5. El sistema generará un PDF con todos los permisos seleccionados

## Filtros disponibles

- **Búsqueda por texto**: Busca por nombre, matrícula, carrera o escuela
- **Filtro de carrera**: 
  - Educación Primaria
  - Educación Preescolar
  - Educación Especial
  - Educación Física
- **Filtro de estado**:
  - Realizando (predeterminado)
  - Terminado
  - Cancelado

## Tecnologías utilizadas

- **jsPDF**: Generación de archivos PDF para descarga
- **html2canvas**: Conversión de HTML a imagen para el PDF
- **react-to-print**: Impresión directa desde el navegador
- **React**: Framework de UI
- **Tailwind CSS**: Estilos del documento
- **SWR**: Fetch de datos del backend

## Notas importantes

- Los permisos se generan en formato carta (Letter)
- El documento tiene dimensiones de 816x1056px (8.5"x11")
- La duración se calcula automáticamente en base a las fechas
- Los permisos incluyen un código de verificación discreto
- El diseño es formal y optimizado para impresión
- La impresión directa funciona en todos los navegadores modernos
- Se pueden imprimir múltiples permisos, cada uno en su propia página
- El diseño usa tipografía Times New Roman para un aspecto formal

## Estructura de archivos

```
Frontend/
├── app/
│   └── reportes/
│       └── page.jsx          # Página principal de reportes
└── components/
    └── reportes/
        ├── PermisoTemplate.jsx  # Plantilla del permiso
        └── README.md            # Este archivo
```

## Mejoras futuras

Posibles mejoras para el sistema:
- [ ] Agregar firma digital
- [ ] Envío de permisos por correo electrónico
- [ ] Historial de permisos generados
- [ ] Plantillas personalizables
- [ ] Soporte para múltiples idiomas
- [ ] Generación de reportes estadísticos

