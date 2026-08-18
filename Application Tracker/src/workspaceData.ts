import type { Application, Country, Ladder, Status } from './types';
import schoolsData from '../../data/schools.json';

function logo(domain: string) {
  return `https://www.google.com/s2/favicons?domain=${domain}&sz=128`;
}

const DOMAIN_MAP: Record<string, string> = {
  'Cornell University': 'cornell.edu',
  'Cornell Tech': 'tech.cornell.edu',
  'Carnegie Mellon University': 'cmu.edu',
  'Georgia Institute of Technology': 'gatech.edu',
  'University of California, Berkeley': 'berkeley.edu',
  'University of Pennsylvania': 'upenn.edu',
  'Northwestern University': 'northwestern.edu',
  'Columbia University': 'columbia.edu',
  'Brown University': 'brown.edu',
  'Yale University': 'yale.edu',
  'University of Illinois Urbana-Champaign': 'illinois.edu',
  'University of Michigan': 'umich.edu',
  'University of Chicago': 'uchicago.edu',
  'University of Oxford': 'ox.ac.uk',
  'University of Cambridge': 'cam.ac.uk',
  'Imperial College London': 'imperial.ac.uk',
  'University College London': 'ucl.ac.uk',
  'London School of Economics and Political Science': 'lse.ac.uk',
  'NYU Abu Dhabi': 'nyuad.nyu.edu',
  'National University of Singapore': 'nus.edu.sg',
};

const LADDER_MAP: Record<string, Ladder> = {
  rush: '冲刺',
  main: '主申',
  safe: '保底',
  independent: '主申',
  global_safe: '保底',
};

const STATUS_MAP: Record<string, Status> = {
  planning: '规划中',
  preparing: '材料准备',
  submitted: '已提交',
  waitlist: 'Waitlist',
  admitted: '已录取',
  rejected: '已拒绝',
};

interface WorkspaceProgram {
  id: string;
  school: string;
  program: string;
  country: Country;
  tier: Application['tier'];
  ladder: string;
  status: string;
  estimatedBudgetUsdTenThousands: number;
  claudeV7Note?: string;
  notes?: string;
  planningDeadline?: string;
  planningLanguageNote?: string;
  updatedAt?: string;
  events?: Application['events'];
}

export const WORKSPACE_APPLICATIONS: Application[] = (schoolsData.programs as WorkspaceProgram[]).map(program => ({
  id: program.id,
  school: program.school,
  schoolLogo: DOMAIN_MAP[program.school] ? logo(DOMAIN_MAP[program.school]) : '',
  program: program.program,
  country: program.country,
  tier: program.tier,
  ladder: LADDER_MAP[program.ladder] ?? '主申',
  status: STATUS_MAP[program.status] ?? '规划中',
  deadline: program.planningDeadline ?? '',
  language: program.planningLanguageNote ?? '待官网核实',
  budget: Number(program.estimatedBudgetUsdTenThousands ?? 0),
  notes: program.notes ?? program.claudeV7Note ?? '',
  updatedAt: program.updatedAt ?? new Date().toISOString(),
  events: program.events ?? [],
}));
