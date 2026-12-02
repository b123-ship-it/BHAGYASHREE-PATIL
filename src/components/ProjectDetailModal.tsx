import React, { useState } from 'react';
import { Check, Cpu, GraduationCap, X } from 'lucide-react';
import type { StudentProject, University } from '../types/platform.ts';

interface ProjectDetailModalProps {
  project: StudentProject | null;
  university: University | undefined;
  onClose: () => void;
}

export const ProjectDetailModal: React.FC<ProjectDetailModalProps> = ({
  project,
  university,
  onClose,
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  if (!project) return null;

  const isCompleted = project.progress >= 100;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-detail-title"
    >
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-slate-800 bg-[#0B101B] p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-4 border-b border-slate-800 pb-4">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs font-mono tabular-nums text-slate-400">
              <span>{project.id}</span>
              <span aria-hidden="true">·</span>
              <span>{project.domain}</span>
              <span aria-hidden="true">·</span>
              <span>{university ? `${university.code} (${university.country})` : 'Consortium'}</span>
            </div>
            <h2 id="project-detail-title" className="mt-1 font-display text-xl font-semibold text-white">
              {project.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close project detail"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Visual Render or Clean Technical Fallback */}
        <div className="mt-4 overflow-hidden rounded-lg border border-slate-800 bg-[#070A11]">
          {project.imageUrl && !imgFailed ? (
            <img
              src={project.imageUrl}
              alt={project.title}
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="h-56 w-full object-cover"
            />
          ) : (
            <div className="flex h-44 flex-col items-center justify-center bg-gradient-to-br from-[#0B1324] via-[#090D18] to-[#0F172A] px-6 text-center">
              <Cpu className="h-8 w-8 text-blue-400" />
              <div className="mt-2 font-display text-sm font-semibold text-slate-200">
                {project.domain} Prototype Blueprint
              </div>
              <div className="mt-1 text-xs text-slate-400">
                {university?.name || 'Partner Institution'} · {project.semester}
              </div>
            </div>
          )}
        </div>

        {/* Completion Progress Strip */}
        <div className="mt-5 rounded-lg border border-slate-800 bg-[#070A11] p-4">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-slate-300">Completion Progress</span>
            <span
              className={`font-mono font-semibold tabular-nums ${
                isCompleted ? 'text-emerald-400' : 'text-blue-400'
              }`}
            >
              {project.progress}% — {project.status}
            </span>
          </div>
          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-800">
            <div
              className={`h-full transition-all duration-300 ${
                isCompleted ? 'bg-emerald-500' : 'bg-blue-500'
              }`}
              style={{ width: `${project.progress}%` }}
            />
          </div>
        </div>

        <p className="mt-4 text-sm leading-relaxed text-slate-300">{project.summary}</p>

        {/* Academic Metadata */}
        <div className="mt-5 grid grid-cols-1 gap-4 border-t border-slate-800 pt-4 sm:grid-cols-2">
          <div>
            <div className="text-xs text-slate-400">Lead Researcher</div>
            <div className="mt-0.5 text-sm font-medium text-white">{project.leadStudent}</div>
            <div className="text-xs text-slate-400">{project.leadStudentEmail}</div>
          </div>
          <div>
            <div className="text-xs text-slate-400">Faculty Mentor & Institution</div>
            <div className="mt-0.5 flex items-center gap-1.5 text-sm font-medium text-white">
              <GraduationCap className="h-4 w-4 text-blue-400 shrink-0" />
              <span>{project.facultyAdvisor}</span>
            </div>
            <div className="text-xs text-slate-400">{university?.name}</div>
          </div>
        </div>

        {/* Milestone Breakdown */}
        <div className="mt-5 border-t border-slate-800 pt-4">
          <h3 className="font-display text-sm font-semibold text-white">Milestone Verification</h3>
          <div className="mt-3 space-y-2">
            {project.milestones.map((ms, idx) => (
              <div
                key={ms.id}
                className="flex items-center justify-between gap-4 rounded-lg border border-slate-800/80 bg-[#070A11] px-3.5 py-2.5 text-xs"
              >
                <div className="min-w-0">
                  <div className="font-medium text-slate-200 truncate">
                    0{idx + 1}. {ms.title}
                  </div>
                  <div className="mt-0.5 text-[11px] text-slate-400 truncate">
                    {ms.deliverable}
                  </div>
                </div>
                <div
                  className={`inline-flex items-center gap-1 font-mono tabular-nums shrink-0 ${
                    ms.completed ? 'text-emerald-400' : 'text-slate-400'
                  }`}
                >
                  {ms.completed && <Check className="h-3.5 w-3.5" />}
                  {ms.progress}%
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Faculty Review Notes */}
        <div className="mt-5 rounded-lg border border-slate-800 bg-[#070A11] p-4">
          <div className="text-xs font-medium text-slate-400">Faculty Evaluation Notes</div>
          <p className="mt-1 text-xs leading-relaxed text-slate-200">{project.facultyNotes}</p>
        </div>
      </div>
    </div>
  );
};
