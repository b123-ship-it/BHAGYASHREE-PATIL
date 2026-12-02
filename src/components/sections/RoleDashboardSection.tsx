import React, { useEffect, useState } from 'react';
import {
  Building2,
  CheckCircle2,
  GraduationCap,
  Lock,
  Plus,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { api } from '../../services/api.ts';
import type {
  ProjectDomain,
  SafeUser,
  StudentProject,
  University,
  UniversityRegion,
  UserRole,
} from '../../types/platform.ts';

interface RoleDashboardSectionProps {
  currentUser: SafeUser | null;
  universities: University[];
  projects: StudentProject[];
  onOpenAuth: () => void;
  onProjectCreated: (project: StudentProject) => void;
  onProjectUpdated: (project: StudentProject) => void;
  onUniversityCreated: (university: University) => void;
}

const DOMAINS: ProjectDomain[] = [
  'AI & Robotics',
  'Clean Energy',
  'Biotech & Health',
  'Aerospace',
  'Quantum & Security',
  'Civic Infrastructure',
  'Climate Systems',
  'EdTech & Accessibility',
];

const REGIONS: UniversityRegion[] = [
  'India Consortium',
  'North America',
  'Europe',
  'Asia-Pacific',
];

export const RoleDashboardSection: React.FC<RoleDashboardSectionProps> = ({
  currentUser,
  universities,
  projects,
  onOpenAuth,
  onProjectCreated,
  onProjectUpdated,
  onUniversityCreated,
}) => {
  const [activeTab, setActiveTab] = useState<UserRole>(currentUser?.role || 'student');
  const [feedback, setFeedback] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Student project creation state
  const [newTitle, setNewTitle] = useState('');
  const [newSummary, setNewSummary] = useState('');
  const [newDomain, setNewDomain] = useState<ProjectDomain>('AI & Robotics');
  const [newUniId, setNewUniId] = useState(currentUser?.universityId || universities[0]?.id || 'uni-01');
  const [newAdvisor, setNewAdvisor] = useState('Prof. Arvind Krishnan');
  const [newProgress, setNewProgress] = useState(100);
  const [submittingProject, setSubmittingProject] = useState(false);

  // Faculty review state
  const [reviewProjectId, setReviewProjectId] = useState(projects[3]?.id || projects[0]?.id || '');
  const [reviewNotes, setReviewNotes] = useState('Milestone validation passed; certified for consortium showcase.');
  const [certifyComplete, setCertifyComplete] = useState(true);
  const [submittingReview, setSubmittingReview] = useState(false);

  // Admin state
  const [adminUsers, setAdminUsers] = useState<SafeUser[]>([]);
  const [uniCode, setUniCode] = useState('');
  const [uniName, setUniName] = useState('');
  const [uniCity, setUniCity] = useState('');
  const [uniCountry, setUniCountry] = useState('');
  const [uniRegion, setUniRegion] = useState<UniversityRegion>('India Consortium');
  const [submittingUni, setSubmittingUni] = useState(false);

  useEffect(() => {
    if (currentUser) {
      setActiveTab(currentUser.role);
      setNewUniId(currentUser.universityId);
    }
  }, [currentUser]);

  useEffect(() => {
    if (currentUser?.role === 'admin' && activeTab === 'admin') {
      api
        .getAdminUsers()
        .then((res) => setAdminUsers(res.users))
        .catch(() => {});
    }
  }, [currentUser, activeTab]);

  const myProject = projects.find((p) => p.isMyProject) ?? projects[0];
  const myOwnedProjects = currentUser
    ? projects.filter((p) => p.isMyProject || p.leadStudentEmail === currentUser.email)
    : [myProject];

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    setErrorMsg(null);
    setSubmittingProject(true);
    try {
      const res = await api.createProject({
        title: newTitle,
        summary: newSummary,
        domain: newDomain,
        universityId: newUniId,
        facultyAdvisor: newAdvisor,
        progress: newProgress,
      });
      onProjectCreated(res.project);
      setNewTitle('');
      setNewSummary('');
      setFeedback(`Project "${res.project.title}" registered (${res.project.progress}%).`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to register project');
    } finally {
      setSubmittingProject(false);
    }
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    setErrorMsg(null);
    setSubmittingReview(true);
    try {
      const res = await api.reviewProject(reviewProjectId, {
        facultyNotes: reviewNotes,
        certifyComplete,
      });
      onProjectUpdated(res.project);
      setFeedback(
        `Evaluation saved for ${res.project.id} (${res.project.progress}% — ${res.project.status}).`,
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to submit review');
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleOnboardUniversity = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    setErrorMsg(null);
    setSubmittingUni(true);
    try {
      const res = await api.createUniversity({
        code: uniCode,
        name: uniName,
        city: uniCity,
        country: uniCountry,
        region: uniRegion,
        facultyCount: 520,
        studentCount: 9400,
      });
      onUniversityCreated(res.university);
      setUniCode('');
      setUniName('');
      setUniCity('');
      setUniCountry('');
      setFeedback(`Onboarded ${res.university.name} (${res.university.code}) to the consortium.`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to onboard university');
    } finally {
      setSubmittingUni(false);
    }
  };

  const handleToggleUserRole = async (userId: string, nextRole: 'student' | 'faculty') => {
    setFeedback(null);
    setErrorMsg(null);
    try {
      const res = await api.updateUserRole(userId, nextRole);
      setAdminUsers((prev) => prev.map((u) => (u.id === userId ? res.user : u)));
      setFeedback(`Updated ${res.user.name} role to ${res.user.role}.`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to change role');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Role Segmented Switcher */}
      <div className="flex flex-col gap-4 border-b border-slate-800 pb-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <div className="text-xs font-mono tabular-nums text-blue-400">
            SEPARATED ROLE WORKSPACES · STUDENT · FACULTY · ADMIN
          </div>
          <h1 className="mt-1 font-display text-3xl font-bold text-white">
            Consortium Governance Dashboard
          </h1>
          <p className="mt-1.5 text-sm text-slate-400">
            {currentUser
              ? `Signed in as ${currentUser.name} (${currentUser.role.toUpperCase()}) · ${currentUser.department}`
              : 'Sign in or create an account to submit projects, certify student completions, or govern all 50 partner institutions.'}
          </p>
        </div>

        <div className="flex items-center gap-1 rounded-lg border border-slate-800 bg-[#0B101B] p-1">
          {(['student', 'faculty', 'admin'] as const).map((role) => (
            <button
              key={role}
              type="button"
              onClick={() => {
                setActiveTab(role);
                setFeedback(null);
                setErrorMsg(null);
              }}
              className={`rounded-md px-4 py-2 text-xs font-semibold capitalize transition-colors whitespace-nowrap ${
                activeTab === role ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              {role} Portal
            </button>
          ))}
        </div>
      </div>

      {!currentUser && (
        <div className="flex flex-col items-start justify-between gap-4 rounded-xl border border-blue-500/40 bg-[#0B101B] p-5 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <Lock className="mt-0.5 h-5 w-5 text-blue-400 shrink-0" />
            <div>
              <h2 className="font-display text-sm font-semibold text-white">
                Authentication Required for Role Mutations
              </h2>
              <p className="mt-0.5 text-xs text-slate-400">
                Sign in or create a Student, Faculty, or Admin account to submit projects, certify 100% completions, or manage universities.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onOpenAuth}
            className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500 whitespace-nowrap shrink-0"
          >
            Login / Create Account
          </button>
        </div>
      )}

      {feedback && (
        <div className="rounded-lg border border-emerald-500/40 bg-emerald-950/40 px-4 py-3 text-xs text-emerald-200">
          {feedback}
        </div>
      )}
      {errorMsg && (
        <div className="rounded-lg border border-red-500/40 bg-red-950/40 px-4 py-3 text-xs text-red-200">
          {errorMsg}
        </div>
      )}

      {/* 1. STUDENT PORTAL */}
      {activeTab === 'student' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-7">
            <div className="rounded-xl border border-emerald-500/40 bg-[#0B101B] p-5">
              <div className="flex items-center justify-between text-xs font-mono tabular-nums text-emerald-400">
                <span>MY PROJECT · FLAGSHIP CAPSTONE</span>
                <span>100% COMPLETED</span>
              </div>
              <h2 className="mt-2 font-display text-lg font-semibold text-white">
                {myProject.title}
              </h2>
              <p className="mt-1 text-xs text-slate-400">
                Advisor: {myProject.facultyAdvisor} · {myProject.milestones.length} / {myProject.milestones.length} Milestones Certified
              </p>
              <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-800">
                <div className="h-full w-full bg-emerald-500" />
              </div>
            </div>

            <div className="rounded-xl border border-slate-800 bg-[#0B101B] p-5">
              <h3 className="font-display text-base font-semibold text-white">
                My Registered Projects ({myOwnedProjects.length})
              </h3>
              <div className="mt-3 space-y-2.5">
                {myOwnedProjects.map((p) => (
                  <div
                    key={p.id}
                    className="flex items-center justify-between gap-4 rounded-lg border border-slate-800 bg-[#070A11] px-4 py-3 text-xs"
                  >
                    <div className="min-w-0">
                      <div className="font-medium text-white truncate">{p.title}</div>
                      <div className="mt-0.5 text-[11px] text-slate-400">
                        {p.id} · {p.domain} · {p.status}
                      </div>
                    </div>
                    <span
                      className={`font-mono font-semibold tabular-nums shrink-0 ${
                        p.progress >= 100 ? 'text-emerald-400' : 'text-blue-400'
                      }`}
                    >
                      {p.progress}%
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <form
            onSubmit={handleCreateProject}
            className="space-y-4 rounded-xl border border-slate-800 bg-[#0B101B] p-5 lg:col-span-5"
          >
            <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
              <Plus className="h-4 w-4 text-blue-400" />
              <h3 className="font-display text-base font-semibold text-white">
                Register New Student Project
              </h3>
            </div>

            <div>
              <label htmlFor="sp-title" className="block text-xs font-medium text-slate-300">
                Project Title
              </label>
              <input
                id="sp-title"
                type="text"
                required
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="e.g. Federated Solar Forecasting Edge Node"
                className="mt-1 w-full rounded-lg border border-slate-800 bg-[#070A11] px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="sp-summary" className="block text-xs font-medium text-slate-300">
                Abstract &amp; Deliverables
              </label>
              <textarea
                id="sp-summary"
                rows={3}
                required
                value={newSummary}
                onChange={(e) => setNewSummary(e.target.value)}
                placeholder="Describe technical architecture, lab metrics, and deliverables..."
                className="mt-1 w-full rounded-lg border border-slate-800 bg-[#070A11] px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="sp-domain" className="block text-xs font-medium text-slate-300">
                  Domain
                </label>
                <select
                  id="sp-domain"
                  value={newDomain}
                  onChange={(e) => setNewDomain(e.target.value as ProjectDomain)}
                  className="mt-1 w-full rounded-lg border border-slate-800 bg-[#070A11] px-3 py-2 text-sm text-white focus:border-blue-500 focus:outline-none"
                >
                  {DOMAINS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="sp-progress" className="block text-xs font-medium text-slate-300">
                  Completion ({newProgress}%)
                </label>
                <input
                  id="sp-progress"
                  type="range"
                  min={10}
                  max={100}
                  value={newProgress}
                  onChange={(e) => setNewProgress(Number(e.target.value))}
                  className="mt-3 w-full accent-emerald-500"
                />
              </div>
            </div>

            <div>
              <label htmlFor="sp-uni" className="block text-xs font-medium text-slate-300">
                Host University
              </label>
              <select
                id="sp-uni"
                value={newUniId}
                onChange={(e) => setNewUniId(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-800 bg-[#070A11] px-3 py-2 text-sm text-white focus:border-blue-500 focus:outline-none"
              >
                {universities.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.code} — {u.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="sp-advisor" className="block text-xs font-medium text-slate-300">
                Faculty Advisor
              </label>
              <input
                id="sp-advisor"
                type="text"
                required
                value={newAdvisor}
                onChange={(e) => setNewAdvisor(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-800 bg-[#070A11] px-3 py-2 text-sm text-white focus:border-blue-500 focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={!currentUser || submittingProject}
              className="w-full rounded-lg bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-blue-500 disabled:opacity-50"
            >
              {submittingProject ? 'Submitting...' : currentUser ? 'Submit Project to Registry' : 'Sign In to Submit Project'}
            </button>
          </form>
        </div>
      )}

      {/* 2. FACULTY PORTAL */}
      {activeTab === 'faculty' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="rounded-xl border border-slate-800 bg-[#0B101B] p-5 lg:col-span-7">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <GraduationCap className="h-4 w-4 text-blue-400" />
                <h3 className="font-display text-base font-semibold text-white">
                  Faculty Supervision Queue
                </h3>
              </div>
              <span className="font-mono text-xs tabular-nums text-slate-400">
                {projects.filter((p) => p.progress < 100).length} Pending 100% Certification
              </span>
            </div>

            <div className="mt-4 max-h-[380px] space-y-2.5 overflow-y-auto pr-1">
              {projects.slice(0, 14).map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setReviewProjectId(p.id)}
                  className={`flex w-full items-center justify-between gap-4 rounded-lg border px-4 py-3 text-left text-xs transition-colors ${
                    reviewProjectId === p.id
                      ? 'border-blue-500 bg-blue-500/10'
                      : 'border-slate-800 bg-[#070A11] hover:border-slate-700'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="font-medium text-white truncate">
                      {p.id} · {p.title}
                    </div>
                    <div className="mt-0.5 text-[11px] text-slate-400">
                      Lead: {p.leadStudent} · Advisor: {p.facultyAdvisor}
                    </div>
                  </div>
                  <span
                    className={`font-mono font-semibold tabular-nums shrink-0 ${
                      p.progress >= 100 ? 'text-emerald-400' : 'text-amber-400'
                    }`}
                  >
                    {p.progress}%
                  </span>
                </button>
              ))}
            </div>
          </div>

          <form
            onSubmit={handleSubmitReview}
            className="space-y-4 rounded-xl border border-slate-800 bg-[#0B101B] p-5 lg:col-span-5"
          >
            <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
              <h3 className="font-display text-base font-semibold text-white">
                Evaluate &amp; Certify Project
              </h3>
            </div>

            <div>
              <label htmlFor="fac-proj" className="block text-xs font-medium text-slate-300">
                Selected Project
              </label>
              <select
                id="fac-proj"
                value={reviewProjectId}
                onChange={(e) => setReviewProjectId(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-800 bg-[#070A11] px-3 py-2 text-sm text-white focus:border-blue-500 focus:outline-none"
              >
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.id} — {p.title} ({p.progress}%)
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="fac-notes" className="block text-xs font-medium text-slate-300">
                Faculty Jury Notes
              </label>
              <textarea
                id="fac-notes"
                rows={4}
                required
                value={reviewNotes}
                onChange={(e) => setReviewNotes(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-800 bg-[#070A11] px-3 py-2 text-sm text-white focus:border-blue-500 focus:outline-none"
              />
            </div>

            <label className="flex cursor-pointer items-center gap-2.5 text-xs text-slate-200">
              <input
                type="checkbox"
                checked={certifyComplete}
                onChange={(e) => setCertifyComplete(e.target.checked)}
                className="h-4 w-4 rounded border-slate-700 accent-emerald-500"
              />
              Certify project as 100% Completed &amp; verified
            </label>

            <button
              type="submit"
              disabled={!currentUser || (currentUser.role !== 'faculty' && currentUser.role !== 'admin') || submittingReview}
              className="w-full rounded-lg bg-emerald-600 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-emerald-500 disabled:opacity-50"
            >
              {submittingReview
                ? 'Saving Certification...'
                : currentUser && (currentUser.role === 'faculty' || currentUser.role === 'admin')
                ? 'Publish Faculty Evaluation'
                : 'Sign In as Faculty or Admin to Certify'}
            </button>
          </form>
        </div>
      )}

      {/* 3. ADMIN PORTAL */}
      {activeTab === 'admin' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-4 rounded-xl border border-slate-800 bg-[#0B101B] p-5 lg:col-span-7">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-amber-400" />
                <h3 className="font-display text-base font-semibold text-white">
                  Registered Consortium Accounts
                </h3>
              </div>
              <span className="font-mono text-xs tabular-nums text-slate-400">
                {universities.length} Universities · {projects.length} Projects
              </span>
            </div>

            {currentUser?.role !== 'admin' ? (
              <div className="rounded-lg border border-slate-800 bg-[#070A11] p-6 text-center text-xs text-slate-400">
                Sign in with Administrator credentials to inspect registered user accounts and manage institutional roles.
              </div>
            ) : adminUsers.length === 0 ? (
              <div className="rounded-lg border border-slate-800 bg-[#070A11] p-6 text-center text-xs text-slate-400">
                No additional student or faculty accounts registered yet.
              </div>
            ) : (
              <div className="space-y-2.5">
                {adminUsers.map((u) => (
                  <div
                    key={u.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-800 bg-[#070A11] px-4 py-3 text-xs"
                  >
                    <div>
                      <div className="font-medium text-white">{u.name}</div>
                      <div className="mt-0.5 text-[11px] text-slate-400">
                        {u.email} · {u.role.toUpperCase()}
                      </div>
                    </div>
                    {u.role !== 'admin' && (
                      <button
                        type="button"
                        onClick={() =>
                          handleToggleUserRole(u.id, u.role === 'student' ? 'faculty' : 'student')
                        }
                        className="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-slate-900 px-3 py-1.5 text-[11px] font-medium text-slate-200 hover:bg-slate-800 whitespace-nowrap"
                      >
                        <UserCheck className="h-3.5 w-3.5 text-blue-400" />
                        Switch to {u.role === 'student' ? 'Faculty' : 'Student'}
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          <form
            onSubmit={handleOnboardUniversity}
            className="space-y-4 rounded-xl border border-slate-800 bg-[#0B101B] p-5 lg:col-span-5"
          >
            <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
              <Building2 className="h-4 w-4 text-blue-400" />
              <h3 className="font-display text-base font-semibold text-white">
                Onboard Partner University
              </h3>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label htmlFor="adm-code" className="block text-xs font-medium text-slate-300">
                  Code
                </label>
                <input
                  id="adm-code"
                  type="text"
                  required
                  value={uniCode}
                  onChange={(e) => setUniCode(e.target.value)}
                  placeholder="IITG"
                  className="mt-1 w-full rounded-lg border border-slate-800 bg-[#070A11] px-3 py-2 text-sm text-white focus:border-blue-500 focus:outline-none"
                />
              </div>
              <div className="col-span-2">
                <label htmlFor="adm-name" className="block text-xs font-medium text-slate-300">
                  Institution Name
                </label>
                <input
                  id="adm-name"
                  type="text"
                  required
                  value={uniName}
                  onChange={(e) => setUniName(e.target.value)}
                  placeholder="IIT Guwahati"
                  className="mt-1 w-full rounded-lg border border-slate-800 bg-[#070A11] px-3 py-2 text-sm text-white focus:border-blue-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="adm-city" className="block text-xs font-medium text-slate-300">
                  City
                </label>
                <input
                  id="adm-city"
                  type="text"
                  required
                  value={uniCity}
                  onChange={(e) => setUniCity(e.target.value)}
                  placeholder="Guwahati"
                  className="mt-1 w-full rounded-lg border border-slate-800 bg-[#070A11] px-3 py-2 text-sm text-white focus:border-blue-500 focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="adm-country" className="block text-xs font-medium text-slate-300">
                  Country
                </label>
                <input
                  id="adm-country"
                  type="text"
                  required
                  value={uniCountry}
                  onChange={(e) => setUniCountry(e.target.value)}
                  placeholder="India"
                  className="mt-1 w-full rounded-lg border border-slate-800 bg-[#070A11] px-3 py-2 text-sm text-white focus:border-blue-500 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label htmlFor="adm-region" className="block text-xs font-medium text-slate-300">
                Consortium Region
              </label>
              <select
                id="adm-region"
                value={uniRegion}
                onChange={(e) => setUniRegion(e.target.value as UniversityRegion)}
                className="mt-1 w-full rounded-lg border border-slate-800 bg-[#070A11] px-3 py-2 text-sm text-white focus:border-blue-500 focus:outline-none"
              >
                {REGIONS.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="submit"
              disabled={currentUser?.role !== 'admin' || submittingUni}
              className="w-full rounded-lg bg-amber-600 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-amber-500 disabled:opacity-50"
            >
              {submittingUni
                ? 'Onboarding...'
                : currentUser?.role === 'admin'
                ? 'Add University to Consortium'
                : 'Sign In as Admin to Onboard'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
