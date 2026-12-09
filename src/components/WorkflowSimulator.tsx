import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  Cpu,
  Database,
  FileInput,
  FileOutput,
  Pause,
  Play,
  RotateCcw,
  ShieldCheck,
  StepBack,
  StepForward,
  Wrench,
} from 'lucide-react';
import type { RepoFile, WorkflowNodeKind } from '../types';
import { MarkdownRenderer } from './MarkdownRenderer';

interface WorkflowSimulatorProps {
  file: RepoFile;
}

const NODE_KIND_META: Record<
  WorkflowNodeKind,
  { label: string; icon: React.ComponentType<{ className?: string }> }
> = {
  input: { label: 'Input', icon: FileInput },
  context: { label: 'Context', icon: Database },
  model: { label: 'Model', icon: Cpu },
  tool: { label: 'Tool', icon: Wrench },
  gate: { label: 'Gate', icon: ShieldCheck },
  output: { label: 'Output', icon: FileOutput },
};

export function WorkflowSimulator({ file }: WorkflowSimulatorProps) {
  const scenario = file.scenario;
  const [stepIndex, setStepIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [simulateFailure, setSimulateFailure] = useState(false);
  const [showGuide, setShowGuide] = useState(false);

  // Reset simulation cleanly whenever user switches scenario
  useEffect(() => {
    setStepIndex(0);
    setIsPlaying(false);
    setSimulateFailure(false);
  }, [file.id]);

  // Step-by-step auto playback
  useEffect(() => {
    if (!isPlaying || !scenario) return;
    const maxStep = simulateFailure
      ? scenario.failureSimulation.triggerStepIndex
      : scenario.steps.length - 1;

    if (stepIndex >= maxStep) {
      setIsPlaying(false);
      return;
    }

    const timer = window.setTimeout(() => {
      setStepIndex((prev) => Math.min(prev + 1, maxStep));
    }, 1900);

    return () => window.clearTimeout(timer);
  }, [isPlaying, stepIndex, simulateFailure, scenario]);

  if (!scenario) return null;

  const activeStep = scenario.steps[stepIndex] || scenario.steps[0];
  const failure = scenario.failureSimulation;
  const isFailureTriggered = simulateFailure && stepIndex >= failure.triggerStepIndex;
  const maxReachableIndex = simulateFailure
    ? failure.triggerStepIndex
    : scenario.steps.length - 1;

  const tokenRatio = Math.min(
    100,
    Math.round((activeStep.contextTokens / scenario.contextBudgetMax) * 100)
  );

  const handleToggleFailure = (enableFailure: boolean) => {
    setSimulateFailure(enableFailure);
    setIsPlaying(false);
    if (enableFailure) {
      setStepIndex(failure.triggerStepIndex);
    } else {
      setStepIndex(0);
    }
  };

  const handlePlayToggle = () => {
    if (isPlaying) {
      setIsPlaying(false);
      return;
    }
    if (stepIndex >= maxReachableIndex) {
      setStepIndex(0);
    }
    setIsPlaying(true);
  };

  return (
    <section
      aria-label="Interactive workflow simulation"
      className="rounded-xl border border-slate-200 bg-white"
    >
      {/* Simulator Top Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 px-6 py-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
            <span className="font-medium text-[#0369A1]">{scenario.pattern}</span>
            <span aria-hidden="true">·</span>
            <span>{file.difficulty}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono">{file.path}</span>
          </div>
          <h2 className="mt-1 font-display text-xl font-semibold tracking-tight text-slate-900 sm:text-2xl">
            {file.title}
          </h2>
        </div>

        {/* Mode Selector (Functional Segmented Buttons) */}
        <div className="flex items-center gap-3 shrink-0">
          <div
            role="group"
            aria-label="Simulation path mode"
            className="inline-flex items-center rounded-lg bg-slate-100 p-1"
          >
            <button
              type="button"
              onClick={() => handleToggleFailure(false)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7] ${
                !simulateFailure
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Normal Path
            </button>
            <button
              type="button"
              onClick={() => handleToggleFailure(true)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7] ${
                simulateFailure
                  ? 'bg-white text-[#B45309] shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Simulate Edge Case
            </button>
          </div>
        </div>
      </div>

      {/* Two-Zone Sandbox Body: Left Interactive Stage (65%) + Right Concept Deck (35%) */}
      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* LEFT STAGE: Interactive Diagram & Playback Controls */}
        <div className="flex flex-col justify-between border-b border-slate-200 p-6 lg:col-span-7 lg:border-b-0 lg:border-r xl:col-span-8">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4">
              <p className="text-sm text-slate-600">
                Click any architectural stage below or step through the flow to inspect context and guardrails.
              </p>
              <div className="inline-flex items-center gap-1.5 text-xs font-medium tabular-nums">
                {isFailureTriggered ? (
                  <>
                    <AlertTriangle className="h-3.5 w-3.5 text-[#D97706]" aria-hidden="true" />
                    <span className="text-[#B45309]">Fallback Intercepted</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="h-3.5 w-3.5 text-[#059669]" aria-hidden="true" />
                    <span className="text-[#047857]">Nominal Flow</span>
                  </>
                )}
              </div>
            </div>

            {/* Interactive Flow Stage Canvas */}
            <div className="rounded-lg border border-slate-200/90 bg-[#F8FAFC] p-5">
              <div className="space-y-3">
                {scenario.steps.map((step, idx) => {
                  const KindIcon = NODE_KIND_META[step.kind].icon;
                  const kindLabel = NODE_KIND_META[step.kind].label;
                  const isActive = idx === stepIndex;
                  const isCompleted = idx < stepIndex;
                  const isBlockedByFailure =
                    simulateFailure && idx > failure.triggerStepIndex;
                  const isTriggerNode =
                    simulateFailure && idx === failure.triggerStepIndex;

                  return (
                    <div key={step.id}>
                      <button
                        type="button"
                        disabled={isBlockedByFailure}
                        onClick={() => {
                          setIsPlaying(false);
                          setStepIndex(idx);
                        }}
                        className={`group flex w-full items-center justify-between gap-4 rounded-lg border px-4 py-3 text-left transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7] ${
                          isTriggerNode && isActive
                            ? 'border-[#D97706] bg-amber-50/70'
                            : isActive
                            ? 'border-[#0284C7] bg-white shadow-xs'
                            : isBlockedByFailure
                            ? 'cursor-not-allowed border-slate-200/70 bg-slate-100/60 opacity-55'
                            : isCompleted
                            ? 'border-slate-200 bg-white hover:border-slate-300'
                            : 'border-slate-200/80 bg-white/75 hover:border-slate-300 hover:bg-white'
                        }`}
                      >
                        <div className="flex min-w-0 items-center gap-3.5">
                          <div
                            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-md border text-xs font-mono font-medium transition-colors ${
                              isTriggerNode && isActive
                                ? 'border-[#D97706] bg-[#D97706] text-white'
                                : isActive
                                ? 'border-[#0284C7] bg-[#0284C7] text-white'
                                : isCompleted
                                ? 'border-emerald-200 bg-emerald-50 text-[#059669]'
                                : 'border-slate-200 bg-slate-50 text-slate-600'
                            }`}
                          >
                            <KindIcon className="h-4 w-4" aria-hidden="true" />
                          </div>

                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                              <span className="font-mono tabular-nums">0{idx + 1}</span>
                              <span aria-hidden="true">·</span>
                              <span>{kindLabel}</span>
                              {isTriggerNode && (
                                <>
                                  <span aria-hidden="true">·</span>
                                  <span className="font-medium text-[#B45309]">
                                    Edge Case Trigger
                                  </span>
                                </>
                              )}
                              {isBlockedByFailure && (
                                <>
                                  <span aria-hidden="true">·</span>
                                  <span>Bypassed by Guardrail</span>
                                </>
                              )}
                            </div>
                            <div className="mt-0.5 flex flex-wrap items-baseline gap-x-2">
                              <span className="font-semibold text-slate-900">
                                {step.label}
                              </span>
                              <span className="text-sm text-slate-600 truncate">
                                {step.shortRole}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="hidden shrink-0 text-right font-mono text-xs tabular-nums text-slate-500 sm:block">
                          {isBlockedByFailure
                            ? 'Skipped'
                            : `${step.contextTokens.toLocaleString()} tok`}
                        </div>
                      </button>

                      {/* Directional Connector Line */}
                      {idx < scenario.steps.length - 1 && (
                        <div className="ml-8 flex items-center gap-2 py-1 text-slate-300">
                          <div
                            className={`h-4 w-px transition-colors ${
                              isCompleted && !isBlockedByFailure
                                ? 'bg-[#0284C7]'
                                : 'bg-slate-200'
                            }`}
                          />
                          {isActive && !isFailureTriggered && (
                            <span className="text-[11px] font-mono text-[#0369A1]">
                              passes structured payload
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Failure Recovery Branch Visualization */}
              {isFailureTriggered && (
                <div className="mt-5 rounded-lg border border-amber-300 bg-amber-50/60 p-4">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#92400E]">
                    <AlertTriangle className="h-4 w-4 shrink-0 text-[#D97706]" aria-hidden="true" />
                    <span>Fallback Path Activated: {failure.title}</span>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-slate-700">
                    <strong className="font-semibold text-slate-900">What happened:</strong>{' '}
                    {failure.whatGoesWrong}
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-slate-700">
                    <strong className="font-semibold text-slate-900">How the architecture recovers:</strong>{' '}
                    {failure.fallbackBehavior}
                  </p>
                  <div className="mt-3 rounded-md border border-amber-200/80 bg-white px-3.5 py-2.5 font-mono text-xs leading-relaxed text-slate-800">
                    {failure.recoveredOutput}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Playback Controls Footer */}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-4">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handlePlayToggle}
                className="inline-flex items-center gap-2 rounded-lg bg-[#0F172A] px-4 py-2 text-xs font-medium text-white whitespace-nowrap shrink-0 transition-colors hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7]"
              >
                {isPlaying ? (
                  <>
                    <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Pause</span>
                  </>
                ) : (
                  <>
                    <Play className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Play Walkthrough</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsPlaying(false);
                  setStepIndex((prev) => Math.max(0, prev - 1));
                }}
                disabled={stepIndex === 0}
                aria-label="Previous step"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7]"
              >
                <StepBack className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsPlaying(false);
                  setStepIndex((prev) => Math.min(maxReachableIndex, prev + 1));
                }}
                disabled={stepIndex >= maxReachableIndex}
                aria-label="Next step"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7]"
              >
                <StepForward className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsPlaying(false);
                  setStepIndex(0);
                }}
                aria-label="Reset walkthrough"
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 whitespace-nowrap shrink-0 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7]"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Reset</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500">
              <span className="font-mono tabular-nums">
                Step {stepIndex + 1} of {maxReachableIndex + 1}
              </span>
              <button
                type="button"
                onClick={() => setShowGuide((prev) => !prev)}
                className="inline-flex items-center gap-1.5 font-medium text-[#0369A1] whitespace-nowrap shrink-0 hover:underline"
              >
                <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{showGuide ? 'Hide Written Guide' : 'Read Written Guide'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* RIGHT DECK: Plain-English Step Breakdown & Context Budget */}
        <div className="flex flex-col justify-between bg-[#F8FAFC]/50 p-6 lg:col-span-5 xl:col-span-4">
          <div className="space-y-6">
            <div>
              <div className="text-xs font-medium text-[#0369A1]">
                Step {stepIndex + 1} · {activeStep.architectConcept}
              </div>
              <h3 className="mt-1 font-display text-lg font-semibold text-slate-900">
                {activeStep.label}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-700">
                {activeStep.plainEnglish}
              </p>
            </div>

            {/* Context Window Budget Meter */}
            <div className="border-t border-slate-200 pt-5">
              <div className="flex items-baseline justify-between text-xs">
                <span className="font-medium text-slate-700">
                  Illustrative Context Budget
                </span>
                <span className="font-mono tabular-nums text-slate-600">
                  {activeStep.contextTokens.toLocaleString()} /{' '}
                  {scenario.contextBudgetMax.toLocaleString()} tokens ({tokenRatio}%)
                </span>
              </div>
              <div
                className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-200"
                role="progressbar"
                aria-valuenow={tokenRatio}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label="Context window usage percentage"
              >
                <div
                  className={`h-full rounded-full transition-all duration-200 ${
                    tokenRatio > 80 ? 'bg-[#D97706]' : 'bg-[#0284C7]'
                  }`}
                  style={{ width: `${tokenRatio}%` }}
                />
              </div>
              <p className="mt-2 text-xs text-slate-500">
                Keeping working context lean prevents noise and improves instruction adherence.
              </p>
            </div>

            {/* Data In / Out */}
            <div className="space-y-3 border-t border-slate-200 pt-5 text-sm">
              <div>
                <div className="text-xs font-semibold text-slate-500">Enters This Step</div>
                <p className="mt-1 font-mono text-xs leading-relaxed text-slate-800">
                  {activeStep.contextIn}
                </p>
              </div>
              <div>
                <div className="text-xs font-semibold text-slate-500">Passed Forward</div>
                <p className="mt-1 font-mono text-xs leading-relaxed text-slate-800">
                  {activeStep.contextOut}
                </p>
              </div>
            </div>

            {/* Guardrail */}
            <div className="border-t border-slate-200 pt-5">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-900">
                <ShieldCheck className="h-4 w-4 text-[#059669]" aria-hidden="true" />
                <span>Guardrail Built Into This Step</span>
              </div>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                {activeStep.guardrailNote}
              </p>
            </div>
          </div>

          {/* Architectural Comparison Footer */}
          <div className="mt-6 space-y-3 border-t border-slate-200 pt-5 text-xs leading-relaxed">
            <div>
              <span className="font-semibold text-slate-900">Why this pattern: </span>
              <span className="text-slate-600">{scenario.whyThisPattern}</span>
            </div>
            <div>
              <span className="font-semibold text-slate-900">Beginner pitfall avoided: </span>
              <span className="text-slate-600">{scenario.avoidPitfall}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Expandable Full Written Breakdown */}
      {showGuide && (
        <div className="border-t border-slate-200 bg-white px-6 py-7 sm:px-8">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <span className="font-mono text-xs text-slate-500">{file.path}</span>
            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="text-xs font-medium text-slate-600 hover:text-slate-900"
            >
              Collapse Guide
            </button>
          </div>
          <MarkdownRenderer content={file.content} />
        </div>
      )}
    </section>
  );
}
