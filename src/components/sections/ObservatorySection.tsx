import React from 'react';
import { ArrowRight, Building2, CheckCircle2, FolderKanban, ShieldCheck } from 'lucide-react';
import type { SectionId, StudentProject, University } from '../../types/platform.ts';
import { CampusGalaxy3D } from '../CampusGalaxy3D.tsx';
import { TiltCard3D } from '../TiltCard3D.tsx';

interface ObservatorySectionProps {
  universities: University[];
  projects: StudentProject[];
  selectedProject: StudentProject | null;
  onSelectProject: (project: StudentProject) => void;
  onNavigate: (section: SectionId) => void;
}

export const ObservatorySection: React.FC<ObservatorySectionProps> = ({
  universities,
  projects,
  selectedProject,
  onSelectProject,
  onNavigate,
}) => {
  const completedCount = projects.filter((p) => p.progress >= 100).length;
  const myProject = projects.find((p) => p.isMyProject) ?? projects[0];

  return (
    <div className="space-y-8">
      {/* Primary 3D WebGL Spatial Observatory */}
      <CampusGalaxy3D
        universities={universities}
        projects={projects}
        selectedProject={selectedProject}
        onSelectProject={onSelectProject}
        onOpenMyProject={() => onNavigate('my-project')}
      />

      {/* Full-Width 4-Column Tabular KPI Strip directly below the 3D viewport */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-800 bg-[#0B101B] p-5">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Partner Institutions</span>
            <Building2 className="h-4 w-4 text-blue-400" />
          </div>
          <div className="mt-2 font-display text-3xl font-bold text-white tabular-nums">
            {universities.length}
          </div>
          <div className="mt-1 text-xs text-slate-400">
            Universities &amp; colleges across 4 regions
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#0B101B] p-5">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Consortium Projects</span>
            <FolderKanban className="h-4 w-4 text-blue-400" />
          </div>
          <div className="mt-2 font-display text-3xl font-bold text-white tabular-nums">
            {projects.length}
          </div>
          <div className="mt-1 text-xs text-slate-400 tabular-nums">
            {completedCount} verified at 100% completion
          </div>
        </div>

        <div className="rounded-xl border border-emerald-500/40 bg-[#0B101B] p-5">
          <div className="flex items-center justify-between text-xs text-emerald-300">
            <span>My Project Status</span>
            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          </div>
          <div className="mt-2 font-display text-3xl font-bold text-emerald-400 tabular-nums">
            {myProject?.progress ?? 100}%
          </div>
          <div className="mt-1 text-xs text-slate-300">
            Completed &amp; Faculty Certified
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#0B101B] p-5">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Governance Roles</span>
            <ShieldCheck className="h-4 w-4 text-blue-400" />
          </div>
          <div className="mt-2 font-display text-3xl font-bold text-white tabular-nums">
            3
          </div>
          <div className="mt-1 text-xs text-slate-400">
            Student · Faculty · Admin Portals
          </div>
        </div>
      </div>

      {/* Separated Section Launchpad with 3D Tilting Cards */}
      <div>
        <div className="mb-4 flex items-end justify-between">
          <div>
            <h3 className="font-display text-xl font-semibold text-white">
              Separated Platform Workspaces
            </h3>
            <p className="mt-0.5 text-sm text-slate-400">
              Navigate directly into each dedicated section for institutional directories, 40-project tracking, and role dashboards.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
          <TiltCard3D
            highlightColor="emerald"
            onClick={() => onNavigate('my-project')}
            className="rounded-xl border border-emerald-500/40 bg-[#0B101B] p-5"
          >
            <div className="text-xs font-mono tabular-nums text-emerald-400">
              100% COMPLETED · FLAGSHIP
            </div>
            <h4 className="mt-2 font-display text-lg font-semibold text-white">
              My Project Showcase
            </h4>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
              Inspect your 100% completed Autonomous Microgrid &amp; Robotic Docking Nexus with interactive 3D exploded subsystems.
            </p>
            <div className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-emerald-400">
              Open My Project <ArrowRight className="h-3.5 w-3.5" />
            </div>
          </TiltCard3D>

          <TiltCard3D
            highlightColor="blue"
            onClick={() => onNavigate('universities')}
            className="rounded-xl border border-slate-800 bg-[#0B101B] p-5"
          >
            <div className="text-xs font-mono tabular-nums text-blue-400">
              {universities.length} INSTITUTIONS
            </div>
            <h4 className="mt-2 font-display text-lg font-semibold text-white">
              Universities &amp; Colleges
            </h4>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
              Browse all 50 partner universities and institutes across India, North America, Europe, and Asia-Pacific.
            </p>
            <div className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-blue-400">
              Explore 50 Colleges <ArrowRight className="h-3.5 w-3.5" />
            </div>
          </TiltCard3D>

          <TiltCard3D
            highlightColor="blue"
            onClick={() => onNavigate('projects')}
            className="rounded-xl border border-slate-800 bg-[#0B101B] p-5"
          >
            <div className="text-xs font-mono tabular-nums text-blue-400">
              {projects.length} PROJECTS
            </div>
            <h4 className="mt-2 font-display text-lg font-semibold text-white">
              40-Project Registry
            </h4>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
              Filter all 40 multi-campus projects by research domain, progress stage, and faculty verification status.
            </p>
            <div className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-blue-400">
              Browse 40 Projects <ArrowRight className="h-3.5 w-3.5" />
            </div>
          </TiltCard3D>

          <TiltCard3D
            highlightColor="amber"
            onClick={() => onNavigate('dashboard')}
            className="rounded-xl border border-slate-800 bg-[#0B101B] p-5"
          >
            <div className="text-xs font-mono tabular-nums text-amber-400">
              ADMIN · FACULTY · STUDENT
            </div>
            <h4 className="mt-2 font-display text-lg font-semibold text-white">
              Role Dashboards
            </h4>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
              Submit capstone milestones as a Student, certify completions as Faculty, or govern the 50 universities as Admin.
            </p>
            <div className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-amber-400">
              Enter Dashboard <ArrowRight className="h-3.5 w-3.5" />
            </div>
          </TiltCard3D>
        </div>
      </div>
    </div>
  );
};
