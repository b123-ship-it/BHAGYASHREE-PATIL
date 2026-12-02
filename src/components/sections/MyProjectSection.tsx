import React, { useState } from 'react';
import { Award, CheckCircle2, Download, GraduationCap, ShieldCheck } from 'lucide-react';
import type { SafeUser, StudentProject, University } from '../../types/platform.ts';
import { ProjectModel3D } from '../ProjectModel3D.tsx';

interface MyProjectSectionProps {
  project: StudentProject;
  university: University | undefined;
  currentUser: SafeUser | null;
}

export const MyProjectSection: React.FC<MyProjectSectionProps> = ({
  project,
  university,
  currentUser,
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  const handleDownloadDossier = () => {
    const payload = {
      projectId: project.id,
      title: project.title,
      status: '100% Completed',
      progress: 100,
      university: university?.name || 'IIT Bombay',
      leadStudent: currentUser?.name || project.leadStudent,
      facultyAdvisor: project.facultyAdvisor,
      verifiedByFaculty: true,
      milestones: project.milestones,
      exportedAt: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${project.id}-100-percent-completion-report.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-8">
      {/* Header & 100% Completion Banner */}
      <div className="flex flex-col gap-4 border-b border-slate-800 pb-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs font-mono tabular-nums text-emerald-400">
            <span>MY PROJECT</span>
            <span aria-hidden="true">·</span>
            <span>{project.id}</span>
            <span aria-hidden="true">·</span>
            <span>100% COMPLETED &amp; FACULTY CERTIFIED</span>
          </div>
          <h1 className="mt-1 font-display text-3xl font-bold text-white text-balance">
            {project.title}
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-slate-300">
            {project.summary}
          </p>
        </div>

        <button
          type="button"
          onClick={handleDownloadDossier}
          className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-emerald-500 whitespace-nowrap shrink-0"
        >
          <Download className="h-4 w-4" />
          Export 100% Completion Dossier
        </button>
      </div>

      {/* Hero Split: Bespoke Isometric Prototype + 100% Verification Card */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-stretch">
        <div className="overflow-hidden rounded-xl border border-slate-800 bg-[#0B101B] lg:col-span-7">
          {project.imageUrl && !imgFailed ? (
            <img
              src={project.imageUrl}
              alt="My Project 100% Completed Prototype Rendering"
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="h-full min-h-[280px] w-full object-cover"
            />
          ) : (
            <div className="flex h-full min-h-[280px] flex-col items-center justify-center bg-gradient-to-br from-emerald-950/30 via-[#0B101B] to-slate-900 p-8 text-center">
              <Award className="h-12 w-12 text-emerald-400" />
              <div className="mt-3 font-display text-xl font-semibold text-white">
                {project.title}
              </div>
              <div className="mt-1 text-sm text-emerald-400">100% Completed Capstone Prototype</div>
            </div>
          )}
        </div>

        <div className="flex flex-col justify-between rounded-xl border border-emerald-500/40 bg-[#0B101B] p-6 lg:col-span-5">
          <div>
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400">
                <CheckCircle2 className="h-4 w-4" />
                Final Project Completion
              </span>
              <span className="font-mono text-2xl font-bold tabular-nums text-emerald-400">
                100%
              </span>
            </div>

            <div className="mt-3 h-3 w-full overflow-hidden rounded-full bg-slate-800">
              <div className="h-full w-full bg-emerald-500" />
            </div>

            <div className="mt-6 grid grid-cols-2 gap-4 border-t border-slate-800 pt-5 text-xs">
              <div>
                <div className="text-slate-400">Lead Student</div>
                <div className="mt-0.5 font-medium text-white">
                  {currentUser?.role === 'student' ? currentUser.name : project.leadStudent}
                </div>
              </div>
              <div>
                <div className="text-slate-400">Host Institution</div>
                <div className="mt-0.5 font-medium text-white">
                  {university?.code || 'IITB'} · {university?.city || 'Mumbai'}
                </div>
              </div>
              <div>
                <div className="text-slate-400">Milestones Cleared</div>
                <div className="mt-0.5 font-mono font-semibold tabular-nums text-emerald-400">
                  {project.milestones.length} / {project.milestones.length} (100%)
                </div>
              </div>
              <div>
                <div className="text-slate-400">Faculty Advisor</div>
                <div className="mt-0.5 inline-flex items-center gap-1 font-medium text-white">
                  <GraduationCap className="h-3.5 w-3.5 text-blue-400 shrink-0" />
                  <span>{project.facultyAdvisor}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 rounded-lg border border-emerald-500/30 bg-emerald-950/30 p-4">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-300">
              <ShieldCheck className="h-4 w-4" />
              Faculty Certification Remarks
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-200">
              {project.facultyNotes}
            </p>
          </div>
        </div>
      </div>

      {/* Interactive 3D Exploded Subsystem Inspector */}
      <ProjectModel3D milestones={project.milestones} />
    </div>
  );
};
