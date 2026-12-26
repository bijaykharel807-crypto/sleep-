import React, { useState, useEffect } from 'react';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronRight,
  Copy,
  Menu,
  Terminal,
  X,
} from 'lucide-react';

// ============================================================
// Static Content Data (Matching Reference Screenshots)
// ============================================================

const HERO_TAGS = [
  'Open source',
  'C++20',
  'Fast native websites',
  'ORM module',
  'Schema-driven backend',
  'Dynamic API',
  'Vue / React / Angular',
  'OpenAPI',
];

const GENERATED_ROUTES = [
  {
    path: '/',
    label: 'SPA or landing page',
    commands: [
      './create_new_project.sh ../my_app',
      './create_new_project.sh ../my_react_app --with-dynamic-api-react',
    ],
  },
  {
    path: '/backend-admin',
    label: 'developer dashboard',
    commands: [
      './create_new_project.sh ../my_app --with-dynamic-api',
      'open http://localhost:8080/backend-admin',
    ],
  },
  {
    path: '/backend/schema-manager',
    label: 'schema workflow',
    commands: [
      'qornix schema validate ./schema/app.xml',
      'qornix schema plan ./schema/app.xml --diff',
    ],
  },
  {
    path: '/backend/query-builder',
    label: 'visual queries',
    commands: [
      'open http://localhost:8080/backend/query-builder',
      'curl "http://localhost:8080/api/dynamic/articles?limit=10"',
    ],
  },
  {
    path: '/api/dynamic/*',
    label: 'CRUD/query API',
    commands: [
      'curl -X GET http://localhost:8080/api/dynamic/articles',
      'curl -X POST http://localhost:8080/api/dynamic/articles -d \'{"title":"Hello"}\'',
    ],
  },
  {
    path: '/api/dynamic/openapi.json',
    label: 'OpenAPI',
    commands: [
      'curl http://localhost:8080/api/dynamic/openapi.json',
      'npx openapi-typescript http://localhost:8080/api/dynamic/openapi.json',
    ],
  },
  {
    path: 'demo.qornix.org',
    label: 'live demo',
    commands: [
      './create_new_project.sh ../qornix_demo_dynamic_api --with-dynamic-api',
      '# Live demo: https://demo.qornix.org/',
    ],
  },
];

const FEATURE_CARDS = [
  {
    glyph: 'O',
    title: 'Open-source framework',
    description:
      'Use, inspect, extend, and contribute to the Qornix Web source code on GitHub under the repository license.',
  },
  {
    glyph: 'W',
    title: 'Fast website projects',
    description:
      'Create a regular Qornix web application with one command when you need a fast native C++ website without Dynamic API.',
  },
  {
    glyph: 'S',
    title: 'Schema-driven backend',
    description:
      'Describe tables and fields in XML, validate the model, compare it with the database, review SQL, and apply controlled schema changes.',
  },
  {
    glyph: 'M',
    title: 'ORM and QueryBuilder',
    description:
      'Use Qornix ORM, schema metadata, and query-building tools to connect the data model with database-backed APIs.',
  },
  {
    glyph: 'A',
    title: 'C++20 async runtime',
    description:
      'Build native web applications with coroutine-based handlers, async middleware, route-level limits, request timeouts, and metrics.',
  },
  {
    glyph: 'D',
    title: 'Dynamic API',
    description:
      'Expose CRUD and query endpoints from schema metadata and provide OpenAPI output for frontend and integration tooling.',
  },
  {
    glyph: 'F',
    title: 'Full-stack templates',
    description:
      'Generate backend/admin, Vue, React, or Angular applications that share the same Qornix backend and deployment workflow.',
  },
];

const WORKFLOW_STEPS = [
  {
    number: '1',
    title: 'XML schema',
    summary: 'Define entities, typed columns, indexes, and relations in a single declarative XML contract.',
    snippet: `<schema name="blog">
  <table name="articles">
    <column name="id" type="bigint" primary="true" auto="true" />
    <column name="title" type="varchar(180)" nullable="false" />
    <column name="published" type="boolean" default="false" />
  </table>
</schema>`,
  },
  {
    number: '2',
    title: 'Validation',
    summary: 'Verify naming rules, column types, foreign key targets, and defaults before touching any database.',
    snippet: `$ ./qornix_cli schema validate schema/app.xml
Validating schema "blog"...
  tables: 1 (articles)
  columns: 3 verified
  errors: 0, warnings: 0`,
  },
  {
    number: '3',
    title: 'Diff',
    summary: 'Inspect the exact structural delta between your XML model and the live target database.',
    snippet: `$ ./qornix_cli schema diff schema/app.xml
+ create table articles (id, title, published)
+ add primary key pk_articles (id)
No destructive drops detected.`,
  },
  {
    number: '4',
    title: 'Plan',
    summary: 'Generate a deterministic, reviewable migration plan ready for CI checks and team approval.',
    snippet: `$ ./qornix_cli schema plan schema/app.xml
Plan ID: plan_2026_001
  step 1: CREATE TABLE articles
  step 2: REGISTER Dynamic API metadata
  risk level: safe (additive)`,
  },
  {
    number: '5',
    title: 'SQL preview',
    summary: 'Review exact engine-specific DDL statements before executing changes against your database.',
    snippet: `CREATE TABLE articles (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  title VARCHAR(180) NOT NULL,
  published BOOLEAN NOT NULL DEFAULT FALSE
);`,
  },
  {
    number: '6',
    title: 'Apply',
    summary: 'Execute the reviewed migration transactionally and refresh schema metadata automatically.',
    snippet: `$ ./qornix_cli schema apply schema/app.xml
Applying plan_2026_001...
  1 table created
  schema metadata cache refreshed
  status: applied`,
  },
  {
    number: '7',
    title: 'Dynamic API',
    summary: 'Serve full CRUD, filtering, pagination, and OpenAPI 3.1 metadata directly from the applied schema.',
    snippet: `GET    /api/dynamic/articles
POST   /api/dynamic/articles
PATCH  /api/dynamic/articles/{id}
DELETE /api/dynamic/articles/{id}
GET    /api/dynamic/openapi.json`,
  },
];

const TEMPLATES = [
  {
    id: 'basic',
    kicker: 'Basic website',
    title: 'Fast Qornix web application',
    description:
      'Create a lightweight native C++ web application with templates, static files, configuration, and deploy bundle support, without enabling Dynamic API.',
    flag: '',
    defaultDir: 'my_app',
    command: './create_new_project.sh ../my_app',
  },
  {
    id: 'dynamic-api',
    kicker: 'Backend/Admin',
    title: 'Dynamic API backend application',
    description:
      'Schema Manager, Query Builder, Table Browser, API Playground, OpenAPI, and backend/admin UI.',
    flag: '--with-dynamic-api',
    defaultDir: 'my_app',
    command: './create_new_project.sh ../my_app --with-dynamic-api',
  },
  {
    id: 'vue',
    kicker: 'Vue / Vite',
    title: 'Vue full-stack application',
    description:
      'Vue frontend served from the root path with Qornix backend tools and Dynamic API available under backend/API routes.',
    flag: '--with-dynamic-api-vue',
    defaultDir: 'my_vue_app',
    command: './create_new_project.sh ../my_vue_app --with-dynamic-api-vue',
  },
  {
    id: 'react',
    kicker: 'React / Vite',
    title: 'React full-stack application',
    description:
      'React SPA scaffold integrated with Qornix Dynamic API, OpenAPI, backend tools, and production build assets.',
    flag: '--with-dynamic-api-react',
    defaultDir: 'my_react_app',
    command: './create_new_project.sh ../my_react_app --with-dynamic-api-react',
  },
  {
    id: 'angular',
    kicker: 'Angular',
    title: 'Angular full-stack application',
    description:
      'Angular frontend scaffold backed by a native Qornix C++ backend and schema-driven Dynamic API.',
    flag: '--with-dynamic-api-angular',
    defaultDir: 'my_angular_app',
    command: './create_new_project.sh ../my_angular_app --with-dynamic-api-angular',
  },
];

const DEMO_CHECKS = [
  'Generated with the public Qornix project generator.',
  'Demonstrates the backend/admin Dynamic API application template.',
  'Useful for trying schema-driven CRUD/query APIs before creating your own app.',
];

const QUICK_START_CHECKS = [
  'Generated application lives outside the framework source tree.',
  'Basic websites can be created without Dynamic API when you only need a fast native C++ site.',
  'Dynamic API and OpenAPI are available for frontend development when enabled.',
  'A generated Dynamic API demo is available at demo.qornix.org.',
  'Frontend production build can be served by the Qornix backend.',
  'Deploy bundle contains binary, config, templates, static assets, and frontend build output.',
];

const DEMO_COMMAND = `./create_new_project.sh ../qornix_demo_dynamic_api --with-dynamic-api

# Live demo:
# https://demo.qornix.org/`;

const QUICK_START_COMMAND = `git clone https://github.com/hefrotbin/qornix_web.git
cd qornix_web
./create_new_project.sh ../my_app
# or: ./create_new_project.sh ../my_react_app --with-dynamic-api-react
cd ../my_react_app
mkdir -p build && cd build
cmake ..
cmake --build .
cd deploy/my_react_app
./my_react_app`;

const USE_CASES = [
  {
    title: 'Internal data platforms',
    description:
      'Build schema-driven admin systems, table browsers, data editors, and query tools with a native backend.',
  },
  {
    title: 'Dynamic CRUD/API backends',
    description:
      'Expose database-backed CRUD and query APIs from schema metadata instead of hand-writing every endpoint.',
  },
  {
    title: 'Full-stack C++ applications',
    description:
      'Serve Vue, React, or Angular frontends from a C++20 backend with OpenAPI and deploy bundle support.',
  },
  {
    title: 'High-concurrency services',
    description:
      'Use native C++ async handlers, route limits, timeouts, and benchmark-oriented runtime design.',
  },
  {
    title: 'Schema-first development',
    description:
      'Use XML schema as the source of truth for database planning, controlled apply, metadata, and API generation.',
  },
  {
    title: 'Backend prototypes',
    description:
      'Generate an application, apply a schema, inspect OpenAPI, and build a frontend against dynamic endpoints quickly.',
  },
];

const COMPARISON_ROWS = [
  {
    capability: 'Runtime',
    qornix: 'Native C++20 backend with async handlers and Boost-based networking.',
    typical: 'Often interpreted/runtime-heavy or assembled from multiple layers.',
  },
  {
    capability: 'Data model',
    qornix: 'XML schema with validation, diff, plan, SQL preview, and controlled apply workflow.',
    typical: 'Usually separate ORM models, migrations, admin tooling, and API code.',
  },
  {
    capability: 'API',
    qornix: 'Dynamic CRUD/query API and OpenAPI generated from schema metadata.',
    typical: 'CRUD endpoints are often written manually or generated with extra tooling.',
  },
  {
    capability: 'Frontend',
    qornix: 'Vue, React, Angular, and backend/admin project templates.',
    typical: 'Frontend scaffold is usually created and integrated separately.',
  },
  {
    capability: 'Deployment',
    qornix: 'Generated deploy bundle with binary, config, templates, static files, and frontend assets.',
    typical: 'Deployment structure depends on the project and infrastructure choices.',
  },
];

const FAQ_ITEMS = [
  {
    question: 'What is Qornix Web?',
    answer:
      'Qornix Web is an open-source C++20 web framework for building fast native websites, async backend services, and schema-driven full-stack applications with integrated ORM and Dynamic API tooling.',
  },
  {
    question: 'Is Qornix Web only a C++ HTTP server?',
    answer:
      'No. Beyond its coroutine-based HTTP runtime and middleware pipeline, Qornix Web combines an ORM module, XML schema migration workflow, Dynamic API generator, OpenAPI output, backend admin tools, and project generators.',
  },
  {
    question: 'Can I build a frontend application with Qornix Web?',
    answer:
      'Yes. Project templates generate ready-to-run Vue, React, or Angular SPA scaffolds integrated with the Qornix backend, API routes, and single deploy bundle.',
  },
  {
    question: 'Does Qornix Web generate OpenAPI?',
    answer:
      'Yes. Whenever Dynamic API is enabled, the framework publishes an OpenAPI schema at /api/dynamic/openapi.json derived directly from your applied XML table metadata.',
  },
  {
    question: 'Is Qornix Web open source?',
    answer:
      'Yes. You can clone, inspect, extend, and contribute to the Qornix Web repository on GitHub at github.com/hefrotbin/qornix_web under its repository license.',
  },
  {
    question: 'Does Qornix Web include ORM tooling?',
    answer:
      'Yes. It ships with Qornix ORM, schema metadata inspection, and QueryBuilder utilities so database models connect cleanly with typed handlers and dynamic endpoints.',
  },
  {
    question: 'How does Qornix Web handle database changes?',
    answer:
      'Changes follow an explicit seven-step workflow: edit XML schema, run validation, compute database diff, generate a plan, preview SQL statements, apply changes transactionally, and expose updated API routes.',
  },
  {
    question: 'Is there a live demo?',
    answer:
      'Yes. The standard Dynamic API template powers demo.qornix.org, showcasing Schema Manager, Query Builder, Table Browser, API Playground, and live OpenAPI inspection.',
  },
  {
    question: 'Can I create a simple website without Dynamic API?',
    answer:
      'Yes. Run ./create_new_project.sh ../my_app without extra flags to scaffold a lightweight native C++ site with templates, static assets, configuration, and deploy bundle support.',
  },
  {
    question: 'When should I use Qornix Web?',
    answer:
      'Use it when you want native C++20 performance, predictable resource usage, a single declarative schema driving both database changes and CRUD APIs, and unified full-stack deployment.',
  },
];

const DEMO_ENDPOINTS = [
  {
    id: 'articles',
    method: 'GET',
    path: '/api/dynamic/articles?limit=2',
    response: `{
  "table": "articles",
  "total": 2,
  "items": [
    {
      "id": 1,
      "title": "Schema-First APIs in C++20",
      "published": true
    },
    {
      "id": 2,
      "title": "Serving React SPA from Qornix",
      "published": true
    }
  ]
}`,
  },
  {
    id: 'openapi',
    method: 'GET',
    path: '/api/dynamic/openapi.json',
    response: `{
  "openapi": "3.1.0",
  "info": {
    "title": "Qornix Dynamic API",
    "version": "1.0.0"
  },
  "paths": {
    "/api/dynamic/articles": {
      "get": { "summary": "List articles" },
      "post": { "summary": "Create article" }
    }
  }
}`,
  },
  {
    id: 'schema',
    method: 'GET',
    path: '/backend/schema-manager',
    response: `{
  "schema": "blog",
  "validation": "passed",
  "tables": ["articles", "authors", "tags"],
  "pendingMigrations": 0,
  "dynamicApiEnabled": true
}`,
  },
];

// ============================================================
// Reusable UI Components (Single File Architecture)
// ============================================================

function QornixMark() {
  return (
    <span className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-gradient-to-br from-[#67e8f9] to-[#0ea5e9] text-[13px] font-extrabold text-[#04101a] shrink-0">
      Q
    </span>
  );
}

function CopyButton({ text, label = 'Copy', compact = false }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label={copied ? 'Copied to clipboard' : `Copy ${label}`}
      className={`inline-flex items-center gap-1.5 rounded-md border border-slate-700/80 bg-slate-900/90 text-slate-300 transition-colors hover:border-cyan-400/50 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 whitespace-nowrap shrink-0 cursor-pointer ${
        compact ? 'px-2 py-1 text-[11px]' : 'px-2.5 py-1 text-xs'
      }`}
    >
      {copied ? (
        <>
          <Check className="h-3.5 w-3.5 text-emerald-400" />
          <span className="text-emerald-300">Copied</span>
        </>
      ) : (
        <>
          <Copy className="h-3.5 w-3.5" />
          <span>{label}</span>
        </>
      )}
    </button>
  );
}

function TerminalWindow({ code, title = 'terminal', showCopy = true }) {
  return (
    <div className="overflow-hidden rounded-xl border border-slate-800/90 bg-[#070d19]">
      <div className="flex items-center justify-between border-b border-slate-800/80 bg-[#0a1222] px-4 py-2.5">
        <div className="flex items-center gap-1.5" aria-hidden="true">
          <span className="h-2.5 w-2.5 rounded-full bg-[#ef4444]/85" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#f59e0b]/85" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#22c55e]/85" />
        </div>
        <span className="text-[11px] font-mono text-slate-500">{title}</span>
        {showCopy ? <CopyButton text={code} label="Copy" compact /> : <span className="w-10" />}
      </div>
      <pre className="overflow-x-auto p-4 text-[12px] sm:text-[13px] leading-6 font-mono text-slate-200">
        <code>{code}</code>
      </pre>
    </div>
  );
}

// ============================================================
// Main Application Component
// ============================================================

export default function App() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeRouteIndex, setActiveRouteIndex] = useState(0);
  const [activeWorkflowIndex, setActiveWorkflowIndex] = useState(0);
  const [openFaqIndex, setOpenFaqIndex] = useState(0);

  // Interactive modals
  const [generatorOpen, setGeneratorOpen] = useState(false);
  const [selectedTemplateId, setSelectedTemplateId] = useState('react');
  const [projectDir, setProjectDir] = useState('my_react_app');

  const [demoModalOpen, setDemoModalOpen] = useState(false);
  const [activeDemoEndpoint, setActiveDemoEndpoint] = useState('articles');

  const [githubModalOpen, setGithubModalOpen] = useState(false);

  // Close modals on Escape key
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setGeneratorOpen(false);
        setDemoModalOpen(false);
        setGithubModalOpen(false);
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const activeRoute = GENERATED_ROUTES[activeRouteIndex];
  const activeStep = WORKFLOW_STEPS[activeWorkflowIndex];
  const activeTemplate = TEMPLATES.find((t) => t.id === selectedTemplateId) || TEMPLATES[0];
  const safeProjectName = (projectDir.trim() || activeTemplate.defaultDir).replace(/[^a-zA-Z0-9_-]/g, '_');
  const generatedCommand = activeTemplate.flag
    ? `./create_new_project.sh ../${safeProjectName} ${activeTemplate.flag}`
    : `./create_new_project.sh ../${safeProjectName}`;

  const currentEndpoint = DEMO_ENDPOINTS.find((ep) => ep.id === activeDemoEndpoint) || DEMO_ENDPOINTS[0];

  const navLinks = [
    { href: '#features', label: 'Features' },
    { href: '#workflow', label: 'Workflow' },
    { href: '#templates', label: 'Templates' },
    { href: '#demo', label: 'Demo' },
    { href: '#quick-start', label: 'Quick start' },
    { href: '#faq', label: 'FAQ' },
  ];

  const openGeneratorWithTemplate = (template) => {
    setSelectedTemplateId(template.id);
    setProjectDir(template.defaultDir);
    setGeneratorOpen(true);
  };

  return (
    <div className="min-h-screen bg-[#050a14] text-slate-200 selection:bg-cyan-400/25 selection:text-cyan-100">
      {/* Subtle Top Radial Glow */}
      <div
        className="pointer-events-none fixed inset-x-0 top-0 -z-10 h-[520px] bg-[radial-gradient(ellipse_60%_50%_at_50%_-10%,rgba(56,189,248,0.12),transparent_70%)]"
        aria-hidden="true"
      />

      {/* Header — Clean Single Row */}
      <header className="sticky top-0 z-40 border-b border-slate-800/70 bg-[#050a14]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1160px] items-center justify-between gap-8 px-6 py-3.5">
          {/* Zone 1: Brand Wordmark */}
          <a
            href="#top"
            className="inline-flex items-center gap-2.5 text-[15px] font-bold tracking-tight text-white whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 rounded-md"
          >
            <QornixMark />
            <span>Qornix Web</span>
          </a>

          {/* Zone 2: Navigation Links */}
          <nav
            aria-label="Primary"
            className="hidden md:flex items-center gap-6 text-[13px] font-medium text-slate-300"
          >
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="hover:text-white transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 rounded-sm"
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* Zone 3: Single Primary Action */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setGithubModalOpen(true)}
              className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#22d3ee] to-[#67e8f9] px-4 py-1.5 text-[13px] font-semibold text-[#04101a] transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>GitHub</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="inline-flex md:hidden h-9 w-9 items-center justify-center rounded-lg border border-slate-800 bg-slate-900/80 text-slate-200 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
            >
              {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="border-t border-slate-800/80 bg-[#070e1c] px-6 py-4 md:hidden">
            <div className="flex flex-col gap-3">
              {navLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-1.5 text-sm font-medium text-slate-300 hover:text-white"
                >
                  {link.label}
                </a>
              ))}
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setGithubModalOpen(true);
                }}
                className="mt-2 inline-flex items-center justify-center gap-1.5 rounded-full bg-gradient-to-r from-[#22d3ee] to-[#67e8f9] px-4 py-2 text-sm font-semibold text-[#04101a]"
              >
                <span>GitHub</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </header>

      <main id="top">
        {/* Hero Section */}
        <section className="mx-auto max-w-[1160px] px-6 pt-14 pb-20 lg:pt-20 lg:pb-24">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            {/* Hero Left Column */}
            <div className="lg:col-span-6">
              <p className="mb-5 text-[12px] font-medium leading-relaxed text-cyan-300/90">
                {HERO_TAGS.map((tag, idx) => (
                  <React.Fragment key={tag}>
                    <span>{tag}</span>
                    {idx < HERO_TAGS.length - 1 && (
                      <span className="mx-2 text-slate-600" aria-hidden="true">
                        ·
                      </span>
                    )}
                  </React.Fragment>
                ))}
              </p>

              <h1 className="text-[clamp(2.25rem,4.1vw,3.35rem)] font-bold leading-[1.08] tracking-[-0.025em] text-white [text-wrap:balance]">
                Qornix Web is an open-source C++20 web framework for fast sites and schema-driven full-stack apps.
              </h1>

              <p className="mt-6 max-w-[54ch] text-[15px] leading-[1.68] text-slate-400">
                Build fast native C++ websites, backend services, and full-stack applications. Start with a simple
                open-source web app, or use the ORM and XML schema workflow to create Dynamic API backends with
                schema validation, database diff/plan/apply, OpenAPI, Auth, and ready-to-run Vue, React, and Angular
                templates.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => setGeneratorOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#22d3ee] to-[#67e8f9] px-5 py-2.5 text-[13px] font-semibold text-[#04101a] transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Create a project</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setDemoModalOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-slate-700/80 bg-[#0c1526] px-5 py-2.5 text-[13px] font-semibold text-white transition-colors hover:border-slate-500 hover:bg-[#111c33] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  View live demo
                </button>
                <button
                  type="button"
                  onClick={() => setGithubModalOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-slate-700/80 bg-[#0c1526] px-5 py-2.5 text-[13px] font-semibold text-white transition-colors hover:border-slate-500 hover:bg-[#111c33] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  View on GitHub
                </button>
              </div>

              <p className="mt-6 max-w-[56ch] text-[11px] leading-[1.6] text-slate-500">
                Keywords: open-source C++ web framework, C++ web framework, C++20 web framework, C++ ORM, C++ backend
                ORM, fast C++ websites, native website backend, schema-driven API, dynamic CRUD API, XML schema
                database workflow, C++ backend framework, FastAPI alternative for native backends, Vue React Angular
                C++ backend.
              </p>
            </div>

            {/* Hero Right Column: Interactive Generated Application Panel */}
            <div className="lg:col-span-6 lg:pl-6">
              <div className="rounded-2xl border border-slate-800/90 bg-[#0b1220] p-5">
                <div className="mb-4 flex items-center justify-between gap-4 px-1">
                  <span className="text-[13px] font-semibold text-slate-200">Generated application</span>
                  <span className="text-[12px] font-medium text-emerald-400">ready</span>
                </div>

                <div className="space-y-2">
                  {GENERATED_ROUTES.map((route, idx) => {
                    const isSelected = idx === activeRouteIndex;
                    return (
                      <button
                        key={route.path}
                        type="button"
                        onClick={() => setActiveRouteIndex(idx)}
                        className={`flex w-full items-center justify-between gap-4 rounded-xl border px-4 py-2.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 cursor-pointer ${
                          isSelected
                            ? 'border-cyan-400/50 bg-[#0f1d33] text-white'
                            : 'border-slate-800/90 bg-[#070d19] text-slate-300 hover:border-slate-700 hover:text-white'
                        }`}
                      >
                        <code className="font-mono text-[12px] sm:text-[13px] truncate">{route.path}</code>
                        <span className="text-[11px] sm:text-[12px] text-slate-400 whitespace-nowrap shrink-0">
                          {route.label}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="mt-4">
                  <TerminalWindow
                    title={activeRoute.path}
                    code={activeRoute.commands.join('\n')}
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section id="features" className="mx-auto max-w-[1160px] px-6 py-20 border-t border-slate-800/60">
          <div className="max-w-3xl">
            <p className="text-[12px] font-semibold tracking-wide text-cyan-300">Why Qornix Web</p>
            <h2 className="mt-3 text-[clamp(1.75rem,3vw,2.5rem)] font-bold leading-[1.15] tracking-[-0.02em] text-white [text-wrap:balance]">
              Open-source C++20 runtime, ORM tooling, fast website templates, schema-first backend development, and
              full-stack project generators.
            </h2>
            <p className="mt-4 max-w-[60ch] text-[15px] leading-[1.65] text-slate-400">
              Qornix Web is designed for both simple fast websites and data-driven applications where the schema is
              the contract, the API can be generated from metadata, and the runtime should remain efficient under high
              concurrency.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURE_CARDS.map((card) => (
              <article
                key={card.title}
                className="flex flex-col rounded-2xl border border-slate-800/90 bg-[#0b1220] p-6 transition-colors hover:border-slate-700"
              >
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-[#67e8f9] to-[#0ea5e9] text-[13px] font-extrabold text-[#04101a]">
                  {card.glyph}
                </span>
                <h3 className="mt-5 text-[15px] font-bold text-white">{card.title}</h3>
                <p className="mt-2.5 text-[13px] leading-[1.6] text-slate-400">{card.description}</p>
              </article>
            ))}
          </div>
        </section>

        {/* Workflow Section */}
        <section id="workflow" className="mx-auto max-w-[1160px] px-6 py-20 border-t border-slate-800/60">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="text-[12px] font-semibold tracking-wide text-cyan-300">XML schema to running API</p>
              <h2 className="mt-3 text-[clamp(1.75rem,3vw,2.5rem)] font-bold leading-[1.15] tracking-[-0.02em] text-white [text-wrap:balance]">
                Use the schema as the source of truth.
              </h2>
              <p className="mt-4 text-[15px] leading-[1.65] text-slate-400">
                Instead of manually wiring every CRUD endpoint and migration, Qornix Web provides a schema workflow:
                validate the XML model, compute the database diff, generate a plan, preview SQL, apply changes, and
                serve Dynamic API endpoints.
              </p>
            </div>

            <div className="lg:col-span-7">
              <div className="rounded-2xl border border-slate-800/90 bg-[#0b1220] p-4">
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7">
                  {WORKFLOW_STEPS.map((step, idx) => {
                    const isActive = idx === activeWorkflowIndex;
                    return (
                      <button
                        key={step.number}
                        type="button"
                        onClick={() => setActiveWorkflowIndex(idx)}
                        className={`flex flex-col items-center justify-center rounded-xl border px-2 py-4 text-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 cursor-pointer ${
                          isActive
                            ? 'border-cyan-400/60 bg-[#0f1d33] text-white'
                            : 'border-slate-800/90 bg-[#070d19] text-slate-300 hover:border-slate-700 hover:text-white'
                        }`}
                      >
                        <span
                          className={`inline-flex h-7 w-7 items-center justify-center rounded-md text-[12px] font-bold tabular-nums ${
                            isActive
                              ? 'bg-gradient-to-br from-[#67e8f9] to-[#0ea5e9] text-[#04101a]'
                              : 'bg-cyan-500/15 text-cyan-300'
                          }`}
                        >
                          {step.number}
                        </span>
                        <span className="mt-2.5 text-[11px] font-semibold leading-tight">{step.title}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Selected Step Inspector */}
                <div className="mt-4 rounded-xl border border-slate-800/90 bg-[#070d19] p-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-[13px] font-semibold text-white">
                        {activeStep.number}. {activeStep.title}
                      </p>
                      <p className="mt-1 text-[12px] text-slate-400">{activeStep.summary}</p>
                    </div>
                    <CopyButton text={activeStep.snippet} label="Copy snippet" compact />
                  </div>
                  <pre className="mt-3 overflow-x-auto rounded-lg border border-slate-800/80 bg-[#050a14] p-3 text-[12px] leading-relaxed font-mono text-cyan-100/90">
                    <code>{activeStep.snippet}</code>
                  </pre>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Project Templates Section */}
        <section id="templates" className="mx-auto max-w-[1160px] px-6 py-20 border-t border-slate-800/60">
          <div className="max-w-3xl">
            <p className="text-[12px] font-semibold tracking-wide text-cyan-300">Project templates</p>
            <h2 className="mt-3 text-[clamp(1.75rem,3vw,2.5rem)] font-bold leading-[1.15] tracking-[-0.02em] text-white [text-wrap:balance]">
              Generate the application style you need.
            </h2>
            <p className="mt-4 max-w-[64ch] text-[15px] leading-[1.65] text-slate-400">
              Qornix Web project generators create separate application projects with backend code, configuration,
              static assets, templates, frontend scaffold, and deploy bundle support. Use the basic template for a
              fast website, or choose Dynamic API and full-stack templates when you need schema-driven CRUD/query APIs.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-2">
            {TEMPLATES.map((template) => (
              <article
                key={template.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-800/90 bg-[#0b1220] p-6 transition-colors hover:border-slate-700"
              >
                <div>
                  <div className="flex items-center justify-between gap-4">
                    <span className="text-[12px] font-semibold text-cyan-300">{template.kicker}</span>
                    <button
                      type="button"
                      onClick={() => openGeneratorWithTemplate(template)}
                      className="text-[12px] font-medium text-slate-400 hover:text-cyan-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Customize command →
                    </button>
                  </div>
                  <h3 className="mt-2.5 text-[18px] font-bold text-white">{template.title}</h3>
                  <p className="mt-2 text-[13px] leading-[1.6] text-slate-400">{template.description}</p>
                </div>

                <div className="mt-5 flex items-center justify-between gap-3 rounded-xl border border-slate-800/90 bg-[#060b16] px-4 py-3">
                  <code className="overflow-x-auto font-mono text-[12px] text-cyan-200 whitespace-nowrap">
                    {template.command}
                  </code>
                  <CopyButton text={template.command} label="Copy" compact />
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Live Demo Section */}
        <section id="demo" className="mx-auto max-w-[1160px] px-6 py-20 border-t border-slate-800/60">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <p className="text-[12px] font-semibold tracking-wide text-cyan-300">Live demo</p>
              <h2 className="mt-3 text-[clamp(1.75rem,3vw,2.5rem)] font-bold leading-[1.15] tracking-[-0.02em] text-white [text-wrap:balance]">
                Explore a generated Qornix Dynamic API application.
              </h2>
              <p className="mt-4 max-w-[56ch] text-[15px] leading-[1.65] text-slate-400">
                The live demo at demo.qornix.org is generated from the standard Dynamic API template. It shows what
                you get after creating a Qornix project with Schema Manager, Query Builder, Table Browser, API
                Playground, Dynamic API endpoints, and OpenAPI output.
              </p>

              <ul className="mt-6 space-y-3">
                {DEMO_CHECKS.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-[14px] text-slate-300">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => setDemoModalOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#22d3ee] to-[#67e8f9] px-5 py-2.5 text-[13px] font-semibold text-[#04101a] transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Open demo</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
                <a
                  href="#templates"
                  className="inline-flex items-center rounded-full border border-slate-700/80 bg-[#0c1526] px-5 py-2.5 text-[13px] font-semibold text-white transition-colors hover:border-slate-500 hover:bg-[#111c33] whitespace-nowrap shrink-0"
                >
                  View templates
                </a>
              </div>
            </div>

            <div className="lg:col-span-6">
              <TerminalWindow title="demo.qornix.org" code={DEMO_COMMAND} />
            </div>
          </div>
        </section>

        {/* Quick Start Section */}
        <section id="quick-start" className="mx-auto max-w-[1160px] px-6 py-20 border-t border-slate-800/60">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <p className="text-[12px] font-semibold tracking-wide text-cyan-300">Quick start</p>
              <h2 className="mt-3 text-[clamp(1.75rem,3vw,2.5rem)] font-bold leading-[1.15] tracking-[-0.02em] text-white [text-wrap:balance]">
                Create, build, run, and ship a Qornix app.
              </h2>
              <p className="mt-4 max-w-[56ch] text-[15px] leading-[1.65] text-slate-400">
                Start from the repository, generate an application, build it with CMake, and run the deployable
                backend with frontend/static assets and configuration included.
              </p>

              <ul className="mt-6 space-y-3">
                {QUICK_START_CHECKS.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-[14px] text-slate-300">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-6">
              <TerminalWindow title="cmake build & run" code={QUICK_START_COMMAND} />
            </div>
          </div>
        </section>

        {/* Use Cases Section */}
        <section className="mx-auto max-w-[1160px] px-6 py-20 border-t border-slate-800/60">
          <p className="text-[12px] font-semibold tracking-wide text-cyan-300">Use cases</p>
          <h2 className="mt-3 text-[clamp(1.75rem,3vw,2.5rem)] font-bold leading-[1.15] tracking-[-0.02em] text-white">
            Where Qornix Web fits best.
          </h2>

          <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {USE_CASES.map((item) => (
              <article
                key={item.title}
                className="rounded-2xl border border-slate-800/90 bg-[#0b1220] p-6 transition-colors hover:border-slate-700"
              >
                <h3 className="text-[16px] font-bold text-white">{item.title}</h3>
                <p className="mt-2.5 text-[13px] leading-[1.6] text-slate-400">{item.description}</p>
              </article>
            ))}
          </div>
        </section>

        {/* Positioning Comparison Table */}
        <section className="mx-auto max-w-[1160px] px-6 py-20 border-t border-slate-800/60">
          <div className="max-w-3xl">
            <p className="text-[12px] font-semibold tracking-wide text-cyan-300">Positioning</p>
            <h2 className="mt-3 text-[clamp(1.75rem,3vw,2.5rem)] font-bold leading-[1.15] tracking-[-0.02em] text-white [text-wrap:balance]">
              Qornix Web compared with traditional backend stacks.
            </h2>
            <p className="mt-4 text-[15px] leading-[1.65] text-slate-400">
              Qornix is not only an HTTP server. It combines a C++20 backend runtime, schema workflow, Dynamic API,
              frontend templates, and deployment structure.
            </p>
          </div>

          <div className="mt-10 overflow-x-auto rounded-2xl border border-slate-800/90 bg-[#0b1220]">
            <table className="w-full min-w-[680px] text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-800/90 bg-[#0e1729] text-[12px] font-semibold text-slate-300">
                  <th className="px-6 py-4 w-[18%]">Capability</th>
                  <th className="px-6 py-4 w-[41%]">Qornix Web</th>
                  <th className="px-6 py-4 w-[41%]">Typical web framework setup</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80 text-[13px] leading-[1.6]">
                {COMPARISON_ROWS.map((row) => (
                  <tr key={row.capability} className="hover:bg-slate-800/20 transition-colors">
                    <td className="px-6 py-4 font-semibold text-white align-top">{row.capability}</td>
                    <td className="px-6 py-4 text-slate-200 align-top">{row.qornix}</td>
                    <td className="px-6 py-4 text-slate-400 align-top">{row.typical}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* FAQ Section */}
        <section id="faq" className="mx-auto max-w-[1160px] px-6 py-20 border-t border-slate-800/60">
          <p className="text-[12px] font-semibold tracking-wide text-cyan-300">FAQ</p>
          <h2 className="mt-3 text-[clamp(1.75rem,3vw,2.5rem)] font-bold leading-[1.15] tracking-[-0.02em] text-white">
            Questions developers ask about Qornix Web.
          </h2>

          <div className="mt-10 space-y-3">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <div
                  key={item.question}
                  className="rounded-xl border border-slate-800/90 bg-[#0b1220] transition-colors hover:border-slate-700"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqIndex(isOpen ? -1 : idx)}
                    className="flex w-full items-center gap-3 px-5 py-4 text-left text-[14px] font-semibold text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 rounded-xl cursor-pointer"
                  >
                    <ChevronRight
                      className={`h-4 w-4 shrink-0 text-cyan-300 transition-transform duration-200 ${
                        isOpen ? 'rotate-90' : ''
                      }`}
                    />
                    <span>{item.question}</span>
                  </button>
                  {isOpen && (
                    <div className="px-12 pb-4 text-[13px] leading-[1.68] text-slate-400">
                      {item.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Bottom Cyan Gradient CTA Banner */}
        <section className="mx-auto max-w-[1160px] px-6 py-12 pb-20">
          <div className="rounded-3xl bg-gradient-to-r from-[#2ee6d6] via-[#38bdf8] to-[#7dd3fc] px-8 py-12 text-[#04101a] sm:px-12 sm:py-14">
            <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-center">
              <div className="max-w-2xl">
                <h2 className="text-[clamp(1.75rem,3vw,2.6rem)] font-bold leading-[1.1] tracking-[-0.025em] text-[#04101a]">
                  Start building with Qornix Web.
                </h2>
                <p className="mt-4 text-[14px] sm:text-[15px] leading-[1.65] text-[#062133]">
                  Create an open-source fast C++20 website with the basic template, try the generated Dynamic API
                  demo at demo.qornix.org, or build an ORM-backed schema-driven backend with Dynamic API, OpenAPI,
                  and Vue, React, or Angular frontend templates.
                </p>
                <div className="mt-6">
                  <button
                    type="button"
                    onClick={() => setGithubModalOpen(true)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#04101a] px-5 py-2.5 text-[13px] font-semibold text-white transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#04101a] cursor-pointer"
                  >
                    <span>Open GitHub</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <div className="shrink-0">
                <button
                  type="button"
                  onClick={() => setDemoModalOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#04101a] px-5 py-2.5 text-[13px] font-semibold text-white transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#04101a] whitespace-nowrap cursor-pointer"
                >
                  <span>Open demo</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-slate-800/70 bg-[#050a14]">
        <div className="mx-auto flex max-w-[1160px] flex-col items-start justify-between gap-4 px-6 py-8 text-[12px] text-slate-400 sm:flex-row sm:items-center">
          <p>
            Qornix Web — open-source C++20 web framework for fast sites and schema-driven full-stack apps.
          </p>
          <div className="flex flex-wrap items-center gap-5">
            <button
              type="button"
              onClick={() => setGithubModalOpen(true)}
              className="hover:text-white transition-colors cursor-pointer"
            >
              GitHub
            </button>
            <a href="#quick-start" className="hover:text-white transition-colors">
              Quick start
            </a>
            <a href="#templates" className="hover:text-white transition-colors">
              Templates
            </a>
            <a href="#demo" className="hover:text-white transition-colors">
              Demo
            </a>
            <a href="#faq" className="hover:text-white transition-colors">
              FAQ
            </a>
          </div>
        </div>
      </footer>

      {/* Interactive Project Generator Modal */}
      {generatorOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="generator-title"
          onClick={() => setGeneratorOpen(false)}
        >
          <div
            className="w-full max-w-xl rounded-2xl border border-slate-800 bg-[#0b1220] p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 id="generator-title" className="text-lg font-bold text-white">
                  Create a Qornix Web project
                </h3>
                <p className="mt-1 text-xs text-slate-400">
                  Choose a template and directory name to generate the exact CLI command.
                </p>
              </div>
              <button
                type="button"
                aria-label="Close project generator"
                onClick={() => setGeneratorOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5">
              <label className="block text-xs font-semibold text-slate-300">Project template</label>
              <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                {TEMPLATES.map((tpl) => {
                  const active = tpl.id === selectedTemplateId;
                  return (
                    <button
                      key={tpl.id}
                      type="button"
                      onClick={() => {
                        setSelectedTemplateId(tpl.id);
                        setProjectDir(tpl.defaultDir);
                      }}
                      className={`rounded-xl border px-3.5 py-2.5 text-left transition-colors cursor-pointer ${
                        active
                          ? 'border-cyan-400/60 bg-[#0f1d33] text-white'
                          : 'border-slate-800 bg-[#070d19] text-slate-300 hover:border-slate-700'
                      }`}
                    >
                      <div className="text-[11px] font-semibold text-cyan-300">{tpl.kicker}</div>
                      <div className="text-xs font-semibold mt-0.5">{tpl.title}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-5">
              <label htmlFor="project-dir-input" className="block text-xs font-semibold text-slate-300">
                Project folder name
              </label>
              <input
                id="project-dir-input"
                type="text"
                value={projectDir}
                onChange={(e) => setProjectDir(e.target.value)}
                placeholder="my_app"
                className="mt-2 w-full rounded-lg border border-slate-700 bg-[#070d19] px-3.5 py-2.5 text-sm font-mono text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/30"
              />
            </div>

            <div className="mt-5">
              <TerminalWindow title="generator command" code={generatedCommand} />
            </div>
          </div>
        </div>
      )}

      {/* Interactive Live Demo Preview Modal */}
      {demoModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="demo-modal-title"
          onClick={() => setDemoModalOpen(false)}
        >
          <div
            className="w-full max-w-2xl rounded-2xl border border-slate-800 bg-[#0b1220] p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 id="demo-modal-title" className="text-lg font-bold text-white">
                  Dynamic API Demo Explorer
                </h3>
                <p className="mt-1 text-xs text-slate-400">
                  Preview sample responses matching the demo.qornix.org Dynamic API template.
                </p>
              </div>
              <button
                type="button"
                aria-label="Close demo preview"
                onClick={() => setDemoModalOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 flex flex-wrap gap-2">
              {DEMO_ENDPOINTS.map((ep) => {
                const active = ep.id === activeDemoEndpoint;
                return (
                  <button
                    key={ep.id}
                    type="button"
                    onClick={() => setActiveDemoEndpoint(ep.id)}
                    className={`rounded-lg border px-3 py-1.5 font-mono text-xs transition-colors cursor-pointer ${
                      active
                        ? 'border-cyan-400/60 bg-[#0f1d33] text-cyan-200'
                        : 'border-slate-800 bg-[#070d19] text-slate-400 hover:text-white'
                    }`}
                  >
                    {ep.method} {ep.path}
                  </button>
                );
              })}
            </div>

            <div className="mt-4">
              <TerminalWindow
                title={`${currentEndpoint.method} ${currentEndpoint.path}`}
                code={currentEndpoint.response}
              />
            </div>

            <div className="mt-5 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setDemoModalOpen(false)}
                className="rounded-full border border-slate-700 bg-[#0c1526] px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  setDemoModalOpen(false);
                  setGeneratorOpen(true);
                }}
                className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#22d3ee] to-[#67e8f9] px-4 py-2 text-xs font-semibold text-[#04101a] cursor-pointer"
              >
                <span>Generate this template</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* GitHub Repository Dialog */}
      {githubModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="github-modal-title"
          onClick={() => setGithubModalOpen(false)}
        >
          <div
            className="w-full max-w-lg rounded-2xl border border-slate-800 bg-[#0b1220] p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-2.5">
                <Terminal className="h-5 w-5 text-cyan-300" />
                <h3 id="github-modal-title" className="text-lg font-bold text-white">
                  hefrotbin/qornix_web
                </h3>
              </div>
              <button
                type="button"
                aria-label="Close repository dialog"
                onClick={() => setGithubModalOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="mt-3 text-xs leading-relaxed text-slate-400">
              Clone the open-source C++20 repository locally and generate your first website or Dynamic API project.
            </p>

            <div className="mt-4">
              <TerminalWindow
                title="git clone"
                code={`git clone https://github.com/hefrotbin/qornix_web.git\ncd qornix_web`}
              />
            </div>

            <div className="mt-5 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setGithubModalOpen(false)}
                className="rounded-full border border-slate-700 bg-[#0c1526] px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
