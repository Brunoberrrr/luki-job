"use client";

import { useEffect, useRef, useState } from "react";
import { CompanyRecommendation, WorkModality } from "@/types/company";
import { ROLE_SUGGESTIONS, SKILL_SUGGESTIONS } from "@/data/options";
import { CountrySelect } from "@/components/CountrySelect";
import { getSupabaseClient } from "@/lib/supabase";

type SavedStatus = "guardada" | "postulada";

interface SavedCompanyRecord {
  id: string;
  session_id: string;
  company_name: string;
  industry: string | null;
  role_title: string;
  modality: string | null;
  location: string | null;
  careers_url: string;
  match_score: number;
  match_reason: string | null;
  key_skills: string[];
  status: SavedStatus;
  created_at?: string;
}

function getOrCreateSessionId(): string {
  if (typeof window === "undefined") return "server-session";
  const key = "lukijob_session_id";
  let id = window.localStorage.getItem(key);
  if (!id) {
    id =
      typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
        ? crypto.randomUUID()
        : `sess_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
    window.localStorage.setItem(key, id);
  }
  return id;
}

function RevealOnScroll({ children, delay = 0, className = "" }: { children: React.ReactNode; delay?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setVisible(true); observer.disconnect(); }
    }, { threshold: 0.12 });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return (
    <div ref={ref} style={{ transitionDelay: `${delay}ms` }} className={`transition-all duration-700 ease-out ${visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"} ${className}`}>
      {children}
    </div>
  );
}

function CompanyLogo({ name, careersUrl }: { name: string; careersUrl?: string }) { const [failed, setFailed] = useState(false); let domain = ""; try { if (careersUrl) { const u = new URL(careersUrl); domain = u.hostname.replace(/^(www\.|careers\.|career\.|jobs\.|apply\.|building\.|about\.|careers-meli\.)/, ""); } } catch {} if (!domain) { domain = `${name.toLowerCase().replace(/[^a-z0-9]/g, "")}.com`; } const src = `https://www.google.com/s2/favicons?domain=${encodeURIComponent(domain)}&sz=128`; if (failed) { return (<div className="w-11 h-11 rounded-xl bg-neutral-950 text-white flex items-center justify-center font-serif text-xl font-medium shrink-0">{name.charAt(0).toUpperCase()}</div>); } return (<div className="w-11 h-11 rounded-xl bg-white border border-neutral-200 flex items-center justify-center overflow-hidden shrink-0 p-1.5"><img src={src} alt={name} className="w-full h-full object-contain" onError={() => setFailed(true)} /></div>); }

export default function Home() {
  const [roles, setRoles] = useState<string[]>([]);
  const [roleInput, setRoleInput] = useState("");
  const [showRoleDropdown, setShowRoleDropdown] = useState(false);
  const [skills, setSkills] = useState<string[]>([]);
  const [skillInput, setSkillInput] = useState("");
  const [showSkillDropdown, setShowSkillDropdown] = useState(false);
  const [experienceLevel, setExperienceLevel] = useState("Junior / Trainee");
  const [preferredModality, setPreferredModality] = useState<WorkModality>("Remoto");
  const [location, setLocation] = useState("Toda Latinoamérica (Remoto)");
  const [results, setResults] = useState<CompanyRecommendation[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState("");
  const [dbNotice, setDbNotice] = useState("");
  const [sessionId, setSessionId] = useState("");
  const [savedCompanies, setSavedCompanies] = useState<SavedCompanyRecord[]>([]);
  const [savedFilter, setSavedFilter] = useState<"todas" | SavedStatus>("todas");
  const [savingKey, setSavingKey] = useState<string | null>(null);
  const resultsRef = useRef<HTMLElement>(null);

  const loadSavedCompanies = async (sid: string) => {
    const supabase = getSupabaseClient();
    if (!supabase || !sid) return;
    const { data, error: fetchError } = await supabase
      .from("saved_companies")
      .select("*")
      .eq("session_id", sid)
      .order("created_at", { ascending: false });

    if (!fetchError && Array.isArray(data)) {
      const normalized: SavedCompanyRecord[] = data.map((row) => ({
        ...row,
        status: row.status === "postulada" ? "postulada" : "guardada",
        key_skills: Array.isArray(row.key_skills) ? row.key_skills : [],
      }));
      setSavedCompanies(normalized);
    }
  };

  useEffect(() => {
    const sid = getOrCreateSessionId();
    setSessionId(sid);
    loadSavedCompanies(sid);
  }, []);

  const addRole = (value: string) => {
    const clean = value.replace(/,/g, "").trim();
    if (clean && !roles.some((r) => r.toLowerCase() === clean.toLowerCase())) setRoles([...roles, clean]);
    setRoleInput("");
    setShowRoleDropdown(false);
  };

  const handleRoleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    if (val.includes(",")) {
      const parts = val.split(",");
      parts.slice(0, -1).forEach((p) => addRole(p));
      setRoleInput(parts[parts.length - 1]);
    } else {
      setRoleInput(val);
      setShowRoleDropdown(true);
    }
  };

  const handleRoleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && roleInput.trim()) { e.preventDefault(); addRole(roleInput); }
    else if (e.key === "Backspace" && !roleInput && roles.length > 0) setRoles(roles.slice(0, -1));
  };

  const addSkill = (value: string) => {
    const clean = value.replace(/,/g, "").trim();
    if (clean && !skills.some((s) => s.toLowerCase() === clean.toLowerCase())) setSkills([...skills, clean]);
    setSkillInput("");
    setShowSkillDropdown(false);
  };

  const handleSkillChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    if (val.includes(",")) {
      const parts = val.split(",");
      parts.slice(0, -1).forEach((p) => addSkill(p));
      setSkillInput(parts[parts.length - 1]);
    } else {
      setSkillInput(val);
      setShowSkillDropdown(true);
    }
  };

  const handleSkillKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && skillInput.trim()) { e.preventDefault(); addSkill(skillInput); }
    else if (e.key === "Backspace" && !skillInput && skills.length > 0) setSkills(skills.slice(0, -1));
  };

  const filteredRoles = ROLE_SUGGESTIONS.filter((item) => item.toLowerCase().includes(roleInput.toLowerCase()) && !roles.some((r) => r.toLowerCase() === item.toLowerCase())).slice(0, 12);
  const filteredSkills = SKILL_SUGGESTIONS.filter((item) => item.toLowerCase().includes(skillInput.toLowerCase()) && !skills.some((s) => s.toLowerCase() === item.toLowerCase())).slice(0, 12);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const finalRoles = [...roles, ...(roleInput.trim() ? [roleInput.trim()] : [])];
    const finalSkills = [...skills, ...(skillInput.trim() ? [skillInput.trim()] : [])];
    if (finalRoles.length === 0 || finalSkills.length === 0 || !location) {
      setError("Agrega al menos una especialidad o rol y una habilidad para continuar.");
      return;
    }
    if (roleInput.trim()) addRole(roleInput);
    if (skillInput.trim()) addSkill(skillInput);
    setLoading(true);
    setError("");
    setDbNotice("");
    setResults([]);
    try {
      const targetRoleStr = finalRoles.join(", ");
      const skillsStr = finalSkills.join(", ");
      const res = await fetch("/api/discover", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ targetRole: targetRoleStr, skills: skillsStr, experienceLevel, preferredModality, location }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Error al buscar empresas");
      const recs: CompanyRecommendation[] = data.recommendations || [];
      setResults(recs);

      const supabase = getSupabaseClient();
      const sid = sessionId || getOrCreateSessionId();
      if (supabase && sid) {
        const { error: insertErr } = await supabase.from("searches").insert({
          session_id: sid,
          target_role: targetRoleStr,
          skills: skillsStr,
          experience_level: experienceLevel,
          preferred_modality: preferredModality,
          location,
          results_count: recs.length,
        });
        if (!insertErr) {
          setDbNotice("Búsqueda guardada en tu historial.");
        }
      }

      setTimeout(() => resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 150);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error inesperado");
    } finally {
      setLoading(false);
    }
  };
  const handleLoadMore = async () => {
  if (roles.length === 0 || skills.length === 0 || !location || loadingMore) return;
  setLoadingMore(true);
  setError("");
  try {
    const excludeNames = results.map((r) => r.name);
    const res = await fetch("/api/discover", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        targetRole: roles.join(", "),
        skills: skills.join(", "),
        experienceLevel,
        preferredModality,
        location,
        excludeNames,
      }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Error al cargar más empresas");
    const moreRecs: CompanyRecommendation[] = data.recommendations || [];
    setResults((prev) => {
      const existingNames = new Set(prev.map((item) => item.name.toLowerCase()));
      const fresh = moreRecs.filter((item) => !existingNames.has(item.name.toLowerCase()));
      return [...prev, ...fresh];
    });
  } catch (err) {
    setError(err instanceof Error ? err.message : "Error al cargar más opciones");
  } finally {
    setLoadingMore(false);
  }
};

  const getSavedRecord = (companyName: string, roleTitle: string) =>
    savedCompanies.find(
      (item) =>
        item.company_name.toLowerCase() === companyName.toLowerCase() &&
        item.role_title.toLowerCase() === roleTitle.toLowerCase()
    );

  const handleToggleStatus = async (company: CompanyRecommendation, nextStatus: SavedStatus) => {
    const supabase = getSupabaseClient();
    const sid = sessionId || getOrCreateSessionId();
    if (!supabase || !sid) return;

    const key = `${company.name}__${company.roleTitle}`;
    setSavingKey(key);
    try {
      const existing = getSavedRecord(company.name, company.roleTitle);
      if (existing && existing.status === nextStatus) {
        const { error: delErr } = await supabase
          .from("saved_companies")
          .delete()
          .eq("id", existing.id);
        if (!delErr) {
          setSavedCompanies((prev) => prev.filter((item) => item.id !== existing.id));
        }
      } else {
        const payload = {
          session_id: sid,
          company_name: company.name,
          industry: company.industry,
          role_title: company.roleTitle,
          modality: company.modality,
          location: company.location,
          careers_url: company.careersUrl,
          match_score: company.matchScore,
          match_reason: company.matchReason,
          key_skills: company.keySkills,
          status: nextStatus,
        };
        const { data, error: upsertErr } = await supabase
          .from("saved_companies")
          .upsert(payload, { onConflict: "session_id,company_name,role_title" })
          .select()
          .single();

        if (!upsertErr && data) {
          const cleanRow: SavedCompanyRecord = {
            ...data,
            status: data.status === "postulada" ? "postulada" : "guardada",
            key_skills: Array.isArray(data.key_skills) ? data.key_skills : company.keySkills,
          };
          setSavedCompanies((prev) => {
            const without = prev.filter((i) => i.id !== cleanRow.id && !(i.company_name === cleanRow.company_name && i.role_title === cleanRow.role_title));
            return [cleanRow, ...without];
          });
        }
      }
    } finally {
      setSavingKey(null);
    }
  };

  const handleRemoveSaved = async (id: string) => {
    const supabase = getSupabaseClient();
    if (!supabase) return;
    const { error: delErr } = await supabase.from("saved_companies").delete().eq("id", id);
    if (!delErr) {
      setSavedCompanies((prev) => prev.filter((item) => item.id !== id));
    }
  };

  const filteredSaved = savedCompanies.filter((item) =>
    savedFilter === "todas" ? true : item.status === savedFilter
  );

  const guardadasCount = savedCompanies.filter((i) => i.status === "guardada").length;
  const postuladasCount = savedCompanies.filter((i) => i.status === "postulada").length;

  const tickerItems = ["Desarrollo Frontend", "Ingenierí­a Backend", "Ciberseguridad", "Datos & Analytics", "Cloud & DevOps", "Producto Digital", "QA & Automatización", "Soporte & Redes"];

  return (
    <div className="min-h-screen bg-white text-neutral-900 flex flex-col selection:bg-neutral-900 selection:text-white">
      <nav className="bg-white/90 backdrop-blur-md border-b border-neutral-200/80 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-6 lg:px-10 py-4 flex items-center justify-between">
          <a href="#" className="flex items-center gap-2.5 group">
            <div className="w-8 h-8 rounded-lg bg-neutral-950 flex items-center justify-center text-white font-bold text-base group-hover:bg-blue-600 transition-colors">L</div>
            <span className="font-bold text-xl tracking-tight text-neutral-950">LukiJob</span>
          </a>
          <div className="hidden md:flex items-center gap-8 text-sm font-medium text-neutral-600">
            <a href="#buscador" className="hover:text-neutral-950 transition-colors">Explorar empresas</a>
            {savedCompanies.length > 0 && (
              <a href="#mis-empresas" className="hover:text-neutral-950 transition-colors">
                Mis empresas ({savedCompanies.length})
              </a>
            )}
            <a href="#metodologia" className="hover:text-neutral-950 transition-colors">Metodologí­a</a>
            <a href="#cultura" className="hover:text-neutral-950 transition-colors">Comunidad</a>
          </div>
          <a href="#buscador" className="px-4 py-2 rounded-lg bg-neutral-950 hover:bg-blue-600 text-white text-sm font-medium transition-colors">Empezar búsqueda</a>
        </div>
      </nav>

      <header className="bg-white pt-6 pb-12 lg:pt-10 lg:pb-14 overflow-hidden">
        <div className="max-w-7xl mx-auto px-6 lg:px-10 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
          <div className="lg:col-span-6 space-y-5">
            <div className="flex items-center gap-3">
              <span className="w-6 h-[2px] bg-blue-600"></span>
              <span className="text-sm font-medium text-neutral-700">Búsqueda laboral directa en tecnologí­a</span>
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl lg:text-[2.75rem] font-bold tracking-tight text-neutral-950 leading-[1.12]">
              Conectamos tu talento técnico con empresas que realmente buscan tu perfil.
            </h1>
            <p className="text-base sm:text-lg text-neutral-600 leading-relaxed max-w-xl">
              Selecciona tus especialidades, habilidades y paí­s para ir directo a las pginas oficiales de contratación de cada compañí­a, sin intermediarios ni formularios eternos.
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-1">
              <a href="#buscador" className="px-6 py-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm transition-all shadow-sm hover:shadow">Buscar empresas ahora</a>
              <a href="#metodologia" className="px-6 py-3.5 rounded-xl bg-white hover:bg-neutral-50 text-neutral-800 border border-neutral-300 font-semibold text-sm transition-colors">Cómo funciona</a>
            </div>
            <div className="pt-4 border-t border-neutral-100 grid grid-cols-3 gap-6 max-w-md">
              <div><p className="text-2xl font-bold text-neutral-950">100%</p><p className="text-xs text-neutral-500 mt-0.5">Portales oficiales</p></div>
              <div><p className="text-2xl font-bold text-neutral-950">Directo</p><p className="text-xs text-neutral-500 mt-0.5">Sin reclutadores terceros</p></div>
              <div><p className="text-2xl font-bold text-neutral-950">+190</p><p className="text-xs text-neutral-500 mt-0.5">Paí­ses y remoto</p></div>
            </div>
          </div>

          <div className="lg:col-span-6 grid grid-cols-12 gap-4 items-center">
            <div className="col-span-7 space-y-4">
              <div className="rounded-2xl overflow-hidden shadow-md border border-neutral-100 aspect-[4/5] group">
                <img src="https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=900&q=80" alt="Personas sonriendo trabajando juntas frente a una computadora portátil" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
              </div>
            </div>
            <div className="col-span-5 space-y-4">
              <div className="rounded-2xl overflow-hidden shadow-md border border-neutral-100 aspect-square group animate-float-slow">
                <img src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=700&q=80" alt="Equipo joven conversando alegremente con sus laptops" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
              </div>
              <div className="rounded-2xl overflow-hidden shadow-md border border-neutral-100 aspect-[4/3] group">
                <img src="https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=700&q=80" alt="Desarrolladores colaborando en oficina luminosa" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="border-y border-neutral-200 bg-white py-4 overflow-hidden select-none">
        <div className="animate-marquee flex items-center gap-12 text-sm font-medium text-neutral-500">
          {[...tickerItems, ...tickerItems].map((item, i) => (
            <div key={i} className="flex items-center gap-12 whitespace-nowrap">
              <span className="hover:text-neutral-950 transition-colors">{item}</span>
              <span className="text-neutral-300">/</span>
            </div>
          ))}
        </div>
      </div>

      <section id="buscador" className="bg-white py-20">
        <div className="max-w-6xl mx-auto px-6 lg:px-10">
          <RevealOnScroll>
            <div className="max-w-2xl mb-10">
              <h2 className="font-serif text-4xl font-normal tracking-tight text-neutral-950">Encuentra tu próximo equipo</h2>
              <p className="text-neutral-600 mt-2 text-base">
                Escribe tus especialidades o tecnologí­as y presiona <kbd className="px-1.5 py-0.5 text-xs font-semibold bg-neutral-100 border border-neutral-300 rounded">,</kbd> (coma) para enmarcar cada una.
              </p>
            </div>
          </RevealOnScroll>

          <RevealOnScroll delay={100}>
            <form onSubmit={handleSubmit} className="bg-white border border-neutral-200 rounded-2xl p-6 sm:p-10 shadow-[0_8px_30px_rgb(0,0,0,0.04)] space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="relative">
                  <label className="block text-sm font-semibold text-neutral-800 mb-2">Especialidad o rol que buscas *</label>
                  <div onClick={() => setShowRoleDropdown(true)} className="min-h-[52px] w-full rounded-xl bg-white border border-neutral-300 px-3 py-2 flex flex-wrap items-center gap-2 focus-within:border-blue-600 focus-within:ring-4 focus-within:ring-blue-600/10 transition cursor-text">
                    {roles.map((role, idx) => (
                      <span key={idx} className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-neutral-900 text-white text-xs font-medium shadow-xs">
                        {role}
                        <button type="button" onClick={(e) => { e.stopPropagation(); setRoles(roles.filter((_, i) => i !== idx)); }} className="text-neutral-400 hover:text-white leading-none cursor-pointer" aria-label={`Quitar ${role}`}>x</button>
                      </span>
                    ))}
                    <input type="text" placeholder={roles.length === 0 ? "Ej: Frontend Developer, (pon coma para agregar)" : "Añadir otro rol..."} value={roleInput} onFocus={() => setShowRoleDropdown(true)} onBlur={() => setTimeout(() => setShowRoleDropdown(false), 180)} onChange={handleRoleChange} onKeyDown={handleRoleKeyDown} className="flex-1 min-w-[160px] bg-transparent text-sm text-neutral-950 placeholder-neutral-400 focus:outline-none py-1" />
                  </div>
                  {showRoleDropdown && filteredRoles.length > 0 && (
                    <div className="absolute z-20 mt-1.5 w-full bg-white border border-neutral-200 rounded-xl shadow-lg py-1.5 max-h-56 overflow-y-auto">
                      <p className="px-3 py-1 text-[11px] font-medium text-neutral-400">Especialidades sugeridas (clic para agregar)</p>
                      {filteredRoles.map((suggestion, idx) => (
                        <button key={idx} type="button" onMouseDown={(e) => { e.preventDefault(); addRole(suggestion); }} className="w-full text-left px-3.5 py-2 text-sm text-neutral-800 hover:bg-neutral-100 flex items-center justify-between transition-colors cursor-pointer">
                          <span>{suggestion}</span>
                          <span className="text-xs text-neutral-400">+ Agregar</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <div className="relative">
                  <label className="block text-sm font-semibold text-neutral-800 mb-2">Tecnologí­as y habilidades *</label>
                  <div onClick={() => setShowSkillDropdown(true)} className="min-h-[52px] w-full rounded-xl bg-white border border-neutral-300 px-3 py-2 flex flex-wrap items-center gap-2 focus-within:border-blue-600 focus-within:ring-4 focus-within:ring-blue-600/10 transition cursor-text">
                    {skills.map((skill, idx) => (
                      <span key={idx} className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-blue-50 text-blue-900 border border-blue-200 text-xs font-semibold">
                        {skill}
                        <button type="button" onClick={(e) => { e.stopPropagation(); setSkills(skills.filter((_, i) => i !== idx)); }} className="text-blue-500 hover:text-blue-900 leading-none cursor-pointer" aria-label={`Quitar ${skill}`}>x</button>
                      </span>
                    ))}
                    <input type="text" placeholder={skills.length === 0 ? "Ej: React, Python, SQL, (escribe coma)" : "Añadir otra habilidad..."} value={skillInput} onFocus={() => setShowSkillDropdown(true)} onBlur={() => setTimeout(() => setShowSkillDropdown(false), 180)} onChange={handleSkillChange} onKeyDown={handleSkillKeyDown} className="flex-1 min-w-[160px] bg-transparent text-sm text-neutral-950 placeholder-neutral-400 focus:outline-none py-1" />
                  </div>
                  {showSkillDropdown && filteredSkills.length > 0 && (
                    <div className="absolute z-20 mt-1.5 w-full bg-white border border-neutral-200 rounded-xl shadow-lg py-2 px-3">
                      <p className="text-[11px] font-medium text-neutral-400 mb-2">Habilidades frecuentes</p>
                      <div className="flex flex-wrap gap-1.5">
                        {filteredSkills.map((suggestion, idx) => (
                          <button key={idx} type="button" onMouseDown={(e) => { e.preventDefault(); addSkill(suggestion); }} className="px-2.5 py-1 rounded-lg bg-neutral-100 hover:bg-neutral-900 hover:text-white text-xs font-medium text-neutral-700 transition-colors cursor-pointer">+ {suggestion}</button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-semibold text-neutral-800 mb-2">Nivel de experiencia</label>
                  <select value={experienceLevel} onChange={(e) => setExperienceLevel(e.target.value)} className="w-full h-[52px] rounded-xl bg-white border border-neutral-300 px-4 text-sm text-neutral-950 focus:border-blue-600 focus:ring-4 focus:ring-blue-600/10 focus:outline-none transition">
                    <option value="Junior / Trainee">Junior / Trainee (Primeras experiencias)</option>
                    <option value="Semi-Senior">Semi-Senior (2 a 4 años)</option>
                    <option value="Senior">Senior (+5 años)</option>
                  </select>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-neutral-800 mb-2">Modalidad</label>
                    <select value={preferredModality} onChange={(e) => {
                      const nextModality = e.target.value as WorkModality;
                      setPreferredModality(nextModality);
                      if (nextModality === "Presencial" && (location === "Toda Latinoamérica (Remoto)" || location === "Cualquier paí­s (Remoto Global)")) {
                        setLocation("");
                      }
                    }} className="w-full h-[52px] rounded-xl bg-white border border-neutral-300 px-4 text-sm text-neutral-950 focus:border-blue-600 focus:ring-4 focus:ring-blue-600/10 focus:outline-none transition">
                      <option value="Remoto">Remoto</option>
                      <option value="Hí­brido">Hí­brido</option>
                      <option value="Presencial">Presencial</option>
                      <option value="Cualquiera">Cualquiera</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-neutral-800 mb-2">Paí­s</label>
                    <CountrySelect value={location} onChange={setLocation} disableGlobalOptions={preferredModality === "Presencial"} />
                  </div>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4 border-t border-neutral-100">
                <span className="text-xs text-neutral-500">Resultados directos a las pginas de carreras oficiales de cada empresa.</span>
                <button type="submit" disabled={loading} className="w-full sm:w-auto py-3.5 px-8 rounded-xl bg-neutral-950 hover:bg-blue-600 disabled:bg-neutral-400 disabled:cursor-not-allowed font-semibold text-sm text-white transition-all cursor-pointer">
                  {loading ? "Buscando empresas..." : "Descubrir empresas"}
                </button>
              </div>
            </form>
          </RevealOnScroll>

          {error && <div className="mt-6 p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm font-medium">{error}</div>}
          {dbNotice && <div className="mt-4 px-4 py-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium">{dbNotice}</div>}

          {results.length > 0 && (
            <section ref={resultsRef} className="mt-14 space-y-6 scroll-mt-24">
              <div className="border-b border-neutral-200 pb-4">
                <h3 className="font-serif text-3xl font-normal text-neutral-950">Empresas compatibles ({results.length})</h3>
                <p className="text-sm text-neutral-600 mt-1">Guarda empresas o mrcalas como postuladas para llevar tu seguimiento en Supabase.</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {results.map((company, idx) => {
                  const savedRec = getSavedRecord(company.name, company.roleTitle);
                  const isBusy = savingKey === `${company.name}__${company.roleTitle}`;
                  return (
                    <RevealOnScroll key={idx} delay={idx * 80}>
                      <article className="h-full bg-white border border-neutral-200 rounded-2xl p-6 flex flex-col justify-between space-y-5 hover:border-neutral-400 hover:shadow-lg transition-all duration-300">
                        <div className="space-y-4">
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex items-center gap-3.5">
                              <CompanyLogo name={company.name} careersUrl={company.careersUrl} />
                              <div>
                                <h4 className="text-lg font-bold text-neutral-950">{company.name}</h4>
                                <p className="text-xs text-neutral-500">{company.industry} · {company.location} · {company.modality}</p>
                              </div>
                            </div>
                            <span className="text-xs font-bold text-neutral-900 bg-neutral-100 px-2.5 py-1 rounded-md shrink-0">{company.matchScore}% afinidad</span>
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-blue-600">{company.roleTitle}</p>
                            <p className="text-sm text-neutral-600 leading-relaxed mt-1.5">{company.matchReason}</p>
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {company.keySkills.map((skill, sIdx) => (
                              <span key={sIdx} className="px-2.5 py-1 text-xs font-medium rounded-md bg-neutral-100 text-neutral-700">{skill}</span>
                            ))}
                          </div>
                        </div>

                        <div className="space-y-2.5 pt-2">
                          <div className="grid grid-cols-2 gap-2.5">
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleToggleStatus(company, "guardada")}
                              className={`py-2.5 px-3 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                                savedRec?.status === "guardada"
                                  ? "bg-amber-100 border-amber-400 text-amber-950"
                                  : "bg-white border-neutral-300 text-neutral-700 hover:bg-neutral-50"
                              }`}
                            >
                              {savedRec?.status === "guardada" ? "Guardada ✓" : "Guardar"}
                            </button>
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleToggleStatus(company, "postulada")}
                              className={`py-2.5 px-3 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                                savedRec?.status === "postulada"
                                  ? "bg-emerald-600 border-emerald-600 text-white"
                                  : "bg-white border-neutral-300 text-neutral-700 hover:bg-neutral-50"
                              }`}
                            >
                              {savedRec?.status === "postulada" ? "Postulada ✓" : "Marcar postulada"}
                            </button>
                          </div>

                          <a href={company.careersUrl} target="_blank" rel="noopener noreferrer" className="inline-flex justify-center items-center w-full py-3 px-4 rounded-xl border border-neutral-300 bg-white hover:bg-neutral-950 hover:text-white hover:border-neutral-950 text-sm font-semibold text-neutral-900 transition-colors">
                            Ir al portal oficial de {company.name} ↗
                          </a>
                        </div>
                      </article>
                    </RevealOnScroll>
                  );
                })}
              </div>
            </section>
          )}
          <div className="pt-4 flex justify-center">
  <button
    type="button"
    onClick={handleLoadMore}
    disabled={loadingMore || loading}
    className="px-7 py-3.5 rounded-xl bg-neutral-950 hover:bg-blue-600 disabled:bg-neutral-400 disabled:cursor-not-allowed text-white text-sm font-semibold transition-all cursor-pointer"
  >
    {loadingMore ? "Buscando más opciones..." : "Más opciones"}
  </button>
</div>

          {savedCompanies.length > 0 && (
            <section id="mis-empresas" className="mt-16 pt-10 border-t border-neutral-200 space-y-6 scroll-mt-24">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h3 className="font-serif text-3xl font-normal text-neutral-950">Mis empresas guardadas y postuladas</h3>
                  <p className="text-sm text-neutral-600 mt-1">
                    {guardadasCount} guardadas · {postuladasCount} postuladas en tu historial de Supabase.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {(["todas", "guardada", "postulada"] as const).map((tab) => (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => setSavedFilter(tab)}
                      className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold capitalize transition-colors cursor-pointer ${
                        savedFilter === tab
                          ? "bg-neutral-950 text-white"
                          : "bg-neutral-100 text-neutral-700 hover:bg-neutral-200"
                      }`}
                    >
                      {tab === "todas" ? `Todas (${savedCompanies.length})` : tab === "guardada" ? `Guardadas (${guardadasCount})` : `Postuladas (${postuladasCount})`}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredSaved.map((item) => (
                  <div key={item.id} className="bg-neutral-50/70 border border-neutral-200 rounded-xl p-5 flex flex-col justify-between gap-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="font-bold text-base text-neutral-950">{item.company_name}</h4>
                          <span
                            className={`text-[11px] font-semibold px-2 py-0.5 rounded-md ${
                              item.status === "postulada"
                                ? "bg-emerald-100 text-emerald-800"
                                : "bg-amber-100 text-amber-900"
                            }`}
                          >
                            {item.status === "postulada" ? "Postulada" : "Guardada"}
                          </span>
                        </div>
                        <p className="text-xs font-semibold text-blue-600 mt-0.5">{item.role_title}</p>
                        <p className="text-xs text-neutral-500 mt-0.5">{item.location || ""} · {item.modality || ""}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemoveSaved(item.id)}
                        className="text-xs text-neutral-400 hover:text-red-600 font-medium cursor-pointer"
                      >
                        Quitar
                      </button>
                    </div>

                    <div className="flex items-center justify-between gap-3 pt-2 border-t border-neutral-200/70">
                      <button
                        type="button"
                        onClick={() =>
                          handleToggleStatus(
                            {
                              name: item.company_name,
                              industry: item.industry || "Tecnologí­a",
                              roleTitle: item.role_title,
                              modality: item.modality || "Remoto",
                              location: item.location || "",
                              careersUrl: item.careers_url,
                              matchScore: item.match_score,
                              matchReason: item.match_reason || "",
                              keySkills: item.key_skills,
                            },
                            item.status === "postulada" ? "guardada" : "postulada"
                          )
                        }
                        className="text-xs font-semibold text-neutral-700 hover:text-neutral-950 underline cursor-pointer"
                      >
                        Cambiar a {item.status === "postulada" ? "Guardada" : "Postulada"}
                      </button>
                      <a
                        href={item.careers_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs font-semibold text-blue-600 hover:text-blue-800"
                      >
                        Abrir carreras ↗
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      </section>

      <section id="metodologia" className="bg-white border-t border-neutral-100 py-20">
        <div className="max-w-7xl mx-auto px-6 lg:px-10 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <RevealOnScroll className="lg:col-span-6">
            <div className="rounded-2xl overflow-hidden shadow-lg border border-neutral-100 aspect-[16/10] group">
              <img src="https://images.unsplash.com/photo-1600880292203-757bb62b4baf?auto=format&fit=crop&w=1000&q=80" alt="Profesionales sonriendo en reunión con computadoras porttiles" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
            </div>
          </RevealOnScroll>
          <RevealOnScroll delay={120} className="lg:col-span-6 space-y-6">
            <div className="flex items-center gap-3"><span className="w-5 h-[2px] bg-neutral-950"></span><span className="text-xs font-semibold text-neutral-500">Postulación consciente</span></div>
            <h2 className="font-serif text-4xl font-normal tracking-tight text-neutral-950">Menos cantidad, mejores oportunidades reales.</h2>
            <p className="text-neutral-600 leading-relaxed">Enviar cientos de currí­culums genéricos rara vez funciona. LukiJob te ayuda a identificar organizaciones que valoran exactamente tu stack técnico para que puedas preparar una postulación cuidada directamente en su web.</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-2">
              <div className="border-l-2 border-neutral-950 pl-4"><h3 className="font-bold text-sm text-neutral-950">Empresas verificadas</h3><p className="text-xs text-neutral-500 mt-1 leading-relaxed">Acceso directo a las secciones de carreras oficiales de cada compav±í­a.</p></div>
              <div className="border-l-2 border-blue-600 pl-4"><h3 className="font-bold text-sm text-neutral-950">Control total</h3><p className="text-xs text-neutral-500 mt-1 leading-relaxed">Tú decides dónde, cundo y cómo presentar tu perfil profesional.</p></div>
            </div>
          </RevealOnScroll>
        </div>
      </section>

      <section id="cultura" className="bg-white border-t border-neutral-100 py-20">
        <div className="max-w-7xl mx-auto px-6 lg:px-10 space-y-12">
          <RevealOnScroll className="max-w-2xl">
            <div className="flex items-center gap-3 mb-2"><span className="w-5 h-[2px] bg-blue-600"></span><span className="text-xs font-semibold text-neutral-500">Tu carrera, a tu ritmo</span></div>
            <h2 className="font-serif text-4xl font-normal tracking-tight text-neutral-950">Diseñado para desarrolladores, analistas y creadores digitales.</h2>
          </RevealOnScroll>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <RevealOnScroll delay={0}>
              <div className="space-y-3 group">
                <div className="rounded-2xl overflow-hidden aspect-[4/3] border border-neutral-100"><img src="https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=800&q=80" alt="Equipo tech celebrando avances frente a sus laptops" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" /></div>
                <h3 className="font-bold text-base text-neutral-950">Equipos colaborativos</h3>
                <p className="text-sm text-neutral-600">Encuentra startups y empresas consolidadas con cultura de ingenierí­a moderna.</p>
              </div>
            </RevealOnScroll>
            <RevealOnScroll delay={120}>
              <div className="space-y-3 group">
                <div className="rounded-2xl overflow-hidden aspect-[4/3] border border-neutral-100"><img src="https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=800&q=80" alt="Persona sonriendo trabajando desde casa con laptop" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" /></div>
                <h3 className="font-bold text-base text-neutral-950">Trabajo remoto o hí­brido</h3>
                <p className="text-sm text-neutral-600">Filtra por ubicación y modalidad para trabajar desde Uruguay o cualquier lugar.</p>
              </div>
            </RevealOnScroll>
            <RevealOnScroll delay={240}>
              <div className="space-y-3 group">
                <div className="rounded-2xl overflow-hidden aspect-[4/3] border border-neutral-100"><img src="https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=800&q=80" alt="Personas planificando proyectos tecnológicos en oficina" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" /></div>
                <h3 className="font-bold text-base text-neutral-950">Crecimiento profesional</h3>
                <p className="text-sm text-neutral-600">Oportunidades pensadas tanto para perfiles Junior como para especialistas Senior.</p>
              </div>
            </RevealOnScroll>
          </div>
        </div>
      </section>

      <footer className="bg-white border-t border-neutral-200 py-10 mt-auto">
        <div className="max-w-7xl mx-auto px-6 lg:px-10 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-neutral-500">
          <div className="flex items-center gap-2">
            <span className="font-bold text-neutral-950">LukiJob</span>
            <span>·</span>
            <span>© 2026 Todos los derechos reservados.</span>
          </div>
          <span className="font-bold tracking-widest text-neutral-900 uppercase">
            BRUNO BERRIEL
          </span>
          <p className="text-xs text-neutral-400">
            Directorio de carreras y vinculación directa con empresas.
          </p>
        </div>
      </footer>
    </div>
  );
}


