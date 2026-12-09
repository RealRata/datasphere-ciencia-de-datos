"use client";

import { useState } from "react";
import {
  Activity, ArrowUpRight, BarChart3, BookOpen, BrainCircuit, ChevronRight,
  CircleHelp, Code2, Database, FlaskConical, FolderKanban, Home, Menu,
  Search, Settings2, Sparkles, Target, Upload, X
} from "lucide-react";

const modules = [
  { icon: BookOpen, title: "Academia", detail: "Rutas de aprendizaje y lecciones", tag: "12 rutas", color: "text-sky-300" },
  { icon: FlaskConical, title: "Laboratorio", detail: "Limpia y explora tus conjuntos de datos", tag: "Explorar", color: "text-mint" },
  { icon: BarChart3, title: "Herramientas", detail: "Estadística, gráficas y calculadoras", tag: "6 herramientas", color: "text-violet-300" },
  { icon: FolderKanban, title: "Proyectos", detail: "Practica con retos y casos reales", tag: "Comenzar", color: "text-amber-300" },
  { icon: BrainCircuit, title: "Machine Learning", detail: "Modelos, evaluación y predicciones", tag: "Próximamente", color: "text-rose-300" },
  { icon: Target, title: "Mi progreso", detail: "Objetivos, actividad y portafolio", tag: "Ver avance", color: "text-cyan-300" },
];

const lessons = [
  { name: "Fundamentos de Python", area: "Programación", progress: 0, color: "bg-sky-400" },
  { name: "Estadística descriptiva", area: "Matemáticas", progress: 0, color: "bg-violet-400" },
  { name: "Introducción a SQL", area: "Bases de datos", progress: 0, color: "bg-amber-400" },
];

export default function HomePage() {
  const [active, setActive] = useState("Inicio");
  const [menuOpen, setMenuOpen] = useState(false);
  const [query, setQuery] = useState("");
  const nav = [
    { name: "Inicio", icon: Home }, { name: "Academia", icon: BookOpen },
    { name: "Laboratorio", icon: FlaskConical }, { name: "Herramientas", icon: BarChart3 },
    { name: "Proyectos", icon: FolderKanban }, { name: "Mi progreso", icon: Activity },
  ];
  const filtered = modules.filter((m) => (m.title + " " + m.detail).toLowerCase().includes(query.toLowerCase()));

  return (
    <main className="min-h-screen md:flex">
      <aside className={`${menuOpen ? "fixed inset-0 z-30 flex" : "hidden"} md:sticky md:top-0 md:flex md:h-screen md:w-64 md:flex-col border-r border-line bg-[#0d1513] p-5`}>
        <div className="mb-10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-mint text-ink"><Activity size={22}/></div>
            <div><p className="text-lg font-bold tracking-tight">DataSphere</p><p className="text-xs muted">Ciencia de Datos</p></div>
          </div>
          <button className="md:hidden muted" onClick={() => setMenuOpen(false)} aria-label="Cerrar menú"><X/></button>
        </div>
        <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[.2em] muted">Espacio de trabajo</p>
        <nav className="space-y-1">
          {nav.map(({ name, icon: Icon }) => (
            <button key={name} onClick={() => { setActive(name); setMenuOpen(false); }} className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm transition ${active === name ? "bg-[#1a3029] text-mint" : "text-slate-400 hover:bg-white/5 hover:text-white"}`}>
              <Icon size={18}/>{name}{active === name && <ChevronRight className="ml-auto" size={15}/>}
            </button>
          ))}
        </nav>
        <div className="mt-auto panel p-4">
          <div className="mb-2 flex items-center gap-2 text-mint"><Sparkles size={16}/><span className="text-xs font-semibold">Tu espacio de aprendizaje</span></div>
          <p className="text-xs leading-5 muted">Avanza a tu ritmo. Cada concepto te acerca a construir proyectos reales.</p>
        </div>
        <div className="mt-5 flex items-center gap-3 border-t border-line pt-4">
          <div className="grid h-9 w-9 place-items-center rounded-full bg-[#29483d] text-sm font-bold text-mint">R</div>
          <div><p className="text-sm font-medium">Mi espacio</p><p className="text-xs muted">Perfil de estudiante</p></div>
          <Settings2 className="ml-auto muted" size={17}/>
        </div>
      </aside>

      <section className="min-w-0 flex-1">
        <header className="sticky top-0 z-20 flex h-[72px] items-center justify-between border-b border-line bg-[#0b1110]/90 px-5 backdrop-blur-xl md:px-9">
          <div className="flex items-center gap-3">
            <button className="md:hidden muted" onClick={() => setMenuOpen(true)} aria-label="Abrir menú"><Menu/></button>
            <div><p className="text-xs muted">Tu centro de Ciencia de Datos</p><p className="font-semibold">{active}</p></div>
          </div>
          <div className="hidden items-center gap-2 rounded-xl border border-line bg-panel px-3 py-2 sm:flex">
            <Search size={16} className="muted"/>
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Buscar módulos..." className="w-40 bg-transparent text-sm outline-none placeholder:text-slate-600"/>
            <kbd className="text-[10px] muted">⌘ K</kbd>
          </div>
          <button className="rounded-xl border border-line p-2 text-slate-400 hover:text-mint" aria-label="Ayuda"><CircleHelp size={18}/></button>
        </header>

        <div className="mx-auto max-w-7xl px-5 py-9 md:px-9">
          <div className="mb-9 flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
            <div>
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#315347] bg-[#14251f] px-3 py-1 text-xs text-mint"><span className="h-1.5 w-1.5 rounded-full bg-mint"/> Plataforma de aprendizaje</div>
              <h1 className="max-w-2xl text-3xl font-semibold tracking-tight sm:text-4xl">Convierte datos en <span className="text-mint">conocimiento.</span></h1>
              <p className="mt-3 max-w-xl text-sm leading-6 muted">Aprende los fundamentos, experimenta con datos y desarrolla las habilidades para resolver problemas del mundo real.</p>
            </div>
            <button onClick={() => setActive("Academia")} className="inline-flex items-center justify-center gap-2 rounded-xl bg-mint px-5 py-3 text-sm font-semibold text-ink transition hover:bg-[#8af0c7]">Explorar mi ruta <ArrowUpRight size={17}/></button>
          </div>

          <div className="mb-8 grid gap-4 sm:grid-cols-3">
            {[
              { label: "Rutas de aprendizaje", value: "12", sub: "Desde cero hasta avanzado", icon: BookOpen },
              { label: "Herramientas", value: "6", sub: "Para analizar y visualizar", icon: Database },
              { label: "Proyectos prácticos", value: "En camino", sub: "Construye tu portafolio", icon: Code2 },
            ].map(({label,value,sub,icon:Icon}) => <div key={label} className="panel p-5"><div className="mb-4 flex items-center justify-between"><span className="text-sm muted">{label}</span><Icon className="text-mint" size={18}/></div><p className="text-2xl font-semibold">{value}</p><p className="mt-1 text-xs muted">{sub}</p></div>)}
          </div>

          <div className="mb-9 grid gap-6 xl:grid-cols-[1.5fr_1fr]">
            <div className="panel p-5 md:p-6">
              <div className="mb-5 flex items-center justify-between"><div><h2 className="font-semibold">Tu camino de aprendizaje</h2><p className="mt-1 text-xs muted">Una ruta ordenada para comenzar con bases sólidas.</p></div><span className="rounded-lg bg-white/5 px-2.5 py-1 text-xs muted">Nivel inicial</span></div>
              <div className="space-y-4">
                {lessons.map((lesson, i) => <div key={lesson.name} className="flex items-center gap-3"><div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-white/5 text-xs muted">0{i+1}</div><div className="min-w-0 flex-1"><div className="flex flex-wrap justify-between gap-2"><p className="text-sm font-medium">{lesson.name}</p><span className="text-xs muted">{lesson.area}</span></div><div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/5"><div className={`h-full ${lesson.color}`} style={{width: `${lesson.progress}%`}}/></div></div><span className="text-xs muted">{lesson.progress}%</span></div>)}
              </div>
              <p className="mt-5 border-t border-line pt-4 text-xs muted">Tu progreso comenzará a registrarse cuando completes las primeras actividades.</p>
            </div>
            <div className="panel relative overflow-hidden p-5 md:p-6">
              <div className="absolute -right-12 -top-12 h-40 w-40 rounded-full bg-mint/10 blur-3xl"/>
              <div className="relative"><div className="mb-4 grid h-10 w-10 place-items-center rounded-xl bg-[#1b382d] text-mint"><Upload size={19}/></div><h2 className="font-semibold">Analiza tu primer conjunto de datos</h2><p className="mt-2 text-sm leading-6 muted">Carga un archivo CSV o Excel para explorar columnas, detectar valores faltantes y obtener estadísticas descriptivas.</p><button onClick={() => setActive("Laboratorio")} className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-mint hover:text-white">Abrir laboratorio <ArrowUpRight size={16}/></button></div>
            </div>
          </div>

          <div className="mb-4 flex items-end justify-between"><div><h2 className="text-lg font-semibold">Explora DataSphere</h2><p className="mt-1 text-xs muted">Seis áreas para desarrollar tu perfil como analista de datos.</p></div><span className="hidden text-xs muted sm:block">Selecciona un módulo para comenzar</span></div>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {filtered.map(({icon:Icon,title,detail,tag,color}) => <button key={title} onClick={() => setActive(title)} className="panel group p-5 text-left transition hover:-translate-y-0.5 hover:border-[#426b5b] hover:shadow-glow"><div className="mb-5 flex items-center justify-between"><div className={`grid h-10 w-10 place-items-center rounded-xl bg-white/5 ${color}`}><Icon size={20}/></div><ArrowUpRight size={17} className="muted transition group-hover:text-mint"/></div><h3 className="font-semibold">{title}</h3><p className="mt-1 text-sm muted">{detail}</p><div className="mt-4 flex items-center gap-2 text-xs text-mint">{tag}<ChevronRight size={13}/></div></button>)}
          </div>
          {filtered.length === 0 && <p className="panel p-6 text-sm muted">No encontramos módulos que coincidan con tu búsqueda.</p>}
          <footer className="mt-10 flex flex-col justify-between gap-2 border-t border-line py-5 text-xs muted sm:flex-row"><span>DataSphere · Aprende. Experimenta. Construye.</span><span>Versión inicial · 0.1.0</span></footer>
        </div>
      </section>
    </main>
  );
}