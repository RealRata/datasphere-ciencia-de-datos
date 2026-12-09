# DataSphere — Ciencia de Datos

Plataforma integral para aprender Ciencia de Datos, practicar análisis y construir un portafolio de proyectos.

## Módulos

- **Academia:** rutas progresivas de Python, SQL, R, estadística, probabilidad, álgebra lineal, cálculo y aprendizaje automático.
- **Laboratorio:** carga de CSV/Excel, exploración, limpieza de datos y análisis descriptivo.
- **Herramientas:** calculadoras estadísticas, generador de gráficas y utilidades de análisis.
- **Proyectos:** ejercicios guiados, casos reales y portafolio.
- **Machine Learning:** preparación, entrenamiento y evaluación de modelos.
- **Mi progreso:** objetivos, historial y seguimiento del aprendizaje.

## Stack

- Next.js 15 + React 19 + TypeScript
- Tailwind CSS
- Recharts y Lucide
- Supabase (autenticación y persistencia: integración pendiente)
- Vercel (despliegue: integración pendiente)

## Desarrollo local

```bash
npm install
npm run dev
```

Abre http://localhost:3000.

## Estado del proyecto

**Versión 0.1.0:** estructura inicial y dashboard responsive implementados. La interfaz no inventa actividad ni porcentajes de progreso: el avance inicia en cero hasta que existan actividades completadas.

Pendiente para siguientes etapas:
1. Conectar Supabase y configurar autenticación segura.
2. Persistir perfiles, progreso y proyectos por usuario.
3. Implementar carga y procesamiento real de archivos CSV/Excel.
4. Construir herramientas estadísticas y visualizaciones interactivas.
5. Añadir ejercicios, proyectos guiados y módulos de Machine Learning.
6. Configurar despliegue en Vercel y variables de entorno.
