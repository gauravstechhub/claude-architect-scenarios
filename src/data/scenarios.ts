import { SCENARIOS_PART_1 } from './scenariosPart1';
import { SCENARIOS_PART_2 } from './scenariosPart2';
import { SCENARIOS_PART_3 } from './scenariosPart3';
import { SCENARIOS_PART_4 } from './scenariosPart4';
import { SCENARIOS_PART_5 } from './scenariosPart5';
import { SCENARIOS_PART_6 } from './scenariosPart6';
import type { RepoFile } from '../types';

export const SCENARIO_FILES: RepoFile[] = [
  ...SCENARIOS_PART_1,
  ...SCENARIOS_PART_2,
  ...SCENARIOS_PART_3,
  ...SCENARIOS_PART_4,
  ...SCENARIOS_PART_5,
  ...SCENARIOS_PART_6,
];
