import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const appRoot = resolve(__dirname, '..');
const workspaceRoot = resolve(appRoot, '..');
const dataDir = resolve(workspaceRoot, 'data');
const dbPath = resolve(dataDir, 'application-season.sqlite');
const schoolsJsonPath = resolve(dataDir, 'schools.json');
const PORT = Number(process.env.API_PORT ?? 4173);

const ladderToUi = {
  rush: '冲刺',
  main: '主申',
  safe: '保底',
  independent: '主申',
  global_safe: '保底',
};

const ladderFromUi = {
  '冲刺+': 'rush',
  '冲刺': 'rush',
  '主申+': 'main',
  '主申': 'main',
  '保底': 'safe',
};

const statusToUi = {
  planning: '规划中',
  preparing: '材料准备',
  submitted: '已提交',
  waitlist: 'Waitlist',
  admitted: '已录取',
  rejected: '已拒绝',
};

const statusFromUi = {
  '规划中': 'planning',
  '材料准备': 'preparing',
  '已提交': 'submitted',
  Waitlist: 'waitlist',
  '已录取': 'admitted',
  '已拒绝': 'rejected',
};

const domains = {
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

function logo(domain) {
  return `https://www.google.com/s2/favicons?domain=${domain}&sz=128`;
}

function sqlEscape(value) {
  if (value === null || value === undefined) return 'NULL';
  return `'${String(value).replaceAll("'", "''")}'`;
}

function runSql(sql) {
  const result = spawn('/usr/bin/sqlite3', [dbPath], { stdio: ['pipe', 'pipe', 'pipe'] });
  let stdout = '';
  let stderr = '';
  result.stdout.on('data', chunk => { stdout += chunk; });
  result.stderr.on('data', chunk => { stderr += chunk; });
  result.stdin.end(sql);
  return new Promise((resolvePromise, reject) => {
    result.on('close', code => {
      if (code === 0) resolvePromise(stdout);
      else reject(new Error(stderr || `sqlite3 exited with code ${code}`));
    });
  });
}

async function allJson(sql) {
  const output = await runSql(`.mode json\n${sql}`);
  return output.trim() ? JSON.parse(output) : [];
}

async function initDb() {
  mkdirSync(dataDir, { recursive: true });
  await runSql(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS programs (
      id TEXT PRIMARY KEY,
      school TEXT NOT NULL,
      program TEXT NOT NULL,
      country TEXT NOT NULL,
      region TEXT,
      tier TEXT NOT NULL,
      ladder TEXT NOT NULL,
      status TEXT NOT NULL,
      estimated_budget_usd_ten_thousands REAL,
      primary_area TEXT,
      keep_in_main_pool INTEGER NOT NULL DEFAULT 1,
      planning_deadline TEXT,
      planning_language_note TEXT,
      notes TEXT,
      claude_v7_note TEXT,
      events_json TEXT NOT NULL DEFAULT '[]',
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS requirements (
      program_id TEXT PRIMARY KEY,
      verification_status TEXT NOT NULL DEFAULT 'pending_confirmation',
      fields_json TEXT NOT NULL DEFAULT '{}',
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS sources (
      id TEXT PRIMARY KEY,
      program_id TEXT,
      source_type TEXT NOT NULL,
      url TEXT NOT NULL,
      page_type TEXT,
      used_for_json TEXT NOT NULL DEFAULT '[]',
      accessed_at TEXT,
      notes TEXT
    );

    CREATE TABLE IF NOT EXISTS tasks (
      program_id TEXT PRIMARY KEY,
      status TEXT NOT NULL DEFAULT 'not_started',
      tasks_json TEXT NOT NULL DEFAULT '[]',
      updated_at TEXT NOT NULL
    );
  `);

  const countRows = await allJson('SELECT COUNT(*) AS count FROM programs;');
  if ((countRows[0]?.count ?? 0) === 0 && existsSync(schoolsJsonPath)) {
    const schools = JSON.parse(readFileSync(schoolsJsonPath, 'utf8'));
    for (const program of schools.programs) {
      await upsertProgramFromWorkspace(program);
    }
  }
}

async function upsertProgramFromWorkspace(program) {
  const now = new Date().toISOString();
  await runSql(`
    INSERT INTO programs (
      id, school, program, country, region, tier, ladder, status,
      estimated_budget_usd_ten_thousands, primary_area, keep_in_main_pool,
      planning_deadline, planning_language_note, notes, claude_v7_note,
      events_json, updated_at
    ) VALUES (
      ${sqlEscape(program.id)},
      ${sqlEscape(program.school)},
      ${sqlEscape(program.program)},
      ${sqlEscape(program.country)},
      ${sqlEscape(program.region ?? program.country)},
      ${sqlEscape(program.tier)},
      ${sqlEscape(program.ladder)},
      ${sqlEscape(program.status ?? 'planning')},
      ${Number(program.estimatedBudgetUsdTenThousands ?? 0)},
      ${sqlEscape(program.primaryArea ?? '')},
      ${program.keepInMainPool === false ? 0 : 1},
      ${sqlEscape(program.planningDeadline ?? '')},
      ${sqlEscape(program.planningLanguageNote ?? '')},
      ${sqlEscape(program.notes ?? '')},
      ${sqlEscape(program.claudeV7Note ?? '')},
      ${sqlEscape(JSON.stringify(program.events ?? []))},
      ${sqlEscape(program.updatedAt ?? now)}
    )
    ON CONFLICT(id) DO UPDATE SET
      school=excluded.school,
      program=excluded.program,
      country=excluded.country,
      region=excluded.region,
      tier=excluded.tier,
      ladder=excluded.ladder,
      status=excluded.status,
      estimated_budget_usd_ten_thousands=excluded.estimated_budget_usd_ten_thousands,
      primary_area=excluded.primary_area,
      keep_in_main_pool=excluded.keep_in_main_pool,
      planning_deadline=excluded.planning_deadline,
      planning_language_note=excluded.planning_language_note,
      notes=excluded.notes,
      claude_v7_note=excluded.claude_v7_note,
      events_json=excluded.events_json,
      updated_at=excluded.updated_at;

    INSERT INTO requirements (program_id, verification_status, fields_json, updated_at)
    VALUES (${sqlEscape(program.id)}, 'pending_confirmation', '{}', ${sqlEscape(now)})
    ON CONFLICT(program_id) DO NOTHING;

    INSERT INTO tasks (program_id, status, tasks_json, updated_at)
    VALUES (${sqlEscape(program.id)}, 'not_started', ${sqlEscape(JSON.stringify([
      'official_timeline_verification',
      'official_requirements_verification',
      'official_cost_funding_verification',
      'official_program_structure_verification',
      'materials_plan',
      'recommendation_plan',
      'submission_plan',
    ]))}, ${sqlEscape(now)})
    ON CONFLICT(program_id) DO NOTHING;
  `);
}

function rowToApplication(row) {
  const domain = domains[row.school];
  return {
    id: row.id,
    school: row.school,
    schoolLogo: domain ? logo(domain) : '',
    program: row.program,
    country: row.country,
    tier: row.tier,
    ladder: ladderToUi[row.ladder] ?? '主申',
    status: statusToUi[row.status] ?? '规划中',
    deadline: row.planning_deadline ?? '',
    language: row.planning_language_note || '待官网核实',
    budget: Number(row.estimated_budget_usd_ten_thousands ?? 0),
    notes: row.notes || row.claude_v7_note || '',
    updatedAt: row.updated_at,
    events: JSON.parse(row.events_json || '[]'),
  };
}

function appToSqlValues(app) {
  const now = new Date().toISOString();
  return {
    id: app.id,
    school: app.school,
    program: app.program,
    country: app.country,
    region: app.country,
    tier: app.tier,
    ladder: ladderFromUi[app.ladder] ?? 'main',
    status: statusFromUi[app.status] ?? 'planning',
    budget: Number(app.budget ?? 0),
    deadline: app.deadline ?? '',
    language: app.language ?? '',
    notes: app.notes ?? '',
    events: JSON.stringify(app.events ?? []),
    updatedAt: now,
  };
}

async function getApplications() {
  const rows = await allJson(`
    SELECT * FROM programs
    WHERE keep_in_main_pool = 1
    ORDER BY
      CASE ladder
        WHEN 'rush' THEN 0
        WHEN 'main' THEN 1
        WHEN 'safe' THEN 2
        WHEN 'independent' THEN 3
        WHEN 'global_safe' THEN 4
        ELSE 9
      END,
      school,
      program;
  `);
  return rows.map(rowToApplication);
}

async function saveApplications(apps) {
  const ids = apps.map(app => app.id);
  for (const app of apps) {
    const value = appToSqlValues(app);
    await runSql(`
      INSERT INTO programs (
        id, school, program, country, region, tier, ladder, status,
        estimated_budget_usd_ten_thousands, primary_area, keep_in_main_pool,
        planning_deadline, planning_language_note, notes, claude_v7_note,
        events_json, updated_at
      ) VALUES (
        ${sqlEscape(value.id)}, ${sqlEscape(value.school)}, ${sqlEscape(value.program)},
        ${sqlEscape(value.country)}, ${sqlEscape(value.region)}, ${sqlEscape(value.tier)},
        ${sqlEscape(value.ladder)}, ${sqlEscape(value.status)}, ${value.budget},
        '', 1, ${sqlEscape(value.deadline)}, ${sqlEscape(value.language)},
        ${sqlEscape(value.notes)}, '', ${sqlEscape(value.events)}, ${sqlEscape(value.updatedAt)}
      )
      ON CONFLICT(id) DO UPDATE SET
        school=excluded.school,
        program=excluded.program,
        country=excluded.country,
        region=excluded.region,
        tier=excluded.tier,
        ladder=excluded.ladder,
        status=excluded.status,
        estimated_budget_usd_ten_thousands=excluded.estimated_budget_usd_ten_thousands,
        planning_deadline=excluded.planning_deadline,
        planning_language_note=excluded.planning_language_note,
        notes=excluded.notes,
        events_json=excluded.events_json,
        updated_at=excluded.updated_at;

      INSERT INTO requirements (program_id, verification_status, fields_json, updated_at)
      VALUES (${sqlEscape(value.id)}, 'pending_confirmation', '{}', ${sqlEscape(value.updatedAt)})
      ON CONFLICT(program_id) DO NOTHING;
    `);
  }
  if (ids.length > 0) {
    await runSql(`UPDATE programs SET keep_in_main_pool = 0 WHERE id NOT IN (${ids.map(sqlEscape).join(',')});`);
  }
  return getApplications();
}

function readBody(req) {
  return new Promise((resolvePromise, reject) => {
    let body = '';
    req.on('data', chunk => { body += chunk; });
    req.on('end', () => {
      try {
        resolvePromise(body ? JSON.parse(body) : null);
      } catch (error) {
        reject(error);
      }
    });
    req.on('error', reject);
  });
}

function send(res, status, data) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET,PUT,POST,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  });
  res.end(JSON.stringify(data));
}

await initDb();

const server = createServer(async (req, res) => {
  try {
    if (req.method === 'OPTIONS') {
      send(res, 204, {});
      return;
    }

    if (req.url === '/api/health' && req.method === 'GET') {
      send(res, 200, { ok: true, dbPath, checkedAt: new Date().toISOString() });
      return;
    }

    if (req.url === '/api/applications' && req.method === 'GET') {
      send(res, 200, await getApplications());
      return;
    }

    if (req.url === '/api/applications' && req.method === 'PUT') {
      const body = await readBody(req);
      if (!Array.isArray(body)) {
        send(res, 400, { error: 'Expected an application array.' });
        return;
      }
      send(res, 200, await saveApplications(body));
      return;
    }

    send(res, 404, { error: 'Not found.' });
  } catch (error) {
    send(res, 500, { error: error.message });
  }
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`Application API listening on http://127.0.0.1:${PORT}`);
});
