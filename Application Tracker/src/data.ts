import type { Application } from './types';

function makeId() {
  return Math.random().toString(36).slice(2, 11);
}

// Google S2 favicon service — reliable, no API key, returns PNG at requested size
function logo(domain: string) {
  return `https://www.google.com/s2/favicons?domain=${domain}&sz=128`;
}

const now = new Date().toISOString();

export const SEED_DATA: Application[] = [
  {
    id: makeId(), school: 'Example University', schoolLogo: logo('example.edu'),
    program: 'MS Computer Science', country: 'US', tier: 'A', ladder: '主申',
    language: '待确认', budget: 10,
    notes: 'Sanitized example record.',
    status: '规划中', deadline: '', updatedAt: now, events: [],
  }
];
