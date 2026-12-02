export type UserRole = 'student' | 'faculty' | 'admin';

export type SectionId =
  | 'observatory'
  | 'universities'
  | 'projects'
  | 'my-project'
  | 'dashboard';

export type UniversityRegion =
  | 'India Consortium'
  | 'North America'
  | 'Europe'
  | 'Asia-Pacific';

export type ProjectDomain =
  | 'AI & Robotics'
  | 'Clean Energy'
  | 'Biotech & Health'
  | 'Aerospace'
  | 'Quantum & Security'
  | 'Civic Infrastructure'
  | 'Climate Systems'
  | 'EdTech & Accessibility';

export type ProjectStatus = '100% Completed' | 'In Progress' | 'Under Faculty Review';

export interface University {
  id: string;
  code: string;
  name: string;
  city: string;
  country: string;
  region: UniversityRegion;
  tier: 'Research Tier I' | 'Institute of Eminence' | 'Global Partner';
  facultyCount: number;
  studentCount: number;
  orbitRing: 1 | 2 | 3;
  angleDeg: number;
}

export interface ProjectMilestone {
  id: string;
  title: string;
  deliverable: string;
  completed: boolean;
  progress: number;
  verifiedBy?: string;
}

export interface StudentProject {
  id: string;
  title: string;
  summary: string;
  domain: ProjectDomain;
  universityId: string;
  leadStudent: string;
  leadStudentEmail: string;
  teamMembers: string[];
  facultyAdvisor: string;
  progress: number;
  status: ProjectStatus;
  isMyProject: boolean;
  verifiedByFaculty: boolean;
  facultyNotes: string;
  semester: string;
  imageUrl?: string;
  milestones: ProjectMilestone[];
  updatedAt: string;
}

export interface SafeUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  universityId: string;
  department: string;
  createdAt: string;
}

export interface AuthStatusResponse {
  adminConfigured: boolean;
  adminClaimed: boolean;
  canClaimAdmin: boolean;
}
