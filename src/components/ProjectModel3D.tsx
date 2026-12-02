import React, { useState } from 'react';
import { Check, Layers, RotateCcw } from 'lucide-react';
import type { ProjectMilestone } from '../types/platform.ts';

interface ProjectModel3DProps {
  milestones: ProjectMilestone[];
}

export const ProjectModel3D: React.FC<ProjectModel3DProps> = ({ milestones }) => {
  const [rotX, setRotX] = useState(56);
  const [rotZ, setRotZ] = useState(-34);
  const [explode, setExplode] = useState(34);
  const [dragging, setDragging] = useState(false);
  const [dragOrigin, setDragOrigin] = useState({ x: 0, y: 0, rx: 56, rz: -34 });
  const [activeLayer, setActiveLayer] = useState<number>(milestones.length - 1);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    setDragging(true);
    setDragOrigin({ x: e.clientX, y: e.clientY, rx: rotX, rz: rotZ });
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    const dx = e.clientX - dragOrigin.x;
    const dy = e.clientY - dragOrigin.y;
    setRotZ(dragOrigin.rz + dx * 0.45);
    setRotX(Math.max(22, Math.min(78, dragOrigin.rx - dy * 0.35)));
  };

  const handlePointerUp = () => {
    setDragging(false);
  };

  const layerColors = [
    'border-slate-500/40 bg-slate-900/90',
    'border-blue-500/40 bg-slate-900/90',
    'border-cyan-500/40 bg-slate-900/90',
    'border-indigo-500/40 bg-slate-900/90',
    'border-emerald-500/40 bg-slate-900/90',
    'border-emerald-400/60 bg-emerald-950/85',
  ];

  return (
    <div className="rounded-xl border border-slate-800 bg-[#0B101B] p-5">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800/80 pb-4">
        <div>
          <h3 className="font-display text-base font-semibold text-white">
            3D Architecture Stack — 6 Verified Subsystems
          </h3>
          <p className="mt-0.5 text-xs text-slate-400">
            Drag anywhere on the stage to orbit in 3D or separate layers to inspect each completed milestone.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setRotX(56);
            setRotZ(-34);
            setExplode(34);
          }}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:bg-slate-800 whitespace-nowrap shrink-0"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset Angle
        </button>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center">
        <div
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          className="relative flex h-[320px] select-none items-center justify-center overflow-hidden rounded-lg border border-slate-800/70 bg-[#070A11] lg:col-span-7 cursor-grab active:cursor-grabbing"
          style={{ perspective: '1000px' }}
        >
          <div
            className="relative h-44 w-56 preserve-3d transition-transform duration-75"
            style={{
              transform: `rotateX(${rotX}deg) rotateZ(${rotZ}deg)`,
            }}
          >
            {milestones.map((ms, idx) => {
              const offsetZ = (idx - (milestones.length - 1) / 2) * explode;
              const isSelected = activeLayer === idx;
              return (
                <button
                  key={ms.id}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveLayer(idx);
                  }}
                  style={{
                    transform: `translateZ(${offsetZ}px) scale(${isSelected ? 1.04 : 1})`,
                  }}
                  className={`absolute inset-0 flex flex-col justify-between rounded-xl border p-3.5 text-left transition-transform duration-200 ${
                    layerColors[idx % layerColors.length]
                  } ${isSelected ? 'ring-2 ring-emerald-400/80 shadow-lg shadow-emerald-950/50' : ''}`}
                >
                  <div className="flex items-center justify-between text-[11px] font-mono tabular-nums">
                    <span className="text-slate-400">LAYER 0{idx + 1}</span>
                    <span className="inline-flex items-center gap-1 font-semibold text-emerald-400">
                      <Check className="h-3 w-3" />
                      100%
                    </span>
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-white line-clamp-1">
                      {ms.title}
                    </div>
                    <div className="mt-0.5 text-[10px] text-slate-400 line-clamp-1">
                      {ms.deliverable}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-4 lg:col-span-5">
          <div>
            <div className="flex items-center justify-between text-xs text-slate-300">
              <span className="inline-flex items-center gap-1.5 font-medium">
                <Layers className="h-3.5 w-3.5 text-emerald-400" />
                3D Layer Separation
              </span>
              <span className="font-mono tabular-nums text-emerald-400">{explode}px</span>
            </div>
            <input
              type="range"
              min={12}
              max={52}
              value={explode}
              onChange={(e) => setExplode(Number(e.target.value))}
              aria-label="Explode 3D subsystem layers"
              className="mt-2 h-1.5 w-full cursor-pointer accent-emerald-500"
            />
          </div>

          <div className="space-y-2 border-t border-slate-800 pt-4">
            {milestones.map((ms, idx) => (
              <button
                key={ms.id}
                type="button"
                onClick={() => setActiveLayer(idx)}
                className={`flex w-full items-center justify-between rounded-lg border px-3 py-2 text-left text-xs transition-colors ${
                  activeLayer === idx
                    ? 'border-emerald-500/60 bg-emerald-500/10 text-white'
                    : 'border-slate-800 bg-slate-900/50 text-slate-300 hover:border-slate-700'
                }`}
              >
                <span className="truncate pr-3 font-medium">
                  0{idx + 1}. {ms.title}
                </span>
                <span className="font-mono tabular-nums text-emerald-400 shrink-0">
                  100%
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
