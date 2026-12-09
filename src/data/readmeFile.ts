import readmeMd from '../../README.md?raw';
import type { RepoFile } from '../types';

export const README_FILE: RepoFile = {
  id: 'root-readme',
  path: 'README.md',
  folder: 'root',
  title: 'README.md (Repository Home)',
  summary:
    'Overview, index tables, and recommended learning path for gauravstechhub/claude-architect-scenarios.',
  difficulty: 'Beginner',
  readMinutes: 3,
  topics: ['Repository Index', 'Getting Started', 'Learning Path'],
  content: readmeMd,
};
