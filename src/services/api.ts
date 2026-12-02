import type {
  AuthStatusResponse,
  ProjectDomain,
  SafeUser,
  StudentProject,
  University,
  UniversityRegion,
  UserRole,
} from '../types/platform.ts';

// Keep Bearer token strictly in JS memory (never localStorage or sessionStorage).
let memoryToken: string | null = null;

export function setMemoryToken(token: string | null): void {
  memoryToken = token;
}

export function getMemoryToken(): string | null {
  return memoryToken;
}

async function requestJson<T>(url: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers || {});
  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  if (memoryToken) {
    headers.set('Authorization', `Bearer ${memoryToken}`);
  }

  const res = await fetch(url, {
    ...options,
    headers,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(typeof data?.error === 'string' ? data.error : `Request failed (${res.status})`);
  }
  return data as T;
}

export const api = {
  getOverview: () =>
    requestJson<{
      totalUniversities: number;
      totalProjects: number;
      completedProjects: number;
      myProjectProgress: number;
    }>('/api/overview'),

  getUniversities: () => requestJson<{ universities: University[] }>('/api/universities'),

  getProjects: () => requestJson<{ projects: StudentProject[] }>('/api/projects'),

  getAuthStatus: () => requestJson<AuthStatusResponse>('/api/auth/status'),

  register: (payload: {
    name: string;
    email: string;
    password: string;
    role: 'student' | 'faculty';
    universityId: string;
    department: string;
  }) =>
    requestJson<{ token: string; user: SafeUser }>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  claimAdmin: (payload: {
    name: string;
    email: string;
    password: string;
    universityId: string;
  }) =>
    requestJson<{ token: string; user: SafeUser }>('/api/auth/claim-admin', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  login: (payload: { email: string; password: string; role?: UserRole }) =>
    requestJson<{ token: string; user: SafeUser }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  me: () => requestJson<{ user: SafeUser }>('/api/auth/me'),

  logout: async () => {
    try {
      if (memoryToken) {
        await requestJson<{ signedOut: boolean }>('/api/auth/logout', { method: 'POST' });
      }
    } finally {
      memoryToken = null;
    }
  },

  createProject: (payload: {
    title: string;
    summary: string;
    domain: ProjectDomain;
    universityId: string;
    facultyAdvisor: string;
    progress: number;
    leadStudent?: string;
  }) =>
    requestJson<{ project: StudentProject }>('/api/projects', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  updateProjectProgress: (id: string, progress: number) =>
    requestJson<{ project: StudentProject }>(`/api/projects/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify({ progress }),
    }),

  reviewProject: (id: string, payload: { facultyNotes: string; certifyComplete: boolean }) =>
    requestJson<{ project: StudentProject }>(`/api/projects/${encodeURIComponent(id)}/review`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  createUniversity: (payload: {
    code: string;
    name: string;
    city: string;
    country: string;
    region: UniversityRegion;
    facultyCount: number;
    studentCount: number;
  }) =>
    requestJson<{ university: University }>('/api/universities', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  getAdminUsers: () => requestJson<{ users: SafeUser[] }>('/api/admin/users'),

  updateUserRole: (id: string, role: 'student' | 'faculty') =>
    requestJson<{ user: SafeUser }>(`/api/admin/users/${encodeURIComponent(id)}/role`, {
      method: 'PATCH',
      body: JSON.stringify({ role }),
    }),
};
