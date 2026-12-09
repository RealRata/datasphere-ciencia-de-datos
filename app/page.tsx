"use client";

import { ChangeEvent, useEffect, useMemo, useState } from "react";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import {
  Activity, ArrowUpRight, BarChart3, BookOpen, BrainCircuit, Check,
  ChevronRight, CircleHelp, Code2, Database, Download, FileSpreadsheet,
  FlaskConical, FolderKanban, Home, Menu, Search, Settings2, Sparkles,
  Target, Upload, X, Calculator, GraduationCap, ListChecks
} from "lucide-react";

type Row = Record<string, string>;
type Section = "Inicio" | "Academia" | "Laboratorio" | "Herramientas" | "Proyectos" | "Mi progreso";
const nav: { name: Section; icon: typeof Home }[] = [
  { name: "Inicio", icon: Home }, { name: "Academia", icon: BookOpen },
  { name: "Laboratorio", icon: FlaskConical }, { name: "Herramientas", icon: BarChart3 },
  { name: "Proyectos", icon: FolderKanban }, { name: "Mi progreso", icon: Activity },
];
const courses = [
  { id: "python", name: "Fundamentos de Python", area: "Programación", level: "Inicial", lessons: ["Variables y tipos de datos", "Condicionales y ciclos", "Funciones y módulos", "Listas y diccionarios"] },
  { id: "stats", name: "Estadística descriptiva", area: "Matemáticas", level: "Inicial", lessons: ["Tipos de variables", "Media, mediana y moda", "Varianza y desviación estándar", "Distribuciones y percentiles"] },
  { id: "sql", name: "Introducción a SQL", area: "Bases de datos", level: "Inicial", lessons: ["Tablas y consultas SELECT", "Filtros y ordenamiento", "Agregaciones y GROUP BY", "Uniones JOIN"] },
  { id: "algebra", name: "Álgebra lineal para datos", area: "Matemáticas", level: "Fundamentos", lessons: ["Vectores y matrices", "Operaciones matriciales", "Sistemas de ecuaciones"] },
  { id: "clean", name: "Preparación de datos", area: "Análisis", level: "Inicial", lessons: ["Calidad de datos", "Valores faltantes", "Detección de duplicados"] },
  { id: "ml", name: "Primeros pasos en Machine Learning", area: "Modelado", level: "Intermedio", lessons: ["Aprendizaje supervisado", "Separación entrenamiento/prueba", "Métricas de evaluación"] },
];
const projects = [
  { id: "sales", title: "Exploración de ventas", level: "Inicial", description: "Analiza tendencias, productos destacados y ventas por periodo.", skills: "Pandas · Estadística · Visualización" },
  { id: "students", title: "Rendimiento académico", level: "Inicial", description: "Limpia calificaciones y encuentra patrones en el desempeño.", skills: "Limpieza · Agrupaciones · Interpretación" },
  { id: "housing", title: "Predicción de precios", level: "Intermedio", description: "Prepara variables y construye un primer modelo de regresión.", skills: "Regresión · Evaluación · ML" },
];

function parseCSV(text: string): Row[] {
  const firstLine = text.split(/\r?\n/, 1)[0] ?? "";
  const delimiter = (firstLine.match(/;/g) || []).length > (firstLine.match(/,/g) || []).length ? ";" : ",";
  const records: string[][] = [];
  let row: string[] = [], cell = "", quoted = false;
  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    if (char === '"' && quoted && text[i + 1] === '"') { cell += '"'; i++; }
    else if (char === '"') quoted = !quoted;
    else if (char === delimiter && !quoted) { row.push(cell.trim()); cell = ""; }
    else if ((char === "\n" || char === "\r") && !quoted) {
      if (char === "\r" && text[i + 1] === "\n") i++;
      row.push(cell.trim()); if (row.some(v => v !== "")) records.push(row);
      row = []; cell = "";
    } else cell += char;
  }
  row.push(cell.trim()); if (row.some(v => v !== "")) records.push(row);
  if (records.length < 2) return [];
  const headers = records[0].map((h, i) => h || `columna_${i + 1}`);
  return records.slice(1).map(values => Object.fromEntries(headers.map((h, i) => [h, values[i] ?? ""])));
}
function downloadCSV(rows: Row[], headers: string[], filename: string) {
  const quote = (value: string) => '"' + String(value).replace(/"/g, '""') + '"';
  const csv = [headers, ...rows.map(row => headers.map(h => row[h] ?? ""))].map(line => line.map(quote).join(",")).join("\n");
  const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob); const a = document.createElement("a");
  a.href = url; a.download = filename; a.click(); URL.revokeObjectURL(url);
}

export default function HomePage() {
  const [active, setActive] = useState<Section>("Inicio");
  const [menuOpen, setMenuOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [rows, setRows] = useState<Row[]>([]);
  const [headers, setHeaders] = useState<string[]>([]);
  const [fileName, setFileName] = useState("");
  const [fileError, setFileError] = useState("");
  const [completed, setCompleted] = useState<string[]>([]);
  const [finishedProjects, setFinishedProjects] = useState<string[]>([]);
  const [calcValues, setCalcValues] = useState("12, 15, 18, 20, 25, 30");
  const [notice, setNotice] = useState("");
  const [email, setEmail] = useState("");
  const [userEmail, setUserEmail] = useState("");
  const [authMessage, setAuthMessage] = useState("");
  const [authLoading, setAuthLoading] = useState(false);
  const supabase = getSupabaseBrowserClient();

  useEffect(() => {
    if (!supabase) return;
    let alive = true;
    const loadProgress = async (userId: string) => {
      const [lessons, projectsResult] = await Promise.all([
        supabase.from("lesson_progress").select("lesson_id").eq("user_id", userId).eq("completed", true),
        supabase.from("project_progress").select("project_id").eq("user_id", userId).eq("completed", true),
      ]);
      if (!alive) return;
      if (!lessons.error) setCompleted((lessons.data ?? []).map(item => item.lesson_id));
      if (!projectsResult.error) setFinishedProjects((projectsResult.data ?? []).map(item => item.project_id));
      if (lessons.error || projectsResult.error) setAuthMessage("No se pudo cargar todo tu progreso. Revisa las tablas y políticas RLS de Supabase.");
    };
    supabase.auth.getSession().then(({ data }) => {
      if (!alive) return;
      const user = data.session?.user;
      if (user) { setUserEmail(user.email ?? ""); void loadProgress(user.id); }
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!alive) return;
      const user = session?.user;
      setUserEmail(user?.email ?? "");
      if (user) void loadProgress(user.id);
      else { setCompleted([]); setFinishedProjects([]); }
    });
    return () => { alive = false; listener.subscription.unsubscribe(); };
  }, [supabase]);

  async function signIn() {
    if (!supabase) return;
    if (!email.trim()) { setAuthMessage("Escribe tu correo para recibir el enlace de acceso."); return; }
    setAuthLoading(true); setAuthMessage("");
    const { error } = await supabase.auth.signInWithOtp({ email: email.trim(), options: { emailRedirectTo: window.location.origin } });
    setAuthMessage(error ? "No se pudo enviar el enlace: " + error.message : "Te enviamos un enlace de acceso. Revisa tu correo y abre el enlace desde este dispositivo.");
    setAuthLoading(false);
  }

  async function toggleLesson(id: string, checked: boolean) {
    setCompleted(old => checked ? [...old.filter(x => x !== id), id] : old.filter(x => x !== id));
    if (!supabase || !userEmail) return;
    const { data } = await supabase.auth.getUser();
    if (!data.user) return;
    const { error } = await supabase.from("lesson_progress").upsert({ user_id: data.user.id, lesson_id: id, completed: checked, updated_at: new Date().toISOString() });
    if (error) setAuthMessage("No se pudo sincronizar esta lección: " + error.message);
  }

  async function toggleProject(id: string, done: boolean) {
    setFinishedProjects(old => done ? old.filter(x => x !== id) : [...old, id]);
    if (!supabase || !userEmail) return;
    const { data } = await supabase.auth.getUser();
    if (!data.user) return;
    const { error } = await supabase.from("project_progress").upsert({ user_id: data.user.id, project_id: id, completed: !done, updated_at: new Date().toISOString() });
    if (error) setAuthMessage("No se pudo sincronizar este proyecto: " + error.message);
  }

  const filteredCourses = courses.filter(c => (c.name + c.area).toLowerCase().includes(query.toLowerCase()));
  const numericColumns = headers.filter(h => rows.some(r => r[h] !== "" && Number.isFinite(Number(r[h]))));
  const stats = useMemo(() => {
    const count = rows.length, missing = rows.reduce((n, r) => n + headers.filter(h => !r[h]?.trim()).length, 0);
    const duplicateCount = rows.length - new Set(rows.map(r => headers.map(h => r[h]).join("\u001f"))).size;
    const numeric = numericColumns.map(h => ({ name: h, values: rows.map(r => Number(r[h])).filter(Number.isFinite) }));
    return { count, missing, duplicateCount, numeric };
  }, [rows, headers, numericColumns]);
  const values = calcValues.split(/[;,\s]+/).map(Number).filter(Number.isFinite);
  const mean = values.length ? values.reduce((a, b) => a + b, 0) / values.length : 0;
  const sorted = [...values].sort((a, b) => a - b);
  const median = sorted.length ? sorted.length % 2 ? sorted[(sorted.length - 1) / 2] : (sorted[sorted.length / 2 - 1] + sorted[sorted.length / 2]) / 2 : 0;
  const variance = values.length ? values.reduce((s, v) => s + (v - mean) ** 2, 0) / values.length : 0;
  const progress = Math.round((completed.length / courses.reduce((n, c) => n + c.lessons.length, 0)) * 100);

  async function handleFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]; if (!file) return;
    setFileError(""); setNotice("");
    if (!file.name.toLowerCase().endsWith(".csv")) { setFileError("Por ahora el laboratorio admite archivos CSV. La compatibilidad con Excel se incorporará después."); return; }
    if (file.size > 10 * 1024 * 1024) { setFileError("El archivo supera el límite de 10 MB."); return; }
    try {
      const parsed = parseCSV(await file.text());
      if (!parsed.length) { setFileError("No se encontraron filas de datos. Revisa que el CSV tenga encabezados y registros."); return; }
      setRows(parsed); setHeaders(Object.keys(parsed[0])); setFileName(file.name); setNotice("Archivo cargado y analizado en tu navegador.");
    } catch { setFileError("No fue posible leer el archivo. Comprueba que sea un CSV válido."); }
    e.target.value = "";
  }
  function go(section: Section) { setActive(section); setMenuOpen(false); setNotice(""); }

  return (
    <main className="min-h-screen md:flex">
      <button type="button" onClick={() => document.getElementById("auth-panel")?.scrollIntoView({ behavior: "smooth", block: "center" })} className="fixed bottom-5 right-5 z-50 rounded-full border border-[#8af0c7] bg-[#68e0b2] px-5 py-3 text-sm font-extrabold text-[#0b1110] shadow-2xl shadow-black/50 hover:bg-[#8af0c7]">{userEmail ? "Mi cuenta" : "Iniciar sesión"}</button>
      <aside className={`${menuOpen ? "fixed inset-0 z-30 flex" : "hidden"} md:sticky md:top-0 md:flex md:h-screen md:w-64 md:flex-col border-r border-line bg-[#0d1513] p-5`}>
        <div className="mb-10 flex items-center justify-between"><div className="flex items-center gap-3"><div className="grid h-10 w-10 place-items-center rounded-xl bg-mint text-ink"><Activity size={22}/></div><div><p className="text-lg font-bold tracking-tight">DataSphere</p><p className="text-xs muted">Ciencia de Datos</p></div></div><button className="md:hidden muted" onClick={() => setMenuOpen(false)} aria-label="Cerrar menú"><X/></button></div>
        <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[.2em] muted">Espacio de trabajo</p>
        <nav className="space-y-1">{nav.map(({ name, icon: Icon }) => <button key={name} onClick={() => go(name)} className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm transition ${active === name ? "bg-[#1a3029] text-mint" : "text-slate-400 hover:bg-white/5 hover:text-white"}`}><Icon size={18}/>{name}{active === name && <ChevronRight className="ml-auto" size={15}/>}</button>)}</nav>
        <div className="mt-auto panel p-4"><div className="mb-2 flex items-center gap-2 text-mint"><Sparkles size={16}/><span className="text-xs font-semibold">Aprende a tu ritmo</span></div><p className="text-xs leading-5 muted">Construye bases sólidas y aplica cada concepto en proyectos reales.</p></div>
        <div className="mt-5 flex items-center gap-3 border-t border-line pt-4"><div className="grid h-9 w-9 place-items-center rounded-full bg-[#29483d] text-sm font-bold text-mint">D</div><div><p className="text-sm font-medium">Mi espacio</p><p className="text-xs muted">{userEmail ? "Cuenta conectada" : "Sin iniciar sesión"}</p></div><Settings2 className="ml-auto muted" size={17}/></div>
      </aside>

      <section className="min-w-0 flex-1">
        <header className="sticky top-0 z-20 flex h-[72px] items-center justify-between border-b border-line bg-[#0b1110]/90 px-5 backdrop-blur-xl md:px-9">
          <div className="flex items-center gap-3"><button className="md:hidden muted" onClick={() => setMenuOpen(true)} aria-label="Abrir menú"><Menu/></button><div><p className="text-xs muted">Tu centro de Ciencia de Datos</p><p className="font-semibold">{active}</p></div></div>
          <div className="hidden items-center gap-2 rounded-xl border border-line bg-panel px-3 py-2 sm:flex"><Search size={16} className="muted"/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Buscar contenido..." className="w-40 bg-transparent text-sm outline-none placeholder:text-slate-600"/></div>
          <><button onClick={() => document.getElementById("auth-panel")?.scrollIntoView({ behavior: "smooth", block: "center" })} className="inline-flex shrink-0 items-center justify-center rounded-xl bg-mint px-4 py-2 text-xs font-bold text-ink shadow-lg shadow-emerald-950/30 hover:bg-[#8af0c7]">{userEmail ? "Mi cuenta" : "Iniciar sesión"}</button><button onClick={() => setNotice("DataSphere está en desarrollo. Tus archivos se procesan localmente en este navegador.")} className="rounded-xl border border-line p-2 text-slate-400 hover:text-mint" aria-label="Ayuda"><CircleHelp size={18}/></button></>
        </header>

        <div className="mx-auto max-w-7xl px-5 py-9 md:px-9">
          {notice && <div className="mb-5 rounded-xl border border-[#315347] bg-[#14251f] px-4 py-3 text-sm text-mint">{notice}</div>}
          <div id="auth-panel" className="mb-6 flex flex-col gap-3 rounded-2xl border border-[#68e0b2] bg-[#14251f] p-5 shadow-lg sm:flex-row sm:items-center sm:justify-between">
            <div><p className="text-sm font-semibold">{userEmail ? "Cuenta sincronizada" : "Iniciar sesión para guardar tu progreso"}</p><p className="mt-1 text-xs muted">{userEmail || (supabase ? "Accede con tu correo para sincronizar lecciones y proyectos entre dispositivos." : "Falta configurar las variables públicas de Supabase en el entorno.")}</p></div>
            {userEmail ? <button onClick={async () => { await supabase?.auth.signOut(); setAuthMessage("Sesión cerrada."); }} className="rounded-lg border border-line px-3 py-2 text-xs font-semibold">Cerrar sesión</button> : <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row"><input type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="tu@correo.com" className="min-w-0 rounded-lg border border-line bg-[#0b1110] px-3 py-2 text-sm outline-none focus:border-mint"/><button disabled={!supabase || authLoading} onClick={signIn} className="rounded-lg bg-mint px-4 py-2 text-xs font-semibold text-ink disabled:cursor-not-allowed disabled:opacity-40">{authLoading ? "Enviando..." : "Iniciar sesión"}</button></div>}
            {authMessage && <p className="text-xs text-mint sm:max-w-xs">{authMessage}</p>}
          </div>
          {active === "Inicio" && <><div className="mb-9 flex flex-col justify-between gap-5 lg:flex-row lg:items-end"><div><div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#315347] bg-[#14251f] px-3 py-1 text-xs text-mint"><span className="h-1.5 w-1.5 rounded-full bg-mint"/> Plataforma de aprendizaje</div><h1 className="max-w-2xl text-3xl font-semibold tracking-tight sm:text-4xl">Convierte datos en <span className="text-mint">conocimiento.</span></h1><p className="mt-3 max-w-xl text-sm leading-6 muted">Aprende los fundamentos, experimenta con datos y desarrolla habilidades para resolver problemas del mundo real.</p></div><button onClick={() => go("Academia")} className="inline-flex items-center justify-center gap-2 rounded-xl bg-mint px-5 py-3 text-sm font-semibold text-ink transition hover:bg-[#8af0c7]">Explorar mi ruta <ArrowUpRight size={17}/></button></div>
          <div className="mb-8 grid gap-4 sm:grid-cols-3">{[{label:"Rutas de aprendizaje",value:String(courses.length),sub:"Desde fundamentos hasta ML",icon:BookOpen},{label:"Lecciones completadas",value:String(completed.length),sub:"Sincronización según tu sesión",icon:ListChecks},{label:"Progreso de aprendizaje",value:progress+"%",sub:"Se calcula con tus lecciones",icon:Target}].map(({label,value,sub,icon:Icon})=><div key={label} className="panel p-5"><div className="mb-4 flex items-center justify-between"><span className="text-sm muted">{label}</span><Icon className="text-mint" size={18}/></div><p className="text-2xl font-semibold">{value}</p><p className="mt-1 text-xs muted">{sub}</p></div>)}</div>
          <div className="mb-9 grid gap-6 xl:grid-cols-[1.5fr_1fr]"><div className="panel p-5 md:p-6"><div className="mb-5 flex items-center justify-between"><div><h2 className="font-semibold">Tu camino de aprendizaje</h2><p className="mt-1 text-xs muted">Comienza con programación, matemáticas y bases de datos.</p></div><span className="rounded-lg bg-white/5 px-2.5 py-1 text-xs muted">Nivel inicial</span></div><div className="space-y-4">{courses.slice(0,3).map((course,i)=>{const done=course.lessons.filter(l=>completed.includes(course.id+":"+l)).length;return <div key={course.id} className="flex items-center gap-3"><div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-white/5 text-xs muted">0{i+1}</div><div className="min-w-0 flex-1"><div className="flex flex-wrap justify-between gap-2"><p className="text-sm font-medium">{course.name}</p><span className="text-xs muted">{course.area}</span></div><div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/5"><div className="h-full bg-mint" style={{width:`${done/course.lessons.length*100}%`}}/></div></div><span className="text-xs muted">{done}/{course.lessons.length}</span></div>})}</div><button onClick={()=>go("Academia")} className="mt-5 border-t border-line pt-4 text-xs font-semibold text-mint">Continuar aprendiendo →</button></div>
          <div className="panel p-5 md:p-6"><div className="mb-4 grid h-10 w-10 place-items-center rounded-xl bg-[#1b382d] text-mint"><Upload size={19}/></div><h2 className="font-semibold">Analiza tus propios datos</h2><p className="mt-2 text-sm leading-6 muted">Carga un CSV para revisar columnas, valores faltantes, duplicados y estadísticas descriptivas.</p><button onClick={()=>go("Laboratorio")} className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-mint">Abrir laboratorio <ArrowUpRight size={16}/></button></div></div>
          <h2 className="mb-4 text-lg font-semibold">Explora DataSphere</h2><div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{nav.slice(1).map(({name,icon:Icon})=><button key={name} onClick={()=>go(name)} className="panel group p-5 text-left transition hover:-translate-y-0.5 hover:border-[#426b5b]"><div className="mb-5 flex items-center justify-between"><div className="grid h-10 w-10 place-items-center rounded-xl bg-white/5 text-mint"><Icon size={20}/></div><ArrowUpRight size={17} className="muted"/></div><h3 className="font-semibold">{name}</h3><p className="mt-1 text-sm muted">{({Academia:"Lecciones y rutas guiadas",Laboratorio:"Carga y explora conjuntos de datos",Herramientas:"Calculadoras estadísticas",Proyectos:"Retos para practicar", "Mi progreso":"Seguimiento de aprendizaje"} as Record<string,string>)[name]}</p></button>)}</div></>}

          {active === "Academia" && <><div className="mb-7"><p className="text-sm font-semibold text-mint">ACADEMIA</p><h1 className="mt-2 text-3xl font-semibold">Tu ruta de aprendizaje</h1><p className="mt-2 text-sm muted">Marca cada lección al terminarla. Inicia sesión para sincronizar tus lecciones en la nube; sin sesión, el avance solo vive en esta pestaña.</p></div><div className="mb-6 panel p-5"><div className="flex items-center justify-between"><span className="text-sm muted">Progreso total</span><strong className="text-mint">{progress}%</strong></div><div className="mt-3 h-2 overflow-hidden rounded-full bg-white/5"><div className="h-full bg-mint transition-all" style={{width:progress+"%"}}/></div></div><div className="grid gap-4 lg:grid-cols-2">{filteredCourses.map(course=><div key={course.id} className="panel p-5"><div className="flex items-start justify-between gap-3"><div><span className="text-xs text-mint">{course.area} · {course.level}</span><h2 className="mt-1 font-semibold">{course.name}</h2></div><GraduationCap className="text-mint"/></div><div className="mt-4 space-y-3">{course.lessons.map((lesson,i)=>{const id=course.id+":"+lesson;const checked=completed.includes(id);return <label key={id} className="flex cursor-pointer items-center gap-3 text-sm"><input type="checkbox" checked={checked} onChange={e=>void toggleLesson(id,e.target.checked)} className="h-4 w-4 accent-emerald-400"/><span className={checked?"text-slate-500 line-through":"text-slate-200"}>{i+1}. {lesson}</span>{checked&&<Check size={15} className="ml-auto text-mint"/>}</label>})}</div><p className="mt-4 border-t border-line pt-3 text-xs muted">{course.lessons.filter(l=>completed.includes(course.id+":"+l)).length} de {course.lessons.length} lecciones completadas</p></div>)}</div>{filteredCourses.length===0&&<p className="panel p-5 text-sm muted">No hay cursos que coincidan con tu búsqueda.</p>}</>}

          {active === "Laboratorio" && <><div className="mb-7"><p className="text-sm font-semibold text-mint">LABORATORIO DE DATOS</p><h1 className="mt-2 text-3xl font-semibold">Explora un conjunto de datos</h1><p className="mt-2 text-sm muted">Carga un archivo CSV de hasta 10 MB. El procesamiento ocurre localmente en tu navegador.</p></div><div className="panel p-6"><label className="flex cursor-pointer flex-col items-center rounded-xl border border-dashed border-[#426b5b] bg-[#102019] px-5 py-10 text-center hover:bg-[#142820]"><FileSpreadsheet size={32} className="mb-3 text-mint"/><span className="font-semibold">Selecciona un archivo CSV</span><span className="mt-1 text-xs muted">Separado por comas o punto y coma · Máximo 10 MB</span><input type="file" accept=".csv,text/csv" onChange={handleFile} className="mt-4 block max-w-full text-xs text-slate-400 file:mr-3 file:rounded-lg file:border-0 file:bg-mint file:px-3 file:py-2 file:font-semibold file:text-ink"/></label>{fileError&&<p className="mt-4 text-sm text-rose-300">{fileError}</p>}{fileName&&<p className="mt-4 text-sm text-mint">Archivo: {fileName} · {rows.length.toLocaleString("es-MX")} filas</p>}</div>{rows.length>0&&<><div className="my-5 grid gap-3 sm:grid-cols-3"><div className="panel p-4"><p className="text-xs muted">Registros</p><p className="mt-1 text-2xl font-semibold">{stats.count}</p></div><div className="panel p-4"><p className="text-xs muted">Celdas vacías</p><p className="mt-1 text-2xl font-semibold">{stats.missing}</p></div><div className="panel p-4"><p className="text-xs muted">Filas duplicadas</p><p className="mt-1 text-2xl font-semibold">{stats.duplicateCount}</p></div></div><div className="panel mb-5 overflow-hidden p-5"><div className="mb-4 flex flex-wrap items-center justify-between gap-3"><div><h2 className="font-semibold">Vista previa</h2><p className="text-xs muted">{headers.length} columnas · primeras 8 filas</p></div><button onClick={()=>downloadCSV(rows,headers,"datasphere-datos.csv")} className="inline-flex items-center gap-2 rounded-lg bg-mint px-3 py-2 text-xs font-semibold text-ink"><Download size={15}/> Exportar CSV</button></div><div className="overflow-x-auto"><table className="w-full min-w-[520px] text-left text-xs"><thead><tr className="border-b border-line text-mint">{headers.map(h=><th key={h} className="px-3 py-3">{h}</th>)}</tr></thead><tbody>{rows.slice(0,8).map((r,i)=><tr key={i} className="border-b border-line/60">{headers.map(h=><td key={h} className="max-w-48 truncate px-3 py-3 text-slate-300">{r[h]||<span className="text-rose-300">vacío</span>}</td>)}</tr>)}</tbody></table></div></div><div className="panel p-5"><h2 className="mb-3 font-semibold">Estadísticas de columnas numéricas</h2>{stats.numeric.length?stats.numeric.map(col=>{const avg=col.values.reduce((a,b)=>a+b,0)/col.values.length;return <div key={col.name} className="flex flex-wrap justify-between gap-2 border-b border-line py-3 text-sm"><span className="font-medium">{col.name}</span><span className="muted">n={col.values.length} · media {avg.toFixed(2)} · mín {Math.min(...col.values).toFixed(2)} · máx {Math.max(...col.values).toFixed(2)}</span></div>}):<p className="text-sm muted">No se detectaron columnas numéricas.</p>}</div></>}</>}

          {active === "Herramientas" && <><div className="mb-7"><p className="text-sm font-semibold text-mint">HERRAMIENTAS</p><h1 className="mt-2 text-3xl font-semibold">Calculadora estadística</h1><p className="mt-2 text-sm muted">Introduce números separados por coma, punto y coma o espacios.</p></div><div className="grid gap-5 lg:grid-cols-[1fr_1.3fr]"><div className="panel p-5"><div className="mb-3 flex items-center gap-2 text-mint"><Calculator size={19}/><h2 className="font-semibold text-white">Conjunto de valores</h2></div><label className="text-xs muted">Datos numéricos</label><textarea value={calcValues} onChange={e=>setCalcValues(e.target.value)} rows={5} className="mt-2 w-full rounded-xl border border-line bg-[#0b1110] p-3 text-sm outline-none focus:border-mint"/><p className="mt-2 text-xs muted">{values.length} valores válidos detectados.</p></div><div className="grid gap-3 sm:grid-cols-2">{[{label:"Cantidad",value:values.length.toString()},{label:"Media",value:values.length?mean.toFixed(3):"—"},{label:"Mediana",value:values.length?median.toFixed(3):"—"},{label:"Mínimo",value:values.length?Math.min(...values).toFixed(3):"—"},{label:"Máximo",value:values.length?Math.max(...values).toFixed(3):"—"},{label:"Desviación estándar",value:values.length?Math.sqrt(variance).toFixed(3):"—"}].map(item=><div key={item.label} className="panel p-5"><p className="text-xs muted">{item.label}</p><p className="mt-2 text-2xl font-semibold text-mint">{item.value}</p></div>)}</div></div><div className="panel mt-5 p-5"><h2 className="font-semibold">Frecuencias</h2><p className="mt-1 text-xs muted">Frecuencia absoluta de cada valor introducido.</p><div className="mt-4 space-y-3">{[...new Set(values)].sort((a,b)=>a-b).map(v=>{const count=values.filter(x=>x===v).length;return <div key={v} className="flex items-center gap-3 text-sm"><span className="w-20">{v}</span><div className="h-2 flex-1 overflow-hidden rounded-full bg-white/5"><div className="h-full bg-mint" style={{width:(count/Math.max(1,values.length)*100)+"%"}}/></div><span className="w-8 text-right muted">{count}</span></div>})}{!values.length&&<p className="text-sm muted">Introduce al menos un número para calcular.</p>}</div></div></>}

          {active === "Proyectos" && <><div className="mb-7"><p className="text-sm font-semibold text-mint">PROYECTOS PRÁCTICOS</p><h1 className="mt-2 text-3xl font-semibold">Aprende construyendo</h1><p className="mt-2 text-sm muted">Retos guiados para convertir los conceptos en experiencia práctica.</p></div><div className="grid gap-4 lg:grid-cols-2">{projects.map((p,i)=>{const done=finishedProjects.includes(p.id);return <div key={p.id} className="panel p-5"><div className="flex items-center justify-between"><span className="text-xs text-mint">PROYECTO 0{i+1} · {p.level}</span>{done&&<span className="text-xs text-mint">Completado ✓</span>}</div><h2 className="mt-3 text-lg font-semibold">{p.title}</h2><p className="mt-2 text-sm leading-6 muted">{p.description}</p><p className="mt-4 text-xs text-slate-400">{p.skills}</p><button onClick={()=>void toggleProject(p.id,done)} className={`mt-5 rounded-lg px-4 py-2 text-sm font-semibold ${done?"border border-line text-slate-300":"bg-mint text-ink"}`}>{done?"Marcar como pendiente":"Marcar como completado"}</button></div>})}</div><p className="mt-4 text-xs muted">Los proyectos son retos de práctica; marcar uno como completado registra tu avance local, no valida la entrega de un proyecto.</p></>}

          {active === "Mi progreso" && <><div className="mb-7"><p className="text-sm font-semibold text-mint">MI PROGRESO</p><h1 className="mt-2 text-3xl font-semibold">Tu avance de aprendizaje</h1><p className="mt-2 text-sm muted">Resumen de tus actividades. Con sesión iniciada, se guardan en tu cuenta de Supabase.</p></div><div className="grid gap-4 sm:grid-cols-3"><div className="panel p-5"><p className="text-xs muted">Progreso de lecciones</p><p className="mt-2 text-3xl font-semibold text-mint">{progress}%</p></div><div className="panel p-5"><p className="text-xs muted">Lecciones completadas</p><p className="mt-2 text-3xl font-semibold">{completed.length}</p></div><div className="panel p-5"><p className="text-xs muted">Proyectos marcados</p><p className="mt-2 text-3xl font-semibold">{finishedProjects.length}</p></div></div><div className="panel mt-5 p-5"><h2 className="mb-4 font-semibold">Avance por curso</h2>{courses.map(c=>{const done=c.lessons.filter(l=>completed.includes(c.id+":"+l)).length;return <div key={c.id} className="mb-4 last:mb-0"><div className="mb-2 flex justify-between text-sm"><span>{c.name}</span><span className="muted">{done}/{c.lessons.length}</span></div><div className="h-2 overflow-hidden rounded-full bg-white/5"><div className="h-full bg-mint" style={{width:done/c.lessons.length*100+"%"}}/></div></div>})}</div><p className="mt-4 text-xs muted">Si no has iniciado sesión, los cambios solo se conservan mientras esta página permanece abierta. Con sesión iniciada y Supabase configurado, el progreso se sincroniza en tu cuenta.</p></>}
          <footer className="mt-10 flex flex-col justify-between gap-2 border-t border-line py-5 text-xs muted sm:flex-row"><span>DataSphere · Aprende. Experimenta. Construye.</span><span>Versión 0.2.0 · Funciones locales</span></footer>
        </div>
      </section>
    </main>
  );
}
