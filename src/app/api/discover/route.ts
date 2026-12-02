import { NextResponse } from "next/server";
import { GoogleGenAI, Type } from "@google/genai";
import { CompanyRecommendation, UserProfile } from "@/types/company";

interface CuratedCompany {
  name: string;
  industry: string;
  careersUrl: string;
  regions: string[];
  modalities: string[];
  tags: string[];
  baseReason: string;
}

const CURATED_COMPANIES: CuratedCompany[] = [
  { name: "Supabase", industry: "Developer Tools / Open Source BaaS", careersUrl: "https://supabase.com/careers", regions: ["Global", "Remoto", "Toda Latinoamérica", "Estados Unidos", "Europa"], modalities: ["Remoto"], tags: ["backend", "frontend", "typescript", "react", "postgres", "sql", "go", "rust", "cloud", "devops", "security"], baseReason: "Startup open-source remote-first enfocada en infraestructura Postgres y herramientas para desarrolladores." },
  { name: "PostHog", industry: "Product Analytics & DevTools", careersUrl: "https://posthog.com/careers", regions: ["Global", "Remoto", "Europa", "Toda Latinoamérica", "Estados Unidos"], modalities: ["Remoto"], tags: ["fullstack", "frontend", "backend", "python", "typescript", "react", "data", "analytics", "product", "clickhouse"], baseReason: "Empresa de analítica de producto de nicho, 100% remota y con cultura transparente orientada a ingenieros." },
  { name: "Linear", industry: "Software de Producto & Colaboración", careersUrl: "https://linear.app/careers", regions: ["Global", "Remoto", "Estados Unidos", "Europa", "Toda Latinoamérica"], modalities: ["Remoto"], tags: ["frontend", "fullstack", "typescript", "react", "node", "graphql", "design", "product", "ui", "ux"], baseReason: "Equipo pequeño de alto rendimiento especializado en herramientas rápidas y diseño de producto de primer nivel." },
  { name: "Fly.io", industry: "Edge Cloud & Infraestructura", careersUrl: "https://fly.io/jobs/", regions: ["Global", "Remoto", "Estados Unidos", "Europa", "Toda Latinoamérica"], modalities: ["Remoto"], tags: ["backend", "cloud", "devops", "go", "rust", "elixir", "linux", "networking", "security", "sre"], baseReason: "Plataforma de infraestructura cloud distribuida globalmente con contratación remota en múltiples zonas horarias." },
  { name: "Railway", industry: "Cloud Platform / PaaS", careersUrl: "https://railway.app/careers", regions: ["Global", "Remoto", "Estados Unidos", "Europa", "Toda Latinoamérica"], modalities: ["Remoto"], tags: ["fullstack", "backend", "frontend", "typescript", "rust", "go", "react", "cloud", "devops", "docker"], baseReason: "Startup de infraestructura cloud moderna que simplifica despliegues y busca talento técnico global." },
  { name: "Tailscale", industry: "Ciberseguridad & Redes Mesh VPN", careersUrl: "https://tailscale.com/careers", regions: ["Global", "Remoto", "Canadá", "Estados Unidos", "Europa", "Toda Latinoamérica"], modalities: ["Remoto"], tags: ["security", "ciberseguridad", "redes", "go", "backend", "linux", "cloud", "devops", "networking"], baseReason: "Especialistas en seguridad de red zero-trust basada en WireGuard con equipo distribuido." },
  { name: "Cal.com", industry: "Open Source Scheduling Infrastructure", careersUrl: "https://cal.com/jobs", regions: ["Global", "Remoto", "Toda Latinoamérica", "Europa", "Estados Unidos"], modalities: ["Remoto"], tags: ["fullstack", "frontend", "backend", "next", "react", "typescript", "node", "prisma", "postgres"], baseReason: "Empresa open-source remote-first construida sobre Next.js y TypeScript con colaboradores en todo el mundo." },
  { name: "Resend", industry: "Email API para Desarrolladores", careersUrl: "https://resend.com/careers", regions: ["Global", "Remoto", "Estados Unidos", "Brasil", "Toda Latinoamérica"], modalities: ["Remoto"], tags: ["frontend", "backend", "fullstack", "typescript", "react", "node", "go", "design", "dx"], baseReason: "Startup enfocada en experiencia de desarrollador con fuerte presencia de talento latinoamericano y global." },
  { name: "Neon", industry: "Serverless Postgres", careersUrl: "https://neon.tech/careers", regions: ["Global", "Remoto", "Estados Unidos", "Europa", "Toda Latinoamérica"], modalities: ["Remoto"], tags: ["backend", "data", "postgres", "sql", "rust", "go", "cloud", "devops", "kubernetes"], baseReason: "Empresa de bases de datos serverless de nicho con ingeniería profunda en almacenamiento y nube." },
  { name: "Upstash", industry: "Serverless Data (Redis / Kafka)", careersUrl: "https://upstash.com/careers", regions: ["Global", "Remoto", "Europa", "Estados Unidos", "Toda Latinoamérica"], modalities: ["Remoto"], tags: ["backend", "cloud", "go", "java", "typescript", "data", "devops", "distributed"], baseReason: "Proveedor especializado en datos serverless de baja latencia con equipo remoto internacional." },
  { name: "Sentry", industry: "Application Monitoring & Observability", careersUrl: "https://sentry.io/careers/", regions: ["Global", "Remoto", "Estados Unidos", "Europa", "Canadá", "Toda Latinoamérica"], modalities: ["Remoto", "Híbrido"], tags: ["backend", "frontend", "python", "rust", "typescript", "react", "data", "qa", "devops", "mobile"], baseReason: "Plataforma líder en monitoreo de errores y rendimiento usada por millones de desarrolladores." },
  { name: "Clerk", industry: "Autenticación & Gestión de Usuarios", careersUrl: "https://clerk.com/careers", regions: ["Global", "Remoto", "Estados Unidos", "Europa", "Toda Latinoamérica"], modalities: ["Remoto"], tags: ["frontend", "backend", "fullstack", "next", "react", "typescript", "go", "security"], baseReason: "Startup de identidad y autenticación moderna para aplicaciones web con equipo distribuido." },
  { name: "Raycast", industry: "Productividad & Desktop DevTools", careersUrl: "https://www.raycast.com/careers", regions: ["Global", "Remoto", "Europa", "Reino Unido", "Toda Latinoamérica"], modalities: ["Remoto"], tags: ["frontend", "fullstack", "typescript", "react", "swift", "design", "ui", "ux", "product"], baseReason: "Estudio de producto enfocado en velocidad, extensiones en TypeScript y experiencias de escritorio cuidadas." },
  { name: "Trigger.dev", industry: "Background Jobs & AI Workflows", careersUrl: "https://trigger.dev/careers", regions: ["Global", "Remoto", "Europa", "Reino Unido", "Toda Latinoamérica"], modalities: ["Remoto"], tags: ["fullstack", "backend", "typescript", "node", "react", "ai", "cloud", "devops"], baseReason: "Startup open-source de automatización de tareas en segundo plano para desarrolladores TypeScript." },
  { name: "Hugging Face", industry: "Inteligencia Artificial Open Source", careersUrl: "https://apply.workable.com/huggingface/", regions: ["Global", "Remoto", "Europa", "Estados Unidos", "Toda Latinoamérica"], modalities: ["Remoto"], tags: ["ai", "ml", "python", "backend", "frontend", "typescript", "data", "research", "cloud"], baseReason: "Comunidad y plataforma central del ecosistema de IA abierta con contratación global." },
  { name: "Deel", industry: "HR Tech & Fintech Global", careersUrl: "https://www.deel.com/careers/", regions: ["Global", "Remoto", "Toda Latinoamérica", "Uruguay", "Argentina", "Europa"], modalities: ["Remoto"], tags: ["fullstack", "backend", "frontend", "node", "react", "typescript", "python", "data", "qa", "security"], baseReason: "Organización 100% distribuida en más de 100 países con procesos ágiles de contratación remota." },
  { name: "Remote.com", industry: "Infraestructura Laboral Global", careersUrl: "https://remote.com/careers", regions: ["Global", "Remoto", "Toda Latinoamérica", "Europa", "Estados Unidos"], modalities: ["Remoto"], tags: ["backend", "frontend", "elixir", "react", "typescript", "data", "product", "qa", "security"], baseReason: "Empresa nativa remota que contrata ingenieros y especialistas de producto en todo el mundo." },
  { name: "dLocal", industry: "Fintech / Pagos Cross-Border", careersUrl: "https://www.dlocal.com/careers/", regions: ["Uruguay", "Brasil", "Argentina", "México", "Colombia", "Toda Latinoamérica"], modalities: ["Híbrido", "Remoto", "Presencial"], tags: ["backend", "frontend", "java", "kotlin", "python", "typescript", "react", "node", "aws", "data", "security"], baseReason: "Fintech tecnológica enfocada en pagos internacionales en mercados emergentes." },
  { name: "GitLab", industry: "DevSecOps & Herramientas Cloud", careersUrl: "https://about.gitlab.com/jobs/", regions: ["Global", "Remoto", "Toda Latinoamérica", "Europa", "Estados Unidos"], modalities: ["Remoto"], tags: ["backend", "frontend", "go", "ruby", "vue", "typescript", "devops", "cloud", "kubernetes", "security", "qa"], baseReason: "Referente mundial en trabajo asíncrono y remoto con vacantes abiertas en ingeniería y seguridad." },
  { name: "Vercel", industry: "Cloud & Frontend Infrastructure", careersUrl: "https://vercel.com/careers", regions: ["Global", "Remoto", "Estados Unidos", "Europa", "Toda Latinoamérica"], modalities: ["Remoto"], tags: ["frontend", "fullstack", "next", "react", "typescript", "javascript", "node", "go", "rust", "cloud", "design"], baseReason: "Empresa creadora de Next.js con equipos distribuidos enfocados en rendimiento web." },
  { name: "Grafana Labs", industry: "Observabilidad & Open Source", careersUrl: "https://grafana.com/about/careers/", regions: ["Global", "Remoto", "Estados Unidos", "Europa", "Toda Latinoamérica"], modalities: ["Remoto"], tags: ["backend", "frontend", "go", "typescript", "react", "cloud", "devops", "kubernetes", "data"], baseReason: "Compañía remote-first especializada en visualización de métricas y monitoreo cloud." },
  { name: "DuckDuckGo", industry: "Privacidad & Motores de Búsqueda", careersUrl: "https://duckduckgo.com/hiring", regions: ["Global", "Remoto", "Estados Unidos", "Europa", "Toda Latinoamérica"], modalities: ["Remoto"], tags: ["frontend", "backend", "mobile", "typescript", "javascript", "perl", "python", "security", "privacy", "qa"], baseReason: "Empresa independiente enfocada en privacidad en internet con equipo 100% remoto." },
  { name: "Toggl", industry: "Herramientas de Productividad Remota", careersUrl: "https://toggl.com/jobs/", regions: ["Global", "Remoto", "Europa", "Toda Latinoamérica", "Asia"], modalities: ["Remoto"], tags: ["frontend", "backend", "go", "typescript", "react", "mobile", "product", "design", "qa"], baseReason: "Equipo totalmente distribuido que contrata mediante pruebas prácticas sin importar el país." },
  { name: "Doist", industry: "Software de Productividad (Todoist / Twist)", careersUrl: "https://doist.com/careers", regions: ["Global", "Remoto", "Europa", "Toda Latinoamérica", "Estados Unidos"], modalities: ["Remoto"], tags: ["frontend", "backend", "mobile", "typescript", "react", "python", "design", "product", "qa"], baseReason: "Pionera del trabajo asíncrono con equipos en más de 35 países." },
  { name: "Turso", industry: "Edge SQLite / LibSQL", careersUrl: "https://turso.tech/careers", regions: ["Global", "Remoto", "Estados Unidos", "Europa", "Toda Latinoamérica"], modalities: ["Remoto"], tags: ["backend", "rust", "go", "typescript", "sql", "database", "cloud", "edge"], baseReason: "Startup de bases de datos SQLite en el edge con ingeniería de alto rendimiento." },
  { name: "Dub", industry: "Link Attribution & Marketing Infra", careersUrl: "https://dub.co/careers", regions: ["Global", "Remoto", "Estados Unidos", "Europa", "Toda Latinoamérica"], modalities: ["Remoto"], tags: ["fullstack", "frontend", "next", "react", "typescript", "node", "mysql", "analytics", "marketing"], baseReason: "Infraestructura moderna para enlaces cortos, analítica y atribución de campañas." },
  { name: "Temporal", industry: "Durable Execution & Workflow Engine", careersUrl: "https://temporal.io/careers", regions: ["Global", "Remoto", "Estados Unidos", "Europa", "Toda Latinoamérica"], modalities: ["Remoto"], tags: ["backend", "go", "java", "python", "typescript", "distributed", "cloud", "devops"], baseReason: "Plataforma de orquestación de flujos distribuidos usada para sistemas críticos." },
  { name: "Kong", industry: "API Gateway & Service Connectivity", careersUrl: "https://konghq.com/careers", regions: ["Global", "Remoto", "Estados Unidos", "Europa", "Toda Latinoamérica"], modalities: ["Remoto", "Híbrido"], tags: ["backend", "go", "lua", "typescript", "react", "cloud", "devops", "kubernetes", "security"], baseReason: "Especialistas en conectividad de APIs y microservicios en arquitecturas cloud." },
  { name: "dbt Labs", industry: "Analytics Engineering & Data", careersUrl: "https://www.getdbt.com/company/careers", regions: ["Global", "Remoto", "Estados Unidos", "Europa", "Toda Latinoamérica"], modalities: ["Remoto"], tags: ["data", "sql", "python", "backend", "frontend", "typescript", "react", "analytics"], baseReason: "Referente en transformación de datos y ingeniería analítica con cultura distribuida." },
  { name: "1Password", industry: "Seguridad de Credenciales & Identity", careersUrl: "https://1password.com/careers/", regions: ["Global", "Remoto", "Canadá", "Estados Unidos", "Europa", "Toda Latinoamérica"], modalities: ["Remoto"], tags: ["security", "ciberseguridad", "rust", "go", "typescript", "react", "mobile", "backend", "qa"], baseReason: "Empresa de ciberseguridad centrada en gestión segura de contraseñas y accesos." },
  { name: "Fastly", industry: "Edge Cloud & CDN / Seguridad", careersUrl: "https://www.fastly.com/about/careers", regions: ["Global", "Remoto", "Estados Unidos", "Europa", "Toda Latinoamérica"], modalities: ["Remoto", "Híbrido"], tags: ["backend", "rust", "go", "c", "cloud", "networking", "security", "devops", "sre"], baseReason: "Red edge programable enfocada en velocidad web, caching y mitigación de amenazas." },
  { name: "Sourcegraph", industry: "Code Intelligence & AI Search", careersUrl: "https://sourcegraph.com/jobs", regions: ["Global", "Remoto", "Estados Unidos", "Europa", "Toda Latinoamérica"], modalities: ["Remoto"], tags: ["fullstack", "frontend", "backend", "go", "typescript", "react", "ai", "search"], baseReason: "Herramientas de búsqueda e inteligencia de código para bases de código grandes." },
  { name: "Storyblok", industry: "Headless CMS & Content Platform", careersUrl: "https://www.storyblok.com/careers", regions: ["Global", "Remoto", "Europa", "Estados Unidos", "Toda Latinoamérica"], modalities: ["Remoto"], tags: ["frontend", "fullstack", "vue", "react", "typescript", "javascript", "node", "cloud"], baseReason: "CMS headless europeo con fuerte presencia de desarrolladores frontend y fullstack." },
  { name: "Prisma", industry: "ORM & Data Access para TypeScript", careersUrl: "https://www.prisma.io/careers", regions: ["Global", "Remoto", "Europa", "Estados Unidos", "Toda Latinoamérica"], modalities: ["Remoto"], tags: ["fullstack", "backend", "typescript", "node", "rust", "sql", "postgres", "dx"], baseReason: "Ecosistema de acceso a datos tipado para TypeScript y Node.js con equipo remoto." },
  { name: "PlanetScale", industry: "Serverless MySQL / Vitess", careersUrl: "https://planetscale.com/careers", regions: ["Global", "Remoto", "Estados Unidos", "Europa", "Toda Latinoamérica"], modalities: ["Remoto"], tags: ["backend", "go", "mysql", "sql", "database", "cloud", "devops", "sre"], baseReason: "Plataforma de bases de datos escalables basada en Vitess para aplicaciones exigentes." },
  { name: "Elastic", industry: "Search, Observability & AI Security", careersUrl: "https://www.elastic.co/careers", regions: ["Global", "Remoto", "Estados Unidos", "Europa", "Toda Latinoamérica", "Asia"], modalities: ["Remoto"], tags: ["backend", "frontend", "java", "go", "typescript", "react", "search", "data", "security", "ai"], baseReason: "Empresa distribuida líder en búsqueda en tiempo real, observabilidad y seguridad." },
  { name: "HashiCorp", industry: "Infraestructura Cloud & Automation", careersUrl: "https://www.hashicorp.com/careers", regions: ["Global", "Remoto", "Estados Unidos", "Europa", "Toda Latinoamérica"], modalities: ["Remoto", "Híbrido"], tags: ["devops", "cloud", "go", "backend", "frontend", "typescript", "terraform", "security"], baseReason: "Creadores de herramientas de aprovisionamiento y seguridad de infraestructura cloud." },
  { name: "Cloudflare", industry: "Seguridad Web, Edge & Redes", careersUrl: "https://www.cloudflare.com/careers/", regions: ["Global", "Remoto", "Estados Unidos", "Europa", "Toda Latinoamérica", "Asia"], modalities: ["Remoto", "Híbrido"], tags: ["security", "networking", "backend", "rust", "go", "typescript", "react", "cloud", "sre"], baseReason: "Una de las mayores redes globales de seguridad, DNS, workers en el edge y rendimiento." },
  { name: "Auth0 (Okta)", industry: "Identity & Access Management", careersUrl: "https://auth0.com/careers", regions: ["Global", "Remoto", "Estados Unidos", "Europa", "Toda Latinoamérica"], modalities: ["Remoto", "Híbrido"], tags: ["security", "backend", "frontend", "node", "react", "typescript", "go", "identity"], baseReason: "Plataforma especializada en autenticación, autorización e identidad digital." },
  { name: "Lemon Squeezy", industry: "Merchant of Record para SaaS", careersUrl: "https://www.lemonsqueezy.com/careers", regions: ["Global", "Remoto", "Europa", "Estados Unidos", "Toda Latinoamérica"], modalities: ["Remoto"], tags: ["fullstack", "backend", "frontend", "php", "laravel", "vue", "typescript", "fintech", "payments"], baseReason: "Plataforma de pagos e impuestos para productos digitales y SaaS con equipo remoto." },
  { name: "Beehiiv", industry: "Newsletter & Media Tech", careersUrl: "https://www.beehiiv.com/careers", regions: ["Global", "Remoto", "Estados Unidos", "Europa", "Toda Latinoamérica"], modalities: ["Remoto"], tags: ["fullstack", "frontend", "backend", "ruby", "rails", "react", "typescript", "analytics"], baseReason: "Startup de nicho para creadores y medios digitales con crecimiento acelerado." },
  { name: "Loom (Atlassian)", industry: "Video Asíncrono & Comunicación", careersUrl: "https://www.atlassian.com/company/careers", regions: ["Global", "Remoto", "Estados Unidos", "Europa", "Toda Latinoamérica", "Australia"], modalities: ["Remoto", "Híbrido"], tags: ["frontend", "backend", "fullstack", "typescript", "react", "node", "video", "product", "design"], baseReason: "Herramienta de comunicación por video asíncrono enfocada en equipos distribuidos." },
  { name: "ClickUp", industry: "Productividad & Gestión de Proyectos", careersUrl: "https://clickup.com/careers", regions: ["Global", "Remoto", "Estados Unidos", "Europa", "Toda Latinoamérica"], modalities: ["Remoto"], tags: ["frontend", "backend", "fullstack", "angular", "react", "node", "typescript", "qa", "product"], baseReason: "Plataforma de gestión de trabajo y productividad con fuerte presencia remota." },
  { name: "Mercado Libre", industry: "E-commerce & Fintech LATAM", careersUrl: "https://careers-meli.mercadolibre.com/", regions: ["Uruguay", "Argentina", "Brasil", "México", "Chile", "Colombia", "Toda Latinoamérica"], modalities: ["Híbrido", "Remoto", "Presencial"], tags: ["backend", "frontend", "react", "typescript", "javascript", "java", "go", "python", "mobile", "data", "cloud", "qa", "devops"], baseReason: "Ecosistema tecnológico líder en Latinoamérica con equipos de ingeniería y producto." },
  { name: "Globant", industry: "Ingeniería de Software & Consultoría", careersUrl: "https://career.globant.com/", regions: ["Uruguay", "Argentina", "Colombia", "México", "Chile", "Perú", "España", "Estados Unidos", "Toda Latinoamérica"], modalities: ["Remoto", "Híbrido", "Presencial"], tags: ["frontend", "backend", "fullstack", "react", "angular", "vue", "next", "node", "python", "java", "c#", ".net", "qa", "cloud", "ai"], baseReason: "Compañía global de ingeniería digital con estudios especializados y proyectos internacionales." },
];

function sanitizeCareersUrl(rawUrl: string, companyName: string): string {
  const trimmed = (rawUrl || "").trim();
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "https:" && parsed.hostname.includes(".")) {
      return parsed.toString();
    }
  } catch {
    // Fallback below
  }
  const query = encodeURIComponent(`${companyName} careers jobs`);
  return `https://www.google.com/search?q=${query}`;
}

function buildFallbackRecommendations(
  targetRole: string,
  skills: string,
  experience: string,
  modality: string,
  location: string,
  excludeNames: string[] = []
): CompanyRecommendation[] {
  const excludedSet = new Set(excludeNames.map((n) => n.toLowerCase().trim()));
  const tokens = `${targetRole} ${skills}`
    .toLowerCase()
    .split(/[\s,()/.-]+/)
    .filter((t) => t.length >= 2);
  const uniqueTokens = Array.from(new Set(tokens));
  const skillList = skills
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 5);
  const primaryRole = targetRole.split(",")[0]?.trim() || targetRole;

  const available = CURATED_COMPANIES.filter(
    (c) => !excludedSet.has(c.name.toLowerCase())
  );

  const scored = available
    .map((company, index) => {
      const matchedTags = company.tags.filter((tag) =>
        uniqueTokens.some(
          (tok) => tag === tok || (tok.length >= 3 && (tag.includes(tok) || tok.includes(tag)))
        )
      );
      const coverage = uniqueTokens.length > 0 ? matchedTags.length / uniqueTokens.length : 0.4;
      let rawScore = 71 + Math.round(coverage * 17) + Math.min(5, matchedTags.length * 2);

      const locLower = location.toLowerCase();
      const exactRegion = company.regions.some(
        (r) => r !== "Global" && (locLower.includes(r.toLowerCase()) || r.toLowerCase().includes(locLower))
      );
      if (exactRegion) rawScore += 3;
      else if (company.regions.includes("Global")) rawScore += 1;

      if (modality === "Cualquiera" || company.modalities.includes(modality)) {
        rawScore += 2;
      }

      const hashJitter =
        company.name.split("").reduce((acc, ch, i) => acc + ch.charCodeAt(0) * (i + 3), 0) % 7;
      rawScore = rawScore - 3 + hashJitter;

      return {
        company,
        index,
        score: Math.max(70, Math.min(97, rawScore)),
      };
    })
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .slice(0, 28)
    .map((item, idx) => {
      const stepPenalty = idx < 4 ? 0 : Math.min(12, Math.floor((idx - 3) / 2));
      const varied = Math.max(70, Math.min(97, item.score - stepPenalty));
      return {
        company: item.company,
        score: varied,
      };
    });

  return scored.map(({ company, score }) => ({
    name: company.name,
    industry: company.industry,
    roleTitle: `${primaryRole} (${experience.split("(")[0].trim()})`,
    modality: modality === "Cualquiera" ? company.modalities[0] : modality,
    location: company.regions.includes("Global") && modality === "Remoto" ? `Global / ${location}` : location,
    careersUrl: company.careersUrl,
    matchScore: Math.max(70, score),
    matchReason: `${company.baseReason} Afinidad directa con ${skillList.slice(0, 3).join(", ") || primaryRole}.`,
    keySkills: skillList.length > 0 ? skillList : ["Desarrollo de Software", "Git", "Trabajo remoto"],
  }));
}

export async function POST(req: Request) {
  let targetRole = "";
  let skills = "";
  let location = "Toda Latinoamérica (Remoto)";
  let modality = "Remoto";
  let experience = "Junior / Trainee";
  let excludeNames: string[] = [];

  try {
    const body = (await req.json()) as UserProfile & { excludeNames?: string[] };
    targetRole = body.targetRole?.trim() || "";
    skills = body.skills?.trim() || "";
    location = body.location?.trim() || "Toda Latinoamérica (Remoto)";
    modality = body.preferredModality || "Remoto";
    experience = body.experienceLevel || "Junior / Trainee";
    excludeNames = Array.isArray(body.excludeNames) ? body.excludeNames : [];

    if (!targetRole || !skills) {
      return NextResponse.json(
        { error: "El rol objetivo y las habilidades son obligatorios." },
        { status: 400 }
      );
    }

    const apiKey = (process.env.GEMINI_API_KEY || "").trim();
    if (!apiKey) {
      return NextResponse.json({
        recommendations: buildFallbackRecommendations(targetRole, skills, experience, modality, location, excludeNames),
        source: "curated",
      });
    }

    const isVertexExpressKey = apiKey.startsWith("AQ.");
    const ai = isVertexExpressKey
      ? new GoogleGenAI({ vertexai: true, apiKey })
      : new GoogleGenAI({ apiKey });

    const modalityRule =
      modality === "Presencial"
        ? `La modalidad es estrictamente PRESENCIAL en ${location}. Prioriza empresas y estudios tech con oficina real en ${location}.`
        : modality === "Remoto"
        ? `Prioriza empresas remote-first, startups distribuidas y compañías globales que contraten remotamente desde ${location} o en todo el mundo.`
        : `Respeta la modalidad ${modality} y la región ${location}.`;

    const exclusionRule =
      excludeNames.length > 0
        ? `NO repitas ninguna de estas empresas ya mostradas: ${excludeNames.join(", ")}.`
        : "";

    const prompt = `Eres un motor global de descubrimiento de empresas tecnológicas, startups de nicho y product companies para postulación directa.
Recomienda 25 empresas REALES, variadas y poco obvias de todo el mundo donde este perfil encaje muy bien.

Perfil del candidato:
- Rol(es) objetivo: ${targetRole}
- Habilidades / Stack: ${skills}
- Nivel de experiencia: ${experience}
- Modalidad preferida: ${modality}
- Ubicación / Región: ${location}

Reglas estrictas:
1. ${modalityRule}
2. CANTIDAD Y DIVERSIDAD GLOBAL: Entrega 25 empresas reales mezclando startups de nicho, scaleups tecnológicas, empresas open-source, estudios especializados y compañías globales de Latinoamérica, Europa, Norteamérica, Asia y Oceanía.
3. ${exclusionRule}
4. En careersUrl coloca la URL oficial de su página de carreras/empleos (por ejemplo https://empresa.com/careers o https://empresa.com/jobs).
5. matchScore DEBE ser siempre un entero entre 70 y 97 (nunca menor a 70) y VARIADO/ESCALONADO entre las empresas (no repitas el mismo porcentaje en todas; asigna valores distintos según encaje real, por ejemplo 95, 92, 89, 86, 83, 79, 75, 72).
6. matchReason debe explicar en 1 o 2 frases claras en español qué hace la empresa (su nicho) y por qué encaja el perfil.
7. keySkills debe listar entre 3 y 5 habilidades o tecnologías clave alineadas al perfil.`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING },
              industry: { type: Type.STRING },
              roleTitle: { type: Type.STRING },
              modality: { type: Type.STRING },
              location: { type: Type.STRING },
              careersUrl: { type: Type.STRING },
              matchScore: { type: Type.INTEGER },
              matchReason: { type: Type.STRING },
              keySkills: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
            },
            required: [
              "name",
              "industry",
              "roleTitle",
              "modality",
              "location",
              "careersUrl",
              "matchScore",
              "matchReason",
              "keySkills",
            ],
          },
        },
      },
    });

    const rawList: CompanyRecommendation[] = JSON.parse(response.text || "[]");
    const excludedSet = new Set(excludeNames.map((n) => n.toLowerCase().trim()));
    const seen = new Set<string>();
    const recommendations: CompanyRecommendation[] = [];

    for (const item of rawList) {
      const cleanName = item.name?.trim();
      if (!cleanName) continue;
      const lower = cleanName.toLowerCase();
      if (excludedSet.has(lower) || seen.has(lower)) continue;
      seen.add(lower);

      recommendations.push({
        name: cleanName,
        industry: item.industry?.trim() || "Tecnología",
        roleTitle: item.roleTitle?.trim() || targetRole,
        modality: item.modality?.trim() || modality,
        location: item.location?.trim() || location,
        careersUrl: sanitizeCareersUrl(item.careersUrl, cleanName),
        matchScore: Math.max(70, Math.min(97, Number(item.matchScore) || 82)),
        matchReason:
          item.matchReason?.trim() ||
          "Empresa tecnológica alineada con las tecnologías y el rol buscado.",
        keySkills: Array.isArray(item.keySkills)
          ? item.keySkills.slice(0, 5).map((s) => String(s).trim()).filter(Boolean)
          : [],
      });
    }

    if (recommendations.length < 20) {
      const extra = buildFallbackRecommendations(
        targetRole,
        skills,
        experience,
        modality,
        location,
        [...excludeNames, ...recommendations.map((r) => r.name)]
      );
      recommendations.push(...extra.slice(0, 25 - recommendations.length));
    }

    return NextResponse.json({ recommendations });
  } catch (error) {
    console.error("Error en /api/discover (usando catálogo curado):", error);
    if (targetRole && skills) {
      return NextResponse.json({
        recommendations: buildFallbackRecommendations(
          targetRole,
          skills,
          experience,
          modality,
          location,
          excludeNames
        ),
        source: "curated-fallback",
      });
    }
    return NextResponse.json(
      { error: "No se pudieron generar las recomendaciones." },
      { status: 500 }
    );
  }
}
