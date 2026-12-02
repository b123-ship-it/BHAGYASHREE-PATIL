import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';
import express, { type NextFunction, type Request, type Response } from 'express';
import { createServer as createViteServer } from 'vite';
import { INITIAL_PROJECTS, INITIAL_UNIVERSITIES } from './src/data/seedData.ts';
import type {
  ProjectDomain,
  SafeUser,
  StudentProject,
  University,
  UniversityRegion,
  UserRole,
} from './src/types/platform.ts';

dotenv.config();

interface StoredUser extends SafeUser {
  passwordHash: string;
  passwordSalt: string;
}

interface StoreState {
  universities: University[];
  projects: StudentProject[];
  users: StoredUser[];
}

interface TokenPayload {
  sub: string;
  email: string;
  role: UserRole;
  jti: string;
  exp: number;
}

interface AuthenticatedRequest extends Request {
  user?: StoredUser;
  tokenJti?: string;
}

const PORT = Number(process.env.PORT || 3000);
const DATA_DIR = path.resolve(process.cwd(), 'data');
const STORE_PATH = path.resolve(DATA_DIR, 'consortium-store.json');
const RUNTIME_SIGNING_SECRET =
  process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 16
    ? process.env.SESSION_SECRET
    : crypto.randomBytes(32).toString('hex');

const revokedTokens = new Set<string>();

const ALLOWED_DOMAINS: ProjectDomain[] = [
  'AI & Robotics',
  'Clean Energy',
  'Biotech & Health',
  'Aerospace',
  'Quantum & Security',
  'Civic Infrastructure',
  'Climate Systems',
  'EdTech & Accessibility',
];

const ALLOWED_REGIONS: UniversityRegion[] = [
  'India Consortium',
  'North America',
  'Europe',
  'Asia-Pacific',
];

function ensureSafeStorePath(targetPath: string): void {
  const resolved = path.resolve(targetPath);
  if (!resolved.startsWith(DATA_DIR + path.sep)) {
    throw new Error('Invalid store path outside data directory');
  }
}

function loadStore(): StoreState {
  ensureSafeStorePath(STORE_PATH);
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(STORE_PATH)) {
    const initial: StoreState = {
      universities: INITIAL_UNIVERSITIES,
      projects: INITIAL_PROJECTS,
      users: [],
    };
    fs.writeFileSync(STORE_PATH, JSON.stringify(initial, null, 2), 'utf8');
    return initial;
  }

  try {
    const raw = fs.readFileSync(STORE_PATH, 'utf8');
    const parsed = JSON.parse(raw) as Partial<StoreState>;
    const universities =
      Array.isArray(parsed.universities) && parsed.universities.length >= 50
        ? parsed.universities
        : INITIAL_UNIVERSITIES;
    const projects =
      Array.isArray(parsed.projects) && parsed.projects.length >= 40
        ? parsed.projects
        : INITIAL_PROJECTS;
    const users = Array.isArray(parsed.users) ? parsed.users : [];
    return { universities, projects, users };
  } catch {
    const fallback: StoreState = {
      universities: INITIAL_UNIVERSITIES,
      projects: INITIAL_PROJECTS,
      users: [],
    };
    fs.writeFileSync(STORE_PATH, JSON.stringify(fallback, null, 2), 'utf8');
    return fallback;
  }
}

function saveStore(state: StoreState): void {
  ensureSafeStorePath(STORE_PATH);
  const tmpPath = path.resolve(DATA_DIR, `consortium-store.${process.pid}.tmp`);
  ensureSafeStorePath(tmpPath);
  fs.writeFileSync(tmpPath, JSON.stringify(state, null, 2), 'utf8');
  fs.renameSync(tmpPath, STORE_PATH);
}

let store: StoreState = loadStore();

function hashPassword(password: string, salt?: string): { hash: string; salt: string } {
  const resolvedSalt = salt || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, resolvedSalt, 64).toString('hex');
  return { hash: derived, salt: resolvedSalt };
}

function verifyPassword(password: string, expectedHash: string, salt: string): boolean {
  const candidate = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(expectedHash, 'hex');
  if (candidate.length !== expected.length) return false;
  return crypto.timingSafeEqual(candidate, expected);
}

function safeCompareSecret(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a).digest();
  const hashB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

function signToken(user: StoredUser): string {
  const payload: TokenPayload = {
    sub: user.id,
    email: user.email,
    role: user.role,
    jti: crypto.randomUUID(),
    exp: Date.now() + 1000 * 60 * 60 * 12,
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const signature = crypto
    .createHmac('sha256', RUNTIME_SIGNING_SECRET)
    .update(encoded)
    .digest('base64url');
  return `${encoded}.${signature}`;
}

function verifyToken(token: string): TokenPayload | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, signature] = parts;
  const expectedSig = crypto
    .createHmac('sha256', RUNTIME_SIGNING_SECRET)
    .update(encoded)
    .digest('base64url');
  const sigBuf = Buffer.from(signature);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }
  try {
    const payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as TokenPayload;
    if (!payload || typeof payload.sub !== 'string' || typeof payload.exp !== 'number') {
      return null;
    }
    if (payload.exp < Date.now()) return null;
    if (revokedTokens.has(payload.jti)) return null;
    return payload;
  } catch {
    return null;
  }
}

function toSafeUser(user: StoredUser): SafeUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    universityId: user.universityId,
    department: user.department,
    createdAt: user.createdAt,
  };
}

function normalizeEmail(value: unknown): string {
  if (typeof value !== 'string') return '';
  return value.trim().toLowerCase().slice(0, 120);
}

function cleanText(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().replace(/\s+/g, ' ').slice(0, maxLen);
}

function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required' });
    return;
  }
  const token = header.slice('Bearer '.length).trim();
  const payload = verifyToken(token);
  if (!payload) {
    res.status(401).json({ error: 'Invalid or expired session token' });
    return;
  }
  const foundUser = store.users.find((u) => u.id === payload.sub);
  if (!foundUser) {
    res.status(401).json({ error: 'Account no longer exists' });
    return;
  }
  req.user = foundUser;
  req.tokenJti = payload.jti;
  next();
}

function requireRole(roles: UserRole[]) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ error: 'Authentication required' });
      return;
    }
    if (!roles.includes(req.user.role)) {
      res.status(403).json({ error: `Access restricted to ${roles.join(' or ')} role` });
      return;
    }
    next();
  };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '256kb' }));

  // Public overview & catalog endpoints
  app.get('/api/overview', (_req, res) => {
    const completedCount = store.projects.filter((p) => p.progress >= 100).length;
    const myProject = store.projects.find((p) => p.isMyProject) ?? store.projects[0];
    res.json({
      totalUniversities: store.universities.length,
      totalProjects: store.projects.length,
      completedProjects: completedCount,
      myProjectProgress: myProject ? myProject.progress : 100,
    });
  });

  app.get('/api/universities', (_req, res) => {
    res.json({ universities: store.universities });
  });

  app.get('/api/projects', (_req, res) => {
    res.json({ projects: store.projects });
  });

  // Auth status (checks whether initial admin setup is available)
  app.get('/api/auth/status', (_req, res) => {
    const envAdminPass = (process.env.ADMIN_PASSCODE || '').trim();
    const adminConfigured = envAdminPass.length > 0;
    const adminClaimed = store.users.some((u) => u.role === 'admin');
    res.json({
      adminConfigured,
      adminClaimed,
      canClaimAdmin: !adminConfigured && !adminClaimed,
    });
  });

  // Register Student or Faculty account
  app.post('/api/auth/register', (req, res) => {
    const name = cleanText(req.body?.name, 80);
    const email = normalizeEmail(req.body?.email);
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const requestedRole = req.body?.role;
    const universityId = cleanText(req.body?.universityId, 24);
    const department = cleanText(req.body?.department, 80) || 'Computer Science & Engineering';

    if (name.length < 2) {
      res.status(400).json({ error: 'Full name must be at least 2 characters.' });
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      res.status(400).json({ error: 'Enter a valid university or personal email.' });
      return;
    }
    if (password.length < 8 || password.length > 128) {
      res.status(400).json({ error: 'Password must be between 8 and 128 characters.' });
      return;
    }
    if (requestedRole !== 'student' && requestedRole !== 'faculty') {
      res.status(400).json({ error: 'Self-registration is available for Student or Faculty roles.' });
      return;
    }
    const university = store.universities.find((u) => u.id === universityId);
    if (!university) {
      res.status(400).json({ error: 'Please select a valid partner university.' });
      return;
    }
    if (store.users.some((u) => u.email === email)) {
      res.status(409).json({ error: 'An account with this email already exists. Please login.' });
      return;
    }

    const { hash, salt } = hashPassword(password);
    const newUser: StoredUser = {
      id: `usr-${crypto.randomUUID().slice(0, 8)}`,
      name,
      email,
      role: requestedRole,
      universityId: university.id,
      department,
      passwordHash: hash,
      passwordSalt: salt,
      createdAt: new Date().toISOString(),
    };

    store.users.push(newUser);
    saveStore(store);

    const token = signToken(newUser);
    res.status(201).json({ token, user: toSafeUser(newUser) });
  });

  // One-time first-run Admin claim when ADMIN_PASSCODE env is unset and no admin exists
  app.post('/api/auth/claim-admin', (req, res) => {
    const envAdminPass = (process.env.ADMIN_PASSCODE || '').trim();
    if (envAdminPass.length > 0) {
      res.status(409).json({ error: 'Admin access is configured via server environment passcode.' });
      return;
    }
    if (store.users.some((u) => u.role === 'admin')) {
      res.status(409).json({ error: 'Initial Admin account has already been claimed.' });
      return;
    }

    const name = cleanText(req.body?.name, 80) || 'Consortium Administrator';
    const email = normalizeEmail(req.body?.email);
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const universityId = cleanText(req.body?.universityId, 24) || store.universities[0].id;

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      res.status(400).json({ error: 'Enter a valid administrator email.' });
      return;
    }
    if (password.length < 8 || password.length > 128) {
      res.status(400).json({ error: 'Admin password must be between 8 and 128 characters.' });
      return;
    }
    if (store.users.some((u) => u.email === email)) {
      res.status(409).json({ error: 'Email already registered; choose a unique admin email.' });
      return;
    }

    const { hash, salt } = hashPassword(password);
    const adminUser: StoredUser = {
      id: `usr-admin-${crypto.randomUUID().slice(0, 6)}`,
      name,
      email,
      role: 'admin',
      universityId,
      department: 'Consortium Governance Board',
      passwordHash: hash,
      passwordSalt: salt,
      createdAt: new Date().toISOString(),
    };

    store.users.push(adminUser);
    saveStore(store);

    const token = signToken(adminUser);
    res.status(201).json({ token, user: toSafeUser(adminUser) });
  });

  // Login for Student, Faculty, or Admin
  app.post('/api/auth/login', (req, res) => {
    const email = normalizeEmail(req.body?.email);
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const loginAsAdmin = req.body?.role === 'admin';
    const envAdminPass = (process.env.ADMIN_PASSCODE || '').trim();

    if (!email || !password) {
      res.status(400).json({ error: 'Email and password are required.' });
      return;
    }

    // If ADMIN_PASSCODE is configured in env and user attempts Admin login
    if (loginAsAdmin && envAdminPass.length > 0) {
      if (!safeCompareSecret(password, envAdminPass)) {
        res.status(401).json({ error: 'Invalid administrator credentials.' });
        return;
      }
      let adminUser = store.users.find((u) => u.role === 'admin' && u.email === email);
      if (!adminUser) {
        const { hash, salt } = hashPassword(password);
        adminUser = {
          id: `usr-admin-${crypto.randomUUID().slice(0, 6)}`,
          name: 'Consortium Administrator',
          email,
          role: 'admin',
          universityId: store.universities[0].id,
          department: 'Consortium Governance Board',
          passwordHash: hash,
          passwordSalt: salt,
          createdAt: new Date().toISOString(),
        };
        store.users.push(adminUser);
        saveStore(store);
      }
      const token = signToken(adminUser);
      res.json({ token, user: toSafeUser(adminUser) });
      return;
    }

    const existing = store.users.find((u) => u.email === email);
    if (!existing || !verifyPassword(password, existing.passwordHash, existing.passwordSalt)) {
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }

    const token = signToken(existing);
    res.json({ token, user: toSafeUser(existing) });
  });

  app.get('/api/auth/me', requireAuth, (req: AuthenticatedRequest, res) => {
    res.json({ user: toSafeUser(req.user!) });
  });

  app.post('/api/auth/logout', requireAuth, (req: AuthenticatedRequest, res) => {
    if (req.tokenJti) {
      revokedTokens.add(req.tokenJti);
    }
    res.json({ signedOut: true });
  });

  // Create a new project (authenticated Student, Faculty, or Admin)
  app.post('/api/projects', requireAuth, (req: AuthenticatedRequest, res) => {
    const user = req.user!;
    const title = cleanText(req.body?.title, 120);
    const summary = cleanText(req.body?.summary, 600);
    const domain = req.body?.domain as ProjectDomain;
    const universityId = cleanText(req.body?.universityId, 24) || user.universityId;
    const facultyAdvisor = cleanText(req.body?.facultyAdvisor, 80) || 'Dr. Consortium Mentor';
    const rawProgress = Number(req.body?.progress ?? 100);
    const progress = Number.isFinite(rawProgress)
      ? Math.max(0, Math.min(100, Math.round(rawProgress)))
      : 100;

    if (title.length < 4 || summary.length < 15) {
      res.status(400).json({ error: 'Project title and summary are required.' });
      return;
    }
    if (!ALLOWED_DOMAINS.includes(domain)) {
      res.status(400).json({ error: 'Select a valid research domain.' });
      return;
    }
    const uniExists = store.universities.some((u) => u.id === universityId);
    if (!uniExists) {
      res.status(400).json({ error: 'Select a valid partner university.' });
      return;
    }

    const newId = `PRJ-${String(store.projects.length + 1).padStart(3, '0')}`;
    const newProject: StudentProject = {
      id: newId,
      title,
      summary,
      domain,
      universityId,
      leadStudent: user.role === 'student' ? user.name : cleanText(req.body?.leadStudent, 80) || user.name,
      leadStudentEmail: user.email,
      teamMembers: [user.name],
      facultyAdvisor,
      progress,
      status: progress >= 100 ? '100% Completed' : progress >= 90 ? 'Under Faculty Review' : 'In Progress',
      isMyProject: false,
      verifiedByFaculty: progress >= 100 && (user.role === 'faculty' || user.role === 'admin'),
      facultyNotes:
        progress >= 100
          ? 'Submitted at 100% completion.'
          : 'Registered in consortium project pipeline.',
      semester: 'Fall 2026',
      milestones: [
        {
          id: 'ms-1',
          title: 'Problem Charter & Architecture',
          deliverable: 'Research proposal & specifications',
          completed: progress >= 25,
          progress: progress >= 25 ? 100 : progress * 4,
        },
        {
          id: 'ms-2',
          title: 'Core Prototype Build',
          deliverable: 'Working module & verification suite',
          completed: progress >= 60,
          progress: progress >= 60 ? 100 : Math.max(0, Math.round(((progress - 25) / 35) * 100)),
        },
        {
          id: 'ms-3',
          title: 'Final Validation & Sign-Off',
          deliverable: 'Benchmarks & capstone report',
          completed: progress >= 100,
          progress: progress >= 100 ? 100 : Math.max(0, Math.round(((progress - 60) / 40) * 100)),
        },
      ],
      updatedAt: new Date().toISOString(),
    };

    store.projects.unshift(newProject);
    saveStore(store);
    res.status(201).json({ project: newProject });
  });

  // Update project progress (owner Student, Faculty, or Admin)
  app.patch('/api/projects/:id', requireAuth, (req: AuthenticatedRequest, res) => {
    const user = req.user!;
    const project = store.projects.find((p) => p.id === req.params.id);
    if (!project) {
      res.status(404).json({ error: 'Project not found.' });
      return;
    }

    const isOwner = project.leadStudentEmail === user.email || project.isMyProject;
    if (user.role === 'student' && !isOwner) {
      res.status(403).json({ error: 'Students can only update their own projects.' });
      return;
    }

    const rawProgress = Number(req.body?.progress);
    if (!Number.isFinite(rawProgress) || rawProgress < 0 || rawProgress > 100) {
      res.status(400).json({ error: 'Progress must be a number between 0 and 100.' });
      return;
    }

    const progress = Math.round(rawProgress);
    project.progress = progress;
    project.status =
      progress >= 100
        ? '100% Completed'
        : progress >= 90
        ? 'Under Faculty Review'
        : 'In Progress';
    project.milestones = project.milestones.map((ms, idx) => {
      const threshold = Math.round(((idx + 1) / project.milestones.length) * 100);
      const done = progress >= threshold || progress === 100;
      return {
        ...ms,
        completed: done,
        progress: done ? 100 : Math.min(95, progress),
      };
    });
    project.updatedAt = new Date().toISOString();

    saveStore(store);
    res.json({ project });
  });

  // Faculty or Admin review & certification
  app.post(
    '/api/projects/:id/review',
    requireAuth,
    requireRole(['faculty', 'admin']),
    (req: AuthenticatedRequest, res) => {
      const project = store.projects.find((p) => p.id === req.params.id);
      if (!project) {
        res.status(404).json({ error: 'Project not found.' });
        return;
      }

      const certifyComplete = Boolean(req.body?.certifyComplete);
      const notes = cleanText(req.body?.facultyNotes, 400);

      if (notes.length < 4) {
        res.status(400).json({ error: 'Please include review feedback notes.' });
        return;
      }

      project.facultyNotes = notes;
      project.facultyAdvisor = req.user!.name;
      if (certifyComplete) {
        project.progress = 100;
        project.status = '100% Completed';
        project.verifiedByFaculty = true;
        project.milestones = project.milestones.map((m) => ({
          ...m,
          completed: true,
          progress: 100,
          verifiedBy: req.user!.name,
        }));
      }
      project.updatedAt = new Date().toISOString();
      saveStore(store);
      res.json({ project });
    },
  );

  // Admin: onboard new partner university
  app.post(
    '/api/universities',
    requireAuth,
    requireRole(['admin']),
    (req: AuthenticatedRequest, res) => {
      const code = cleanText(req.body?.code, 10).toUpperCase();
      const name = cleanText(req.body?.name, 100);
      const city = cleanText(req.body?.city, 60);
      const country = cleanText(req.body?.country, 60);
      const region = req.body?.region as UniversityRegion;

      if (code.length < 2 || name.length < 4 || city.length < 2 || country.length < 2) {
        res.status(400).json({ error: 'University code, name, city, and country are required.' });
        return;
      }
      if (!ALLOWED_REGIONS.includes(region)) {
        res.status(400).json({ error: 'Invalid region selected.' });
        return;
      }

      const nextIndex = store.universities.length + 1;
      const uni: University = {
        id: `uni-${String(nextIndex).padStart(2, '0')}`,
        code,
        name,
        city,
        country,
        region,
        tier: 'Research Tier I',
        facultyCount: Math.max(100, Number(req.body?.facultyCount) || 450),
        studentCount: Math.max(500, Number(req.body?.studentCount) || 8500),
        orbitRing: ((nextIndex % 3) + 1) as 1 | 2 | 3,
        angleDeg: (nextIndex * 37) % 360,
      };
      store.universities.push(uni);
      saveStore(store);
      res.status(201).json({ university: uni });
    },
  );

  // Admin: list users & update role
  app.get(
    '/api/admin/users',
    requireAuth,
    requireRole(['admin']),
    (_req: AuthenticatedRequest, res) => {
      res.json({ users: store.users.map(toSafeUser) });
    },
  );

  app.patch(
    '/api/admin/users/:id/role',
    requireAuth,
    requireRole(['admin']),
    (req: AuthenticatedRequest, res) => {
      const target = store.users.find((u) => u.id === req.params.id);
      if (!target) {
        res.status(404).json({ error: 'User not found.' });
        return;
      }
      const nextRole = req.body?.role;
      if (nextRole !== 'student' && nextRole !== 'faculty') {
        res.status(400).json({ error: 'Role can only be changed between student and faculty.' });
        return;
      }
      if (target.role === 'admin') {
        res.status(403).json({ error: 'Cannot demote primary administrator via this endpoint.' });
        return;
      }
      target.role = nextRole;
      saveStore(store);
      res.json({ user: toSafeUser(target) });
    },
  );

  // Vite integration in dev or static dist serving in production
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Meridian Academic Consortium running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Server failed to start:', err);
  process.exit(1);
});
