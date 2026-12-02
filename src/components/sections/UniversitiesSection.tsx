import React, { useMemo, useState } from 'react';
import { ArrowUpRight, MapPin, Search } from 'lucide-react';
import type { StudentProject, University, UniversityRegion } from '../../types/platform.ts';
import { TiltCard3D } from '../TiltCard3D.tsx';

interface UniversitiesSectionProps {
  universities: University[];
  projects: StudentProject[];
  onFilterProjectsByUniversity: (universityId: string) => void;
}

const REGIONS: ('All' | UniversityRegion)[] = [
  'All',
  'India Consortium',
  'North America',
  'Europe',
  'Asia-Pacific',
];

export const UniversitiesSection: React.FC<UniversitiesSectionProps> = ({
  universities,
  projects,
  onFilterProjectsByUniversity,
}) => {
  const [region, setRegion] = useState<'All' | UniversityRegion>('All');
  const [query, setQuery] = useState('');

  const projectCountMap = useMemo(() => {
    const map = new Map<string, number>();
    projects.forEach((p) => {
      map.set(p.universityId, (map.get(p.universityId) || 0) + 1);
    });
    return map;
  }, [projects]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return universities.filter((u) => {
      if (region !== 'All' && u.region !== region) return false;
      if (!q) return true;
      return (
        u.name.toLowerCase().includes(q) ||
        u.code.toLowerCase().includes(q) ||
        u.city.toLowerCase().includes(q) ||
        u.country.toLowerCase().includes(q)
      );
    });
  }, [universities, region, query]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 border-b border-slate-800 pb-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <div className="text-xs font-mono tabular-nums text-blue-400">
            INTER-UNIVERSITY NETWORK · {universities.length} MEMBER INSTITUTIONS
          </div>
          <h1 className="mt-1 font-display text-3xl font-bold text-white text-balance">
            Partner Universities &amp; Colleges
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-slate-400">
            All {universities.length} accredited engineering, science, and research universities participating in the shared student project consortium.
          </p>
        </div>

        <div className="relative w-full lg:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search 50 universities..."
            aria-label="Search universities"
            className="w-full rounded-lg border border-slate-800 bg-[#0B101B] py-2 pl-9 pr-3 text-sm text-white placeholder-slate-500 focus:border-blue-500 focus:outline-none"
          />
        </div>
      </div>

      {/* Region Filter Segmented Control */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1 rounded-lg border border-slate-800 bg-[#0B101B] p-1">
          {REGIONS.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setRegion(item)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                region === item
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {item}
            </button>
          ))}
        </div>

        <div className="text-xs font-mono tabular-nums text-slate-400">
          Showing {filtered.length} of {universities.length} universities
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-slate-800 bg-[#0B101B] p-10 text-center">
          <p className="font-display text-base font-semibold text-white">No universities match your search</p>
          <p className="mt-1 text-xs text-slate-400">Clear your region or search filter to view all 50 partner institutions.</p>
          <button
            type="button"
            onClick={() => {
              setRegion('All');
              setQuery('');
            }}
            className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((uni) => {
            const count = projectCountMap.get(uni.id) || 0;
            return (
              <TiltCard3D
                key={uni.id}
                onClick={() => onFilterProjectsByUniversity(uni.id)}
                className="rounded-xl border border-slate-800 bg-[#0B101B] p-5"
              >
                <div className="flex items-center justify-between text-xs font-mono tabular-nums text-slate-400">
                  <span className="text-blue-400 font-semibold">{uni.code}</span>
                  <span>{uni.tier}</span>
                </div>

                <h2 className="mt-2 font-display text-base font-semibold text-white line-clamp-1">
                  {uni.name}
                </h2>

                <div className="mt-1 flex items-center gap-1.5 text-xs text-slate-400">
                  <MapPin className="h-3.5 w-3.5 text-slate-500 shrink-0" />
                  <span>
                    {uni.city}, {uni.country} · {uni.region}
                  </span>
                </div>

                <div className="mt-4 grid grid-cols-3 gap-2 border-t border-slate-800/80 pt-3 text-xs tabular-nums">
                  <div>
                    <div className="text-[11px] text-slate-500">Faculty</div>
                    <div className="font-mono font-medium text-slate-200">{uni.facultyCount.toLocaleString()}</div>
                  </div>
                  <div>
                    <div className="text-[11px] text-slate-500">Students</div>
                    <div className="font-mono font-medium text-slate-200">{uni.studentCount.toLocaleString()}</div>
                  </div>
                  <div>
                    <div className="text-[11px] text-slate-500">Projects</div>
                    <div className="font-mono font-semibold text-emerald-400">{count}</div>
                  </div>
                </div>

                <div className="mt-3 flex items-center justify-end text-[11px] font-medium text-blue-400">
                  <span className="inline-flex items-center gap-1">
                    Inspect Projects <ArrowUpRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </TiltCard3D>
            );
          })}
        </div>
      )}
    </div>
  );
};
