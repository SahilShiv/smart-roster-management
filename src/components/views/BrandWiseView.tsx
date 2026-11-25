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
import { Store, Check, AlertTriangle, ArrowRight } from 'lucide-react';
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

  const getCalendarLabel = (calType: string) => {
    switch (calType) {
      case '365_DAYS':
        return 'Operates 365 Days';
      case 'NO_PUBLIC_HOLIDAYS':
        return 'Sundays Open • Holidays Off';
      case 'NO_SUNDAYS_AND_HOLIDAYS':
        return 'Sundays & Holidays Off';
      default:
        return calType;
    }
  };

  return (
    <div className="space-y-4">
      {/* Brands List Cards */}
      <div className="space-y-3">
        {brands.map((brand) => {
          const podName = podMap.get(brand.podId) || 'General Pod';
          const brandReqs = requirements.filter((r) => r.brandId === brand.id);
          const brandAllocs = allocations.filter((a) => a.brandId === brand.id);
          const assignedEmpIds = Array.from(new Set(brandAllocs.map((a) => a.employeeId)));
          const isSingleResource = assignedEmpIds.length === 1;

          // Find if this brand has any active conflicts this month
          const brandConflicts = conflicts.filter(
            (c) => c.brandId === brand.id && c.severity === 'CRITICAL_COVERAGE_GAP'
          );
          const hasGap = brandConflicts.length > 0;

          return (
            <div
              key={brand.id}
              className={`bg-white border rounded-xl p-4 shadow-xs transition-all ${
                hasGap ? 'border-amber-300 ring-1 ring-amber-300/50' : 'border-slate-200'
              }`}
            >
              {/* Brand Top Header */}
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-purple-50 border border-purple-100 flex items-center justify-center text-purple-700 font-bold text-sm">
                    {brand.name.charAt(0)}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-bold text-slate-900">{brand.name}</h3>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 font-medium">
                        {isSingleResource ? '1 Dedicated Agent (80% Rule)' : `${assignedEmpIds.length} Shared Staff`}
                      </span>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 font-medium">
                        {getCalendarLabel(brand.operatingCalendarType)}
                      </span>
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5">
                      {podName.split('(')[0].trim()} &bull; Assigned:{' '}
                      <span className="text-slate-800 font-semibold">
                        {assignedEmpIds.map((id) => empMap.get(id)?.name).filter(Boolean).join(', ')}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Right side alert or requirement summary */}
                <div>
                  {hasGap ? (
                    <button
                      onClick={() => setActiveConflictDrawer(brandConflicts[0])}
                      className="px-3 py-1.5 rounded-lg text-xs font-bold bg-amber-500 hover:bg-amber-600 text-white flex items-center gap-1.5 shadow-2xs transition-colors cursor-pointer"
                    >
                      <AlertTriangle className="w-3.5 h-3.5" />
                      <span>{brandConflicts.length} Gap Needs Backup</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  ) : (
                    <div className="flex items-center gap-1 text-xs text-emerald-700 font-semibold px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200">
                      <Check className="w-3.5 h-3.5" />
                      <span>Fully Staffed</span>
                    </div>
                  )}
                </div>
              </div>

              {/* 30-Day Coverage Timeline */}
              <div className="pt-3 overflow-x-auto scrollbar-thin scrollbar-thumb-slate-300">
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
                        onClick={() => {
                          if (hasCoverageGap && gapConflict) {
                            setActiveConflictDrawer(gapConflict);
                          }
                        }}
                        className={`flex flex-col items-center justify-center p-1 rounded-md border min-w-[34px] transition-all ${
                          !isOperating
                            ? 'bg-slate-50 border-slate-200 text-slate-400'
                            : hasCoverageGap
                            ? 'bg-amber-100 border-amber-400 text-amber-900 ring-2 ring-amber-500/80 cursor-pointer animate-pulse font-bold'
                            : 'bg-emerald-50 border-emerald-200 text-emerald-700'
                        }`}
                        title={`${brand.name} on ${dateStr} (${DAY_NAMES[dow]}): ${
                          !isOperating
                            ? 'Closed'
                            : hasCoverageGap
                            ? 'Shortfall: Click to assign backup staff'
                            : 'Covered'
                        }`}
                      >
                        <span className="text-[9px] opacity-75">{DAY_NAMES[dow]}</span>
                        <span className="text-xs font-bold my-0.5">{day}</span>
                        <div className="w-3.5 h-3.5 flex items-center justify-center">
                          {!isOperating ? (
                            <span className="text-[10px] text-slate-400">&bull;</span>
                          ) : hasCoverageGap ? (
                            <AlertTriangle className="w-3 h-3 text-amber-700" />
                          ) : (
                            <Check className="w-3 h-3 text-emerald-600" />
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
