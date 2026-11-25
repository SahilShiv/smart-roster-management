'use client';

import React from 'react';
import { useRoster } from '@/context/RosterContext';
import {
  getDaysInMonth,
  formatDateStr,
  getDayOfWeek,
  DAY_NAMES,
  isBrandOperatingOnDate,
} from '@/lib/scheduler/dateUtils';
import { Store, Check, AlertTriangle, Clock } from 'lucide-react';
import { RosterEntry } from '@/types/roster';

export default function BrandWiseView() {
  const {
    year,
    month,
    brands,
    pods,
    employees,
    requirements,
    allocations,
    entries,
    conflicts,
    holidays,
    setActiveConflictDrawer,
  } = useRoster();

  const daysInMonth = getDaysInMonth(year, month);
  const podMap = new Map(pods.map((p) => [p.id, p.name]));
  const empMap = new Map(employees.map((e) => [e.id, e]));

  // Index entries by `date_empId`
  const entryIndex = new Map<string, RosterEntry>();
  entries.forEach((e) => {
    entryIndex.set(`${e.date}_${e.employeeId}`, e);
  });

  return (
    <div className="space-y-4">
      {/* Header Info Banner */}
      <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <Store className="w-4 h-4 text-purple-600" />
            <span>Brand-Wise Coverage & SLA Health</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Monitoring daily operational coverage across all 15 D2C partner brands. 80% (12 brands) dedicated single-resource; 20% (3 brands) multi-resource.
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs">
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 font-medium">
            <Check className="w-3.5 h-3.5" />
            <span>Fully Covered</span>
          </div>
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 font-medium">
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>Coverage Gap (Click to Assign Backup)</span>
          </div>
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100 border border-slate-200 text-slate-500 font-medium">
            <Clock className="w-3.5 h-3.5" />
            <span>Closed / Off</span>
          </div>
        </div>
      </div>

      {/* Brands List Cards */}
      <div className="space-y-4">
        {brands.map((brand) => {
          const podName = podMap.get(brand.podId) || 'Unknown Pod';
          const brandReqs = requirements.filter((r) => r.brandId === brand.id);
          const brandAllocs = allocations.filter((a) => a.brandId === brand.id);
          const assignedEmpIds = Array.from(new Set(brandAllocs.map((a) => a.employeeId)));

          const isSingleResource = assignedEmpIds.length === 1;

          return (
            <div
              key={brand.id}
              className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4"
            >
              {/* Brand Top Header */}
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-purple-50 border border-purple-200 flex items-center justify-center text-purple-700 font-bold text-sm shadow-2xs">
                    {brand.name.charAt(0)}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-bold text-slate-900">{brand.name}</h3>
                      <span
                        className={`text-[10px] px-2 py-0.5 rounded-full font-bold border ${
                          isSingleResource
                            ? 'bg-indigo-50 text-indigo-700 border-indigo-200'
                            : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        }`}
                      >
                        {isSingleResource ? '80% Dedicated (1 Agent)' : '20% Multi-Resource Shared'}
                      </span>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200 font-medium">
                        {brand.operatingCalendarType}
                      </span>
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5 font-medium">
                      Pod: <span className="text-slate-800">{podName}</span> &bull; Assigned Staff:{' '}
                      <span className="text-slate-800">
                        {assignedEmpIds.map((id) => empMap.get(id)?.name).filter(Boolean).join(', ')}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Requirements Pills */}
                <div className="flex items-center gap-2 flex-wrap text-xs">
                  <span className="text-slate-500 font-medium text-[11px]">Processes:</span>
                  {brandReqs.map((req) => (
                    <span
                      key={req.id}
                      className="px-2 py-1 rounded-lg bg-slate-50 border border-slate-200 text-slate-800 text-xs flex items-center gap-1.5"
                    >
                      <strong className="text-indigo-600">{req.processName}</strong>
                      <span className="text-[10px] text-slate-500 font-medium">Min: {req.minStaffRequired}</span>
                      {req.overrideCalendarType && (
                        <span className="text-[9px] px-1 py-0.2 rounded bg-amber-100 text-amber-800 font-semibold border border-amber-200">
                          {req.overrideCalendarType}
                        </span>
                      )}
                    </span>
                  ))}
                </div>
              </div>

              {/* 30-Day Coverage Matrix for this Brand */}
              <div className="overflow-x-auto scrollbar-thin scrollbar-thumb-slate-300">
                <div className="flex items-center gap-1 min-w-max pb-1">
                  {Array.from({ length: daysInMonth }, (_, i) => i + 1).map((day) => {
                    const dateStr = formatDateStr(year, month, day);
                    const dow = getDayOfWeek(dateStr);

                    // Evaluate brand coverage on this date
                    let isOperating = false;
                    let hasCoverageGap = false;
                    let gapConflict: any = null;

                    for (const req of brandReqs) {
                      const { isOperating: reqOperating } = isBrandOperatingOnDate(dateStr, brand, req, holidays);
                      if (reqOperating) {
                        isOperating = true;

                        // Count working agents
                        const relevantAllocs = allocations.filter(
                          (a) => a.brandId === brand.id && a.processName === req.processName
                        );
                        let workingCount = 0;
                        relevantAllocs.forEach((a) => {
                          const entry = entryIndex.get(`${dateStr}_${a.employeeId}`);
                          if (entry && entry.status === 'WORKING') workingCount++;
                        });

                        if (workingCount < req.minStaffRequired) {
                          hasCoverageGap = true;
                          gapConflict = conflicts.find(
                            (c) => c.date === dateStr && c.brandId === brand.id && c.processName === req.processName
                          );
                        }
                      }
                    }

                    return (
                      <div
                        key={day}
                        className={`flex flex-col items-center justify-center p-1.5 rounded-lg border min-w-[34px] ${
                          !isOperating
                            ? 'bg-slate-100 border-slate-200 text-slate-400'
                            : hasCoverageGap
                            ? 'bg-rose-100 border-rose-300 text-rose-700 ring-2 ring-rose-500 cursor-pointer animate-pulse'
                            : 'bg-emerald-50 border-emerald-200 text-emerald-700'
                        }`}
                        onClick={() => {
                          if (hasCoverageGap && gapConflict) {
                            setActiveConflictDrawer(gapConflict);
                          }
                        }}
                        title={`${brand.name} on ${dateStr} (${DAY_NAMES[dow]}): ${
                          !isOperating
                            ? 'Closed / Off'
                            : hasCoverageGap
                            ? 'CRITICAL GAP: Understaffed! Click to resolve.'
                            : 'Fully Covered'
                        }`}
                      >
                        <span className="text-[9px] font-medium opacity-80">{DAY_NAMES[dow]}</span>
                        <span className="text-xs font-bold my-0.5">{day}</span>
                        <div className="w-4 h-4 flex items-center justify-center">
                          {!isOperating ? (
                            <span className="text-[10px] text-slate-400">&bull;</span>
                          ) : hasCoverageGap ? (
                            <AlertTriangle className="w-3.5 h-3.5 text-rose-600" />
                          ) : (
                            <Check className="w-3.5 h-3.5 text-emerald-600" />
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
