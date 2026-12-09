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


## Persistencia con Supabase

La estructura inicial de persistencia está en `supabase/schema.sql`. Incluye perfiles,
progreso de lecciones y proyectos, con Row Level Security (RLS) para que cada cuenta
solo pueda consultar y modificar sus propios registros.

### Configuración

1. Crea un proyecto Supabase propio.
2. Abre **SQL Editor**, pega el contenido de `supabase/schema.sql` y ejecútalo.
3. Copia `.env.example` a `.env.local` para desarrollo local.
4. Completa `NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (o, si tu proyecto usa el formato anterior, `NEXT_PUBLIC_SUPABASE_ANON_KEY`) con la URL y la clave pública de tu proyecto.
5. En Vercel, añade esas dos variables en **Project Settings → Environment Variables**
   para Production, Preview y Development, y vuelve a desplegar.

No uses la clave `service_role` en el navegador ni la publiques en el repositorio.
Hasta completar la configuración y la integración de autenticación, la persistencia
no está activa en la interfaz.
