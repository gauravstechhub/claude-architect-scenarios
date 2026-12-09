import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Check,
  ChevronRight,
  Copy,
  Layers,
  Menu,
  Search,
  X,
} from 'lucide-react';
import { README_FILE } from './data/readmeFile';
import { SCENARIO_FILES } from './data/scenarios';
import { NOTE_FILES, TEMPLATE_FILES } from './data/templatesAndNotes';
import { MarkdownRenderer } from './components/MarkdownRenderer';
import { WorkflowSimulator } from './components/WorkflowSimulator';
import type { ActiveSection, DifficultyLevel, RepoFile } from './types';
import { copyTextToClipboard } from './utils/clipboard';

const HERO_IMAGE_PATH =
  '/src/assets/images/hero_agentic_architecture_1796786462372.jpg';

export default function App() {
  const [activeSection, setActiveSection] = useState<ActiveSection>('scenarios');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [heroImageError, setHeroImageError] = useState(false);

  const [difficultyFilter, setDifficultyFilter] = useState<'All' | DifficultyLevel>('All');
  const [scenarioQuery, setScenarioQuery] = useState('');
  const [selectedScenarioId, setSelectedScenarioId] = useState<string>(
    SCENARIO_FILES[0].id
  );
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>(
    TEMPLATE_FILES[0].id
  );
  const [selectedNoteId, setSelectedNoteId] = useState<string>(NOTE_FILES[0].id);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filteredScenarios = useMemo(() => {
    const q = scenarioQuery.trim().toLowerCase();
    return SCENARIO_FILES.filter((f) => {
      if (difficultyFilter !== 'All' && f.difficulty !== difficultyFilter) {
        return false;
      }
      if (!q) return true;
      return (
        f.title.toLowerCase().includes(q) ||
        f.summary.toLowerCase().includes(q) ||
        (f.scenario?.pattern.toLowerCase().includes(q) ?? false) ||
        f.topics.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [difficultyFilter, scenarioQuery]);

  const activeScenario = useMemo(
    () =>
      SCENARIO_FILES.find((f) => f.id === selectedScenarioId) || SCENARIO_FILES[0],
    [selectedScenarioId]
  );

  const activeTemplate = useMemo(
    () =>
      TEMPLATE_FILES.find((f) => f.id === selectedTemplateId) || TEMPLATE_FILES[0],
    [selectedTemplateId]
  );

  const activeNote = useMemo(
    () => NOTE_FILES.find((f) => f.id === selectedNoteId) || NOTE_FILES[0],
    [selectedNoteId]
  );

  const totalGuidesCount =
    SCENARIO_FILES.length + TEMPLATE_FILES.length + NOTE_FILES.length;

  const handleCopyFile = async (file: RepoFile) => {
    const ok = await copyTextToClipboard(file.content);
    if (ok) {
      setCopiedId(file.id);
      setTimeout(() => setCopiedId(null), 1800);
    }
  };

  const navItems: { id: ActiveSection; label: string }[] = [
    { id: 'scenarios', label: 'Scenarios' },
    { id: 'templates', label: 'Templates' },
    { id: 'notes', label: 'Notes' },
    { id: 'roadmap', label: 'Learning Path' },
  ];

  const switchSection = (section: ActiveSection) => {
    setActiveSection(section);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const jumpToWorkflows = () => {
    setActiveSection('scenarios');
    setMobileMenuOpen(false);
    window.setTimeout(() => {
      document
        .getElementById('workflow-simulator')
        ?.scrollIntoView({ behavior: 'smooth' });
    }, 60);
  };

  const openGuideInApp = (file: RepoFile) => {
    if (file.folder === 'scenarios') {
      setSelectedScenarioId(file.id);
      jumpToWorkflows();
    } else if (file.folder === 'templates') {
      setSelectedTemplateId(file.id);
      switchSection('templates');
    } else if (file.folder === 'notes') {
      setSelectedNoteId(file.id);
      switchSection('notes');
    }
  };

  const navigateByRepoPath = (href: string) => {
    const normalized = href.replace(/^\.\//, '');
    const allFiles = [...SCENARIO_FILES, ...TEMPLATE_FILES, ...NOTE_FILES];
    const match = allFiles.find((f) => f.path === normalized);
    if (match) {
      openGuideInApp(match);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] flex flex-col">
      {/* STRICT 3-ZONE TOP BAR CONTRACT */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-xs">
        <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-8 px-6 py-3.5">
          {/* Zone 1: Single text element wordmark */}
          <button
            type="button"
            onClick={() => switchSection('scenarios')}
            className="font-display text-lg font-semibold tracking-tight text-slate-900 whitespace-nowrap shrink-0 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7]"
          >
            Claude Architect Scenarios
          </button>

          {/* Zone 2: 4 clean single-line nav links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium"
          >
            {navItems.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => switchSection(item.id)}
                  className={`relative py-1 whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7] ${
                    isActive
                      ? 'text-[#0369A1]'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 -bottom-[15px] h-0.5 bg-[#0284C7]"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary in-app action */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={jumpToWorkflows}
              className="hidden sm:inline-flex items-center gap-2 rounded-lg bg-[#0284C7] px-4 py-2 text-xs font-medium text-white whitespace-nowrap shrink-0 transition-colors hover:bg-[#0369A1] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7]"
            >
              <span>Explore Workflows</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-slate-700 md:hidden"
            >
              {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Panel */}
        {mobileMenuOpen && (
          <div className="border-t border-slate-200 bg-white px-6 py-4 md:hidden">
            <div className="flex flex-col gap-2">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => switchSection(item.id)}
                  className={`rounded-lg px-3 py-2.5 text-left text-sm font-medium ${
                    activeSection === item.id
                      ? 'bg-[#0284C7]/10 text-[#0369A1]'
                      : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {item.label}
                </button>
              ))}
              <button
                type="button"
                onClick={jumpToWorkflows}
                className="mt-2 inline-flex items-center justify-center gap-2 rounded-lg bg-[#0284C7] px-4 py-2.5 text-sm font-medium text-white"
              >
                <span>Explore Workflows</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}
      </header>

      {/* MAIN CONTENT VIEWPORT */}
      <main className="mx-auto w-full max-w-[1280px] flex-1 px-6 py-8 sm:py-10">
        {/* ==================== SCENARIOS VIEW ==================== */}
        {activeSection === 'scenarios' && (
          <div className="space-y-12">
            {/* Hero 2-Column Split (items-stretch for balanced geometry) */}
            <section className="space-y-8">
              <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
                <div className="flex flex-col justify-between lg:col-span-7">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span className="font-medium text-slate-700">
                        Claude Architect Foundations
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>Plain-English Guides &amp; Interactive Workflows</span>
                    </div>

                    <h1
                      className="mt-3 max-w-2xl font-display text-3xl font-semibold tracking-tight text-slate-900 sm:text-5xl sm:leading-[1.12]"
                      style={{ textWrap: 'balance' }}
                    >
                      Practical AI architecture scenarios, explained in plain English.
                    </h1>

                    <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-600">
                      Explore step-by-step agentic workflow breakdowns built for beginners,
                      non-coders, and certification learners. Walk through context boundaries,
                      tool safety gates, and real-world edge cases interactively before writing
                      a single line of code.
                    </p>
                  </div>

                  <div className="mt-7 flex flex-wrap items-center gap-3">
                    <a
                      href="#workflow-simulator"
                      className="inline-flex items-center gap-2 rounded-lg bg-[#0F172A] px-5 py-2.5 text-sm font-medium text-white whitespace-nowrap shrink-0 transition-colors hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7]"
                    >
                      <span>Step Through Workflows</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </a>

                    <button
                      type="button"
                      onClick={() => switchSection('roadmap')}
                      className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-medium text-slate-800 whitespace-nowrap shrink-0 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7]"
                    >
                      <BookOpen className="h-4 w-4 text-[#0369A1]" aria-hidden="true" />
                      <span>Follow Learning Path</span>
                    </button>
                  </div>
                </div>

                {/* Right Hero Visual Frame with Zero-Broken-Image Fallback */}
                <div className="lg:col-span-5">
                  <div className="relative h-64 w-full overflow-hidden rounded-xl border border-slate-200 bg-white lg:h-full lg:min-h-[280px]">
                    {!heroImageError ? (
                      <img
                        src={HERO_IMAGE_PATH}
                        alt="Minimalist architectural blueprint showing interlocking modular workflow blocks connected by cobalt flow lines"
                        referrerPolicy="no-referrer"
                        onError={() => setHeroImageError(true)}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-slate-100 via-white to-sky-50 p-6 text-center">
                        <Layers className="h-10 w-10 text-[#0284C7]" aria-hidden="true" />
                        <p className="mt-3 font-display text-base font-semibold text-slate-900">
                          Modular Agentic Architecture Blueprints
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          /scenarios · /templates · /notes
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Full-Width 4-Column Curriculum Overview Strip */}
              <div className="grid grid-cols-2 gap-6 border-y border-slate-200 py-5 lg:grid-cols-4">
                <button
                  type="button"
                  onClick={() => {
                    const el = document.getElementById('scenario-catalog');
                    el?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="text-left group focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7]"
                >
                  <div className="font-mono text-2xl font-semibold tabular-nums text-slate-900 group-hover:text-[#0369A1] transition-colors">
                    {SCENARIO_FILES.length}
                  </div>
                  <div className="mt-0.5 text-sm font-medium text-slate-900">
                    Real-World Scenarios
                  </div>
                  <div className="mt-0.5 font-mono text-xs text-slate-500">/scenarios/*.md</div>
                </button>

                <button
                  type="button"
                  onClick={() => switchSection('templates')}
                  className="text-left group focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7]"
                >
                  <div className="font-mono text-2xl font-semibold tabular-nums text-slate-900 group-hover:text-[#0369A1] transition-colors">
                    {TEMPLATE_FILES.length}
                  </div>
                  <div className="mt-0.5 text-sm font-medium text-slate-900">
                    Reusable Templates
                  </div>
                  <div className="mt-0.5 font-mono text-xs text-slate-500">/templates/*.md</div>
                </button>

                <button
                  type="button"
                  onClick={() => switchSection('notes')}
                  className="text-left group focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7]"
                >
                  <div className="font-mono text-2xl font-semibold tabular-nums text-slate-900 group-hover:text-[#0369A1] transition-colors">
                    {NOTE_FILES.length}
                  </div>
                  <div className="mt-0.5 text-sm font-medium text-slate-900">
                    Architecture Notes
                  </div>
                  <div className="mt-0.5 font-mono text-xs text-slate-500">/notes/*.md</div>
                </button>

                <button
                  type="button"
                  onClick={() => switchSection('roadmap')}
                  className="text-left group focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7]"
                >
                  <div className="font-mono text-2xl font-semibold tabular-nums text-slate-900 group-hover:text-[#0369A1] transition-colors">
                    {totalGuidesCount}
                  </div>
                  <div className="mt-0.5 text-sm font-medium text-slate-900">
                    Complete Study Guides
                  </div>
                  <div className="mt-0.5 font-mono text-xs text-slate-500">
                    Step-by-step learning path
                  </div>
                </button>
              </div>
            </section>

            {/* Scenario Selector Catalog */}
            <section id="scenario-catalog" className="space-y-5">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <h2 className="font-display text-2xl font-semibold tracking-tight text-slate-900">
                    Practical Scenarios Catalog
                  </h2>
                  <p className="mt-1 text-sm text-slate-600">
                    Select any everyday AI app scenario to inspect its interactive workflow diagram and plain-English breakdown.
                  </p>
                </div>

                {/* Search + Interactive Difficulty Filter Tabs */}
                <div className="flex flex-wrap items-center gap-3">
                  <div className="relative">
                    <Search
                      className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
                      aria-hidden="true"
                    />
                    <input
                      type="search"
                      value={scenarioQuery}
                      onChange={(e) => setScenarioQuery(e.target.value)}
                      placeholder="Search 50 scenarios, patterns..."
                      aria-label="Search scenarios"
                      className="w-60 rounded-lg border border-slate-200 bg-white py-1.5 pl-8 pr-3 text-xs text-slate-800 placeholder:text-slate-400 focus:border-[#0284C7] focus:outline-none"
                    />
                  </div>

                  <div
                    role="group"
                    aria-label="Filter scenarios by difficulty"
                    className="inline-flex flex-wrap items-center gap-1 rounded-lg bg-slate-200/70 p-1"
                  >
                    {(['All', 'Beginner', 'Intermediate', 'Foundations Exam'] as const).map(
                      (level) => (
                        <button
                          key={level}
                          type="button"
                          onClick={() => setDifficultyFilter(level)}
                          className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7] ${
                            difficultyFilter === level
                              ? 'bg-white text-slate-900 shadow-xs'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          {level}
                        </button>
                      )
                    )}
                  </div>
                </div>
              </div>

              {(difficultyFilter !== 'All' || scenarioQuery.trim() !== '') && (
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span>
                    Showing <strong className="text-slate-800">{filteredScenarios.length}</strong> of{' '}
                    {SCENARIO_FILES.length} scenarios
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setDifficultyFilter('All');
                      setScenarioQuery('');
                    }}
                    className="font-medium text-[#0369A1] hover:underline"
                  >
                    Clear filters
                  </button>
                </div>
              )}

              {filteredScenarios.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center">
                  <p className="text-sm font-medium text-slate-800">
                    No scenarios matched &ldquo;{scenarioQuery}&rdquo;.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setDifficultyFilter('All');
                      setScenarioQuery('');
                    }}
                    className="mt-3 rounded-lg bg-[#0284C7] px-3.5 py-1.5 text-xs font-medium text-white hover:bg-[#0369A1]"
                  >
                    Show all {SCENARIO_FILES.length} scenarios
                  </button>
                </div>
              ) : (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                {filteredScenarios.map((file) => {
                  const isSelected = activeScenario?.id === file.id;

                  return (
                    <button
                      key={file.id}
                      type="button"
                      onClick={() => setSelectedScenarioId(file.id)}
                      className={`flex flex-col justify-between rounded-xl border p-5 text-left transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7] ${
                        isSelected
                          ? 'border-[#0284C7] bg-white shadow-xs'
                          : 'border-slate-200 bg-white hover:border-slate-300'
                      }`}
                    >
                      <div>
                        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                          <span className="font-medium text-[#0369A1]">
                            {file.scenario?.pattern || file.topics[0]}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{file.difficulty}</span>
                        </div>

                        <h3 className="mt-2 font-display text-lg font-semibold text-slate-900">
                          {file.title}
                        </h3>

                        <p className="mt-2 text-sm leading-relaxed text-slate-600">
                          {file.summary}
                        </p>
                      </div>

                      <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3 text-xs">
                        <span className="font-mono text-slate-500 truncate max-w-[70%]">
                          {file.path.replace('scenarios/', '')}
                        </span>
                        <span
                          className={`font-medium whitespace-nowrap shrink-0 ${
                            isSelected ? 'text-[#0369A1]' : 'text-slate-600'
                          }`}
                        >
                          {isSelected ? 'Inspecting below' : 'Load diagram'}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
              )}
            </section>

            {/* Interactive Agentic Workflow Simulator */}
            <div id="workflow-simulator" className="scroll-mt-24">
              {activeScenario && activeScenario.scenario && (
                <WorkflowSimulator file={activeScenario} />
              )}
            </div>
          </div>
        )}

        {/* ==================== TEMPLATES VIEW ==================== */}
        {activeSection === 'templates' && (
          <div className="space-y-8">
            <div className="border-b border-slate-200 pb-6">
              <div className="font-mono text-xs text-[#0369A1]">/templates</div>
              <h1 className="mt-1 font-display text-3xl font-semibold tracking-tight text-slate-900">
                Reusable System Prompt &amp; Workflow Templates
              </h1>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">
                Copy-and-fill Markdown blueprints that beginners and aspiring AI builders can
                adapt before writing a single line of code.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
              <div className="space-y-3 lg:col-span-4">
                {TEMPLATE_FILES.map((file) => {
                  const isSelected = activeTemplate?.id === file.id;
                  return (
                    <button
                      key={file.id}
                      type="button"
                      onClick={() => setSelectedTemplateId(file.id)}
                      className={`w-full rounded-xl border p-4 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7] ${
                        isSelected
                          ? 'border-[#0284C7] bg-white shadow-xs'
                          : 'border-slate-200 bg-white hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center gap-2 text-xs text-slate-500">
                        <span>{file.difficulty}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{file.readMinutes} min</span>
                      </div>
                      <div className="mt-1 font-display text-base font-semibold text-slate-900">
                        {file.title}
                      </div>
                      <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                        {file.summary}
                      </p>
                    </button>
                  );
                })}
              </div>

              <div className="rounded-xl border border-slate-200 bg-white lg:col-span-8">
                {activeTemplate && (
                  <>
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-6 py-4">
                      <span className="font-mono text-xs font-medium text-slate-700">
                        {activeTemplate.path}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCopyFile(activeTemplate)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 whitespace-nowrap shrink-0 hover:bg-slate-50"
                      >
                        {copiedId === activeTemplate.id ? (
                          <Check className="h-3.5 w-3.5 text-[#059669]" aria-hidden="true" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                        <span>
                          {copiedId === activeTemplate.id ? 'Copied' : 'Copy Markdown'}
                        </span>
                      </button>
                    </div>
                    <div className="p-6 sm:p-8">
                      <MarkdownRenderer content={activeTemplate.content} />
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ==================== ARCHITECTURE NOTES VIEW ==================== */}
        {activeSection === 'notes' && (
          <div className="space-y-8">
            <div className="border-b border-slate-200 pb-6">
              <div className="font-mono text-xs text-[#0369A1]">/notes</div>
              <h1 className="mt-1 font-display text-3xl font-semibold tracking-tight text-slate-900">
                Plain-English Architectural Guides &amp; Study Notes
              </h1>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">
                Core takeaways on context management, safe tool design, error handling, and
                choosing workflows over autonomous agents—aligned with Claude Architect Foundations.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
              <div className="space-y-3 lg:col-span-4">
                {NOTE_FILES.map((file) => {
                  const isSelected = activeNote?.id === file.id;
                  return (
                    <button
                      key={file.id}
                      type="button"
                      onClick={() => setSelectedNoteId(file.id)}
                      className={`w-full rounded-xl border p-4 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7] ${
                        isSelected
                          ? 'border-[#0284C7] bg-white shadow-xs'
                          : 'border-slate-200 bg-white hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center gap-2 text-xs text-slate-500">
                        <span>{file.difficulty}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{file.readMinutes} min read</span>
                      </div>
                      <div className="mt-1 font-display text-base font-semibold text-slate-900">
                        {file.title}
                      </div>
                      <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                        {file.summary}
                      </p>
                    </button>
                  );
                })}
              </div>

              <div className="rounded-xl border border-slate-200 bg-white lg:col-span-8">
                {activeNote && (
                  <>
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-6 py-4">
                      <div className="flex items-center gap-2 font-mono text-xs font-medium text-slate-700">
                        <BookOpen className="h-3.5 w-3.5 text-[#0369A1]" aria-hidden="true" />
                        <span>{activeNote.path}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleCopyFile(activeNote)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 whitespace-nowrap shrink-0 hover:bg-slate-50"
                      >
                        {copiedId === activeNote.id ? (
                          <Check className="h-3.5 w-3.5 text-[#059669]" aria-hidden="true" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                        <span>
                          {copiedId === activeNote.id ? 'Copied' : 'Copy Markdown'}
                        </span>
                      </button>
                    </div>
                    <div className="p-6 sm:p-8">
                      <MarkdownRenderer content={activeNote.content} />
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ==================== LEARNING PATH & GUIDE INDEX VIEW ==================== */}
        {activeSection === 'roadmap' && (
          <div className="space-y-8">
            <div className="border-b border-slate-200 pb-6">
              <div className="font-mono text-xs text-[#0369A1]">README.md</div>
              <h1 className="mt-1 font-display text-3xl font-semibold tracking-tight text-slate-900">
                Learning Path &amp; Guide Index
              </h1>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">
                Follow the suggested study order below or jump straight into any scenario,
                template, or architectural note.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
              {/* README Rendered View */}
              <div className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8 lg:col-span-8">
                <MarkdownRenderer
                  content={README_FILE.content}
                  onNavigatePath={navigateByRepoPath}
                />
              </div>

              {/* In-App Quick Jump Directory */}
              <aside className="space-y-6 lg:col-span-4">
                <div className="rounded-xl border border-slate-200 bg-white p-6">
                  <h2 className="font-display text-base font-semibold text-slate-900">
                    Jump to Any Guide
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">
                    Select any section below to open it directly in the interactive reader.
                  </p>

                  <div className="mt-5 space-y-5">
                    {[
                      { label: '/scenarios', items: SCENARIO_FILES },
                      { label: '/templates', items: TEMPLATE_FILES },
                      { label: '/notes', items: NOTE_FILES },
                    ].map((group) => (
                      <div key={group.label}>
                        <div className="font-mono text-xs font-semibold text-slate-500">
                          {group.label}
                        </div>
                        <ul className="mt-2 divide-y divide-slate-100 border-t border-slate-100">
                          {group.items.map((item) => (
                            <li key={item.id}>
                              <button
                                type="button"
                                onClick={() => openGuideInApp(item)}
                                className="flex w-full items-center justify-between gap-2 py-2.5 text-left text-xs text-slate-700 transition-colors hover:text-[#0369A1]"
                              >
                                <span className="truncate font-medium">{item.title}</span>
                                <ChevronRight
                                  className="h-3.5 w-3.5 shrink-0 text-slate-400"
                                  aria-hidden="true"
                                />
                              </button>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>
              </aside>
            </div>
          </div>
        )}
      </main>

      {/* QUIET FOOTER */}
      <footer className="mt-16 border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-4 px-6 py-6 text-xs text-slate-500">
          <div>
            Maintained by{' '}
            <span className="font-medium text-slate-800">
              Gaurav (@gauravstechhub)
            </span>{' '}
            · Claude Architect Foundations: Practical Scenarios
          </div>
          <div className="flex flex-wrap items-center gap-5">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => switchSection(item.id)}
                className="font-medium text-slate-600 hover:text-[#0369A1]"
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
}
