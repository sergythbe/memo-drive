import { Scenario } from '../models/driving.model';
import { BASICS } from './basics';
import { SITUATIONS } from './situations';

export interface ScenarioGroup {
  name: string;
  scenarios: readonly Scenario[];
}

export const SCENARIO_GROUPS: readonly ScenarioGroup[] = [
  { name: 'Les bases', scenarios: BASICS },
  { name: 'Situations', scenarios: SITUATIONS },
];

export const SCENARIOS: readonly Scenario[] = SCENARIO_GROUPS.flatMap((g) => g.scenarios);
