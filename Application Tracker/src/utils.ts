const LOGO_COLORS = [
  '#3B82F6', '#10B981', '#8B5CF6', '#F59E0B',
  '#EC4899', '#14B8A6', '#EF4444', '#6366F1',
];

export function hashColor(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = (hash * 31 + name.charCodeAt(i)) & 0x7fffffff;
  }
  return LOGO_COLORS[hash % LOGO_COLORS.length];
}

export function getInitials(name: string): string {
  const words = name.split(/\s+/).filter(Boolean);
  if (words.length >= 2) return (words[0][0] + words[1][0]).toUpperCase();
  return name.slice(0, 2).toUpperCase();
}

// Google S2 favicon — reliable, no API key needed, returns PNG at requested size
function googleLogo(domain: string) {
  return `https://www.google.com/s2/favicons?domain=${domain}&sz=128`;
}

const DOMAIN_MAP: Record<string, string> = {
  'cornell university': 'cornell.edu',
  'cornell tech': 'tech.cornell.edu',
  'yale university': 'yale.edu',
  'uc berkeley': 'berkeley.edu',
  'university of california berkeley': 'berkeley.edu',
  'carnegie mellon university': 'cmu.edu',
  'columbia university': 'columbia.edu',
  'university of michigan': 'umich.edu',
  'university of oxford': 'ox.ac.uk',
  'university of cambridge': 'cam.ac.uk',
  'imperial college london': 'imperial.ac.uk',
  'nyu abu dhabi': 'nyuad.nyu.edu',
  'new york university': 'nyu.edu',
  'national university of singapore': 'nus.edu.sg',
  'mit': 'mit.edu',
  'stanford university': 'stanford.edu',
  'harvard university': 'harvard.edu',
  'princeton university': 'princeton.edu',
  'university of pennsylvania': 'upenn.edu',
  'johns hopkins university': 'jhu.edu',
  'duke university': 'duke.edu',
  'northwestern university': 'northwestern.edu',
  'university of chicago': 'uchicago.edu',
  'nyu': 'nyu.edu',
  'ucsd': 'ucsd.edu',
  'ucla': 'ucla.edu',
};

export function guessLogoUrl(schoolName: string): string {
  // strip Chinese characters before lookup
  const key = schoolName.replace(/[一-鿿＀-￯]+/g, '').toLowerCase().trim();
  const domain = DOMAIN_MAP[key];
  if (domain) return googleLogo(domain);
  const words = key.split(/\s+/).filter(w => !['of', 'the', 'and', 'university', 'college', 'tech'].includes(w));
  const slug = words[0] ?? key.replace(/\s+/g, '');
  return googleLogo(`${slug}.edu`);
}

export function exportJSON(data: unknown, filename: string) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
