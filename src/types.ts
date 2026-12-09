export type RepoFolder = 'root' | 'scenarios' | 'templates' | 'notes';

export type DifficultyLevel = 'Beginner' | 'Intermediate' | 'Foundations Exam';

export type WorkflowNodeKind =
  | 'input'
  | 'context'
  | 'model'
  | 'tool'
  | 'gate'
  | 'output';

export interface WorkflowStep {
  id: string;
  label: string;
  shortRole: string;
  kind: WorkflowNodeKind;
  plainEnglish: string;
  contextIn: string;
  contextOut: string;
  contextTokens: number;
  architectConcept: string;
  guardrailNote: string;
}

export interface FailureSimulation {
  title: string;
  triggerStepIndex: number;
  whatGoesWrong: string;
  fallbackBehavior: string;
  recoveredOutput: string;
}

export interface ScenarioMetadata {
  pattern: string;
  contextBudgetMax: number;
  whyThisPattern: string;
  avoidPitfall: string;
  steps: WorkflowStep[];
  failureSimulation: FailureSimulation;
}

export interface RepoFile {
  id: string;
  path: string;
  folder: RepoFolder;
  title: string;
  summary: string;
  difficulty: DifficultyLevel;
  readMinutes: number;
  topics: string[];
  content: string;
  scenario?: ScenarioMetadata;
}

export type ActiveSection = 'scenarios' | 'templates' | 'notes' | 'roadmap';
