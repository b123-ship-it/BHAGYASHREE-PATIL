import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { LogIn, LogOut } from 'lucide-react';
import { AuthPortal } from './components/AuthPortal.tsx';
import { ProjectDetailModal } from './components/ProjectDetailModal.tsx';
import { MyProjectSection } from './components/sections/MyProjectSection.tsx';
import { ObservatorySection } from './components/sections/ObservatorySection.tsx';
import { ProjectsSection } from './components/sections/ProjectsSection.tsx';
import { RoleDashboardSection } from './components/sections/RoleDashboardSection.tsx';
import { UniversitiesSection } from './components/sections/UniversitiesSection.tsx';
import { INITIAL_PROJECTS, INITIAL_UNIVERSITIES } from './data/seedData.ts';
import { api } from './services/api.ts';
import type {
  AuthStatusResponse,
  SafeUser,
  SectionId,
  StudentProject,
  University,
} from './types/platform.ts';

const NAV_ITEMS: { id: SectionId; label: string }[] = [
  { id: 'observatory', label: 'Observatory' },
  { id: 'universities', label: 'Universities' },
  { id: 'projects', label: 'Projects' },
  { id: 'my-project', label: 'My Project' },
  { id: 'dashboard', label: 'Dashboard' },
];

export default function App() {
  const [activeSection, setActiveSection] = useState<SectionId>('observatory');
  const [universities, setUniversities] = useState<University[]>(INITIAL_UNIVERSITIES);
  const [projects, setProjects] = useState<StudentProject[]>(INITIAL_PROJECTS);
  const [selectedProject, setSelectedProject] = useState<StudentProject | null>(null);
  const [universityFilter, setUniversityFilter] = useState<string | null>(null);

  const [currentUser, setCurrentUser] = useState<SafeUser | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authStatus, setAuthStatus] = useState<AuthStatusResponse>({
    adminConfigured: false,
    adminClaimed: false,
    canClaimAdmin: true,
  });

  const refreshAuthStatus = () => {
    api
      .getAuthStatus()
      .then((res) => setAuthStatus(res))
      .catch(() => {});
  };

  useEffect(() => {
    Promise.all([api.getUniversities(), api.getProjects(), api.getAuthStatus()])
      .then(([uniRes, projRes, statusRes]) => {
        if (uniRes.universities.length > 0) setUniversities(uniRes.universities);
        if (projRes.projects.length > 0) setProjects(projRes.projects);
        setAuthStatus(statusRes);
      })
      .catch(() => {});
  }, []);

  const uniMap = useMemo(() => {
    const map = new Map<string, University>();
    universities.forEach((u) => map.set(u.id, u));
    return map;
  }, [universities]);

  const myProject = useMemo(
    () => projects.find((p) => p.isMyProject) ?? projects[0],
    [projects],
  );

  const handleSignOut = async () => {
    await api.logout();
    setCurrentUser(null);
  };

  return (
    <div className="min-h-screen bg-[#070A11] text-slate-100 flex flex-col">
      {/* 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-30 border-b border-slate-800/90 bg-[#070A11]/95">
        <div className="mx-auto flex max-w-[1400px] items-center justify-between gap-8 px-6 py-3.5">
          {/* Zone 1: Single-element Brand Wordmark */}
          <button
            type="button"
            onClick={() => setActiveSection('observatory')}
            className="font-display text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0 text-left"
          >
            Meridian Academic
          </button>

          {/* Zone 2: 5 concise single-line section links */}
          <nav aria-label="Primary Sections" className="hidden md:flex items-center gap-6">
            {NAV_ITEMS.map((item) => {
              const active = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveSection(item.id)}
                  className={`relative py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                    active ? 'text-white' : 'text-slate-400 hover:text-slate-100'
                  }`}
                >
                  {item.label}
                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 -bottom-1 h-0.5 rounded-full bg-blue-500"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 Primary Action (Sign In or Sign Out) */}
          <div className="flex items-center gap-3 shrink-0">
            {currentUser ? (
              <button
                type="button"
                onClick={handleSignOut}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-medium text-slate-100 transition-colors hover:bg-slate-800 whitespace-nowrap shrink-0"
              >
                <LogOut className="h-3.5 w-3.5 text-slate-400" />
                Sign Out ({currentUser.role})
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setAuthModalOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-500 whitespace-nowrap shrink-0"
              >
                <LogIn className="h-3.5 w-3.5" />
                Sign In
              </button>
            )}
          </div>
        </div>

        {/* Mobile Section Switcher */}
        <div className="flex items-center gap-1 overflow-x-auto border-t border-slate-800/70 px-4 py-1.5 md:hidden">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveSection(item.id)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 ${
                activeSection === item.id ? 'bg-blue-600 text-white' : 'text-slate-400'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </header>

      {/* Separated Section Viewport with 3D Spatial Depth Transition */}
      <main className="mx-auto w-full max-w-[1400px] flex-1 px-6 py-8 perspective-1200">
        <AnimatePresence mode="wait">
          <motion.section
            key={activeSection}
            initial={{ opacity: 0, rotateX: 5, y: 12, scale: 0.985 }}
            animate={{ opacity: 1, rotateX: 0, y: 0, scale: 1 }}
            exit={{ opacity: 0, rotateX: -4, y: -10, scale: 0.985 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="origin-top will-change-transform"
          >
            {activeSection === 'observatory' && (
              <ObservatorySection
                universities={universities}
                projects={projects}
                selectedProject={selectedProject}
                onSelectProject={(proj) => setSelectedProject(proj)}
                onNavigate={(sec) => setActiveSection(sec)}
              />
            )}

            {activeSection === 'universities' && (
              <UniversitiesSection
                universities={universities}
                projects={projects}
                onFilterProjectsByUniversity={(uniId) => {
                  setUniversityFilter(uniId);
                  setActiveSection('projects');
                }}
              />
            )}

            {activeSection === 'projects' && (
              <ProjectsSection
                projects={projects}
                universities={universities}
                initialUniversityFilter={universityFilter}
                onClearUniversityFilter={() => setUniversityFilter(null)}
                onSelectProject={(proj) => setSelectedProject(proj)}
              />
            )}

            {activeSection === 'my-project' && myProject && (
              <MyProjectSection
                project={myProject}
                university={uniMap.get(myProject.universityId)}
                currentUser={currentUser}
              />
            )}

            {activeSection === 'dashboard' && (
              <RoleDashboardSection
                currentUser={currentUser}
                universities={universities}
                projects={projects}
                onOpenAuth={() => setAuthModalOpen(true)}
                onProjectCreated={(created) => setProjects((prev) => [created, ...prev])}
                onProjectUpdated={(updated) =>
                  setProjects((prev) => prev.map((p) => (p.id === updated.id ? updated : p)))
                }
                onUniversityCreated={(created) => setUniversities((prev) => [...prev, created])}
              />
            )}
          </motion.section>
        </AnimatePresence>
      </main>

      {/* Clean Quiet Footer */}
      <footer className="border-t border-slate-800/80 bg-[#070A11]">
        <div className="mx-auto flex max-w-[1400px] flex-wrap items-center justify-between gap-4 px-6 py-5 text-xs text-slate-500">
          <span>Meridian Academic Consortium · {universities.length} Universities · {projects.length} Research Projects</span>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => setActiveSection('my-project')}
              className="hover:text-slate-300"
            >
              My Project (100%)
            </button>
            <button
              type="button"
              onClick={() => setActiveSection('dashboard')}
              className="hover:text-slate-300"
            >
              Role Portals
            </button>
          </div>
        </div>
      </footer>

      <AuthPortal
        open={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        universities={universities}
        authStatus={authStatus}
        onAuthenticated={(user) => {
          setCurrentUser(user);
          setActiveSection('dashboard');
        }}
        onRefreshStatus={refreshAuthStatus}
      />

      <ProjectDetailModal
        project={selectedProject}
        university={selectedProject ? uniMap.get(selectedProject.universityId) : undefined}
        onClose={() => setSelectedProject(null)}
      />
    </div>
  );
}
