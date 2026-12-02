import React, { useMemo, useState } from 'react';
import { CheckCircle2, LayoutGrid, List, Search } from 'lucide-react';
import type { ProjectDomain, StudentProject, University } from '../../types/platform.ts';
import { TiltCard3D } from '../TiltCard3D.tsx';

interface ProjectsSectionProps {
  projects: StudentProject[];
  universities: University[];
  initialUniversityFilter: string | null;
  onClearUniversityFilter: () => void;
  onSelectProject: (project: StudentProject) => void;
}

const DOMAINS: ('All' | ProjectDomain)[] = [
  'All',
  'AI & Robotics',
  'Clean Energy',
  'Biotech & Health',
  'Aerospace',
  'Quantum & Security',
  'Civic Infrastructure',
  'Climate Systems',
  'EdTech & Accessibility',
];

export const ProjectsSection: React.FC<ProjectsSectionProps> = ({
  projects,
  universities,
  initialUniversityFilter,
  onClearUniversityFilter,
  onSelectProject,
}) => {
  const [domain, setDomain] = useState<'All' | ProjectDomain>('All');
  const [completionFilter, setCompletionFilter] = useState<'all' | 'completed' | 'active'>('all');
  const [viewMode, setViewMode] = useState<'3d-cards' | 'ledger'>('3d-cards');
  const [query, setQuery] = useState('');

  const uniMap = useMemo(() => {
    const map = new Map<string, University>();
    universities.forEach((u) => map.set(u.id, u));
    return map;
  }, [universities]);

  const activeUni = initialUniversityFilter ? uniMap.get(initialUniversityFilter) : undefined;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return projects.filter((p) => {
      if (initialUniversityFilter && p.universityId !== initialUniversityFilter) return false;
      if (domain !== 'All' && p.domain !== domain) return false;
      if (completionFilter === 'completed' && p.progress < 100) return false;
      if (completionFilter === 'active' && p.progress >= 100) return false;
      if (!q) return true;
      const u = uniMap.get(p.universityId);
      return (
        p.title.toLowerCase().includes(q) ||
        p.id.toLowerCase().includes(q) ||
        p.leadStudent.toLowerCase().includes(q) ||
        p.domain.toLowerCase().includes(q) ||
        (u && (u.name.toLowerCase().includes(q) || u.code.toLowerCase().includes(q)))
      );
    });
  }, [projects, initialUniversityFilter, domain, completionFilter, query, uniMap]);

  const completedCount = projects.filter((p) => p.progress >= 100).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 border-b border-slate-800 pb-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <div className="text-xs font-mono tabular-nums text-blue-400">
            CONSORTIUM REPOSITORY · {projects.length} STUDENT PROJECTS · {completedCount} AT 100%
          </div>
          <h1 className="mt-1 font-display text-3xl font-bold text-white text-balance">
            Inter-University Project Registry
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-slate-400">
            Explore all {projects.length} capstone and research initiatives across {universities.length} member universities.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search projects, IDs, leads..."
              aria-label="Search projects"
              className="w-full rounded-lg border border-slate-800 bg-[#0B101B] py-2 pl-9 pr-3 text-sm text-white placeholder-slate-500 focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-1 rounded-lg border border-slate-800 bg-[#0B101B] p-1">
            <button
              type="button"
              onClick={() => setViewMode('3d-cards')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap ${
                viewMode === '3d-cards' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              3D Deck
            </button>
            <button
              type="button"
              onClick={() => setViewMode('ledger')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap ${
                viewMode === 'ledger' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              <List className="h-3.5 w-3.5" />
              Ledger
            </button>
          </div>
        </div>
      </div>

      {/* Filters Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1 rounded-lg border border-slate-800 bg-[#0B101B] p-1">
          {DOMAINS.map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => setDomain(d)}
              className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                domain === d ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              {d}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1 rounded-lg border border-slate-800 bg-[#0B101B] p-1">
          {([
            { id: 'all', label: 'All Statuses' },
            { id: 'completed', label: '100% Completed' },
            { id: 'active', label: 'In Progress' },
          ] as const).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setCompletionFilter(item.id)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap ${
                completionFilter === item.id
                  ? item.id === 'completed'
                    ? 'bg-emerald-600 text-white'
                    : 'bg-blue-600 text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {activeUni && (
        <div className="flex items-center justify-between rounded-lg border border-blue-500/40 bg-blue-950/30 px-4 py-2.5 text-xs">
          <span className="text-blue-200">
            Filtered by university: <strong className="text-white">{activeUni.name}</strong> ({activeUni.code})
          </span>
          <button
            type="button"
            onClick={onClearUniversityFilter}
            className="font-medium text-blue-300 hover:text-white whitespace-nowrap"
          >
            Show All 50 Universities
          </button>
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-slate-800 bg-[#0B101B] p-10 text-center">
          <p className="font-display text-base font-semibold text-white">No projects found</p>
          <p className="mt-1 text-xs text-slate-400">Adjust your domain, completion status, or university filter.</p>
          <button
            type="button"
            onClick={() => {
              setDomain('All');
              setCompletionFilter('all');
              setQuery('');
              onClearUniversityFilter();
            }}
            className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500"
          >
            Reset Project Filters
          </button>
        </div>
      ) : viewMode === '3d-cards' ? (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((proj) => {
            const uni = uniMap.get(proj.universityId);
            const isCompleted = proj.progress >= 100;
            return (
              <TiltCard3D
                key={proj.id}
                highlightColor={isCompleted ? 'emerald' : 'blue'}
                onClick={() => onSelectProject(proj)}
                className={`flex flex-col justify-between rounded-xl border p-5 ${
                  proj.isMyProject
                    ? 'border-emerald-500/60 bg-[#0C141F]'
                    : 'border-slate-800 bg-[#0B101B]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between text-[11px] font-mono tabular-nums text-slate-400">
                    <span>
                      {proj.id} · {uni?.code || 'UNI'}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 font-semibold ${
                        isCompleted ? 'text-emerald-400' : 'text-blue-400'
                      }`}
                    >
                      {isCompleted && <CheckCircle2 className="h-3.5 w-3.5" />}
                      {proj.progress}%
                    </span>
                  </div>

                  <h2 className="mt-2 font-display text-base font-semibold text-white line-clamp-2">
                    {proj.isMyProject ? `My Project: ${proj.title}` : proj.title}
                  </h2>

                  <div className="mt-1 text-xs text-slate-400">
                    {proj.domain} · {uni?.name}
                  </div>

                  <p className="mt-3 text-xs leading-relaxed text-slate-300 line-clamp-2">
                    {proj.summary}
                  </p>
                </div>

                <div className="mt-4 border-t border-slate-800/80 pt-3">
                  <div className="flex items-center justify-between text-[11px] text-slate-400">
                    <span className="truncate pr-2">Lead: {proj.leadStudent}</span>
                    <span className="font-mono tabular-nums shrink-0 text-slate-300">
                      {proj.status}
                    </span>
                  </div>
                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                    <div
                      className={`h-full ${isCompleted ? 'bg-emerald-500' : 'bg-blue-500'}`}
                      style={{ width: `${proj.progress}%` }}
                    />
                  </div>
                </div>
              </TiltCard3D>
            );
          })}
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-800 bg-[#0B101B]">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-[11px] font-mono text-slate-400">
                <th className="px-4 py-3 font-medium">ID</th>
                <th className="px-4 py-3 font-medium">Project Title</th>
                <th className="px-4 py-3 font-medium">University</th>
                <th className="px-4 py-3 font-medium">Domain</th>
                <th className="px-4 py-3 font-medium">Lead Student</th>
                <th className="px-4 py-3 font-medium text-right">Completion</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {filtered.map((proj) => {
                const uni = uniMap.get(proj.universityId);
                const isCompleted = proj.progress >= 100;
                return (
                  <tr
                    key={proj.id}
                    onClick={() => onSelectProject(proj)}
                    className="cursor-pointer transition-colors hover:bg-slate-800/40"
                  >
                    <td className="px-4 py-3 font-mono tabular-nums text-slate-400 whitespace-nowrap">
                      {proj.id}
                    </td>
                    <td className="px-4 py-3 font-medium text-white">
                      {proj.isMyProject ? `My Project: ${proj.title}` : proj.title}
                    </td>
                    <td className="px-4 py-3 text-slate-300 whitespace-nowrap">
                      {uni?.code} · {uni?.city}
                    </td>
                    <td className="px-4 py-3 text-slate-400 whitespace-nowrap">{proj.domain}</td>
                    <td className="px-4 py-3 text-slate-300 whitespace-nowrap">{proj.leadStudent}</td>
                    <td
                      className={`px-4 py-3 text-right font-mono font-semibold tabular-nums whitespace-nowrap ${
                        isCompleted ? 'text-emerald-400' : 'text-blue-400'
                      }`}
                    >
                      {proj.progress}%
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
