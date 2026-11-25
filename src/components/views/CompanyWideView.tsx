'use client';

import React from 'react';
import { useRoster } from '@/context/RosterContext';
import {
  getDaysInMonth,
  formatDateStr,
  getDayOfWeek,
  DAY_NAMES,
  isPublicHoliday,
} from '@/lib/scheduler/dateUtils';
import {
  ShieldCheck,
  AlertCircle,
} from 'lucide-react';
import { RosterEntry, RosterStatus } from '@/types/roster';

export default function CompanyWideView() {
  const {
    year,
    month,
    employees,
    pods,
    entries,
    conflicts,
    holidays,
    filterPodId,
    searchQuery,
    setEditingEntry,
    setActiveConflictDrawer,
  } = useRoster();

  const daysInMonth = getDaysInMonth(year, month);
  const podMap = new Map(pods.map((p) => [p.id, p.name]));

  // Index entries by `date_empId`
  const entryIndex = new Map<string, RosterEntry>();
  entries.forEach((e) => {
    entryIndex.set(`${e.date}_${e.employeeId}`, e);
  });

  // Index conflicts by date and employee
  const conflictByDateEmp = new Map<string, any>();
  conflicts.forEach((c) => {
    if (c.employeeId) {
      conflictByDateEmp.set(`${c.date}_${c.employeeId}`, c);
    }
  });

  // Filter employees
  const filteredEmployees = employees.filter((emp) => {
    // Pod filter
    if (filterPodId !== 'ALL' && emp.podId !== filterPodId) return false;

    // Search query filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const podName = (podMap.get(emp.podId) || '').toLowerCase();
      const matchesName = emp.name.toLowerCase().includes(q);
      const matchesPod = podName.includes(q);
      const matchesSkill = emp.skills.some((s) => s.toLowerCase().includes(q));
      if (!matchesName && !matchesPod && !matchesSkill) return false;
    }

    return true;
  });

  const getStatusBadge = (status: RosterStatus) => {
    switch (status) {
      case 'WORKING':
        return {
          label: 'W',
          title: 'Working',
          className: 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100',
        };
      case 'WEEKLY_OFF':
        return {
          label: 'Off',
          title: 'Weekly Off (Rest Day)',
          className: 'bg-slate-100 text-slate-500 border-slate-200 hover:bg-slate-200',
        };
      case 'PUBLIC_HOLIDAY':
        return {
          label: 'Hol',
          title: 'Public Holiday',
          className: 'bg-purple-50 text-purple-700 border-purple-200 hover:bg-purple-100',
        };
      case 'LEAVE':
        return {
          label: 'Leave',
          title: 'Approved Leave',
          className: 'bg-amber-100 text-amber-900 border-amber-300 hover:bg-amber-200 font-bold',
        };
      case 'COMP_OFF':
        return {
          label: 'Comp',
          title: 'Compensatory Off',
          className: 'bg-sky-50 text-sky-800 border-sky-200 hover:bg-sky-100',
        };
      default:
        return {
          label: '-',
          title: 'Off',
          className: 'bg-slate-50 text-slate-400 border-slate-200',
        };
    }
  };

  return (
    <div className="bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden flex flex-col">
      {/* Friendly Guide & Legend */}
      <div className="p-3.5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 bg-slate-50/70 text-xs">
        <div className="flex items-center gap-2 text-slate-600 font-medium">
          <span>Click any shift cell to edit status or assign backup.</span>
        </div>

        {/* Intuitive Legend */}
        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex items-center gap-1.5 px-2 py-0.5 rounded bg-white border border-slate-200 text-slate-700">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
            <span className="font-semibold">Working</span>
          </div>
          <div className="flex items-center gap-1.5 px-2 py-0.5 rounded bg-white border border-slate-200 text-slate-700">
            <span className="w-2.5 h-2.5 rounded-full bg-slate-300" />
            <span>Weekly Off</span>
          </div>
          <div className="flex items-center gap-1.5 px-2 py-0.5 rounded bg-white border border-slate-200 text-slate-700">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
            <span className="font-semibold text-amber-900">Leave</span>
          </div>
          <div className="flex items-center gap-1.5 px-2 py-0.5 rounded bg-white border border-slate-200 text-slate-700">
            <span className="w-2.5 h-2.5 rounded-full bg-purple-500" />
            <span>Holiday</span>
          </div>
          <div className="flex items-center gap-1.5 px-2 py-0.5 rounded bg-rose-50 border border-rose-200 text-rose-700">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-600 animate-pulse" />
            <span className="font-bold">Coverage Gap</span>
          </div>
        </div>
      </div>

      {/* Roster Grid Table with Horizontal Scroll */}
      <div className="overflow-x-auto max-h-[70vh] scrollbar-thin scrollbar-thumb-slate-300">
        <table className="w-full text-left border-collapse text-xs">
          {/* Table Head */}
          <thead className="bg-slate-100 sticky top-0 z-20 border-b border-slate-200 text-slate-700 font-semibold select-none">
            <tr>
              {/* Sticky Employee Column */}
              <th className="p-3 sticky left-0 z-30 bg-slate-100 min-w-[220px] border-r border-slate-200">
                Staff Member
              </th>

              {/* Day Columns */}
              {Array.from({ length: daysInMonth }, (_, i) => i + 1).map((day) => {
                const dateStr = formatDateStr(year, month, day);
                const dow = getDayOfWeek(dateStr);
                const isSun = dow === 0;
                const isSat = dow === 6;
                const holiday = isPublicHoliday(dateStr, holidays);

                return (
                  <th
                    key={day}
                    className={`p-1 text-center min-w-[40px] border-r border-slate-200 ${
                      isSun
                        ? 'bg-indigo-50/80 text-indigo-900'
                        : isSat
                        ? 'bg-slate-50 text-slate-800'
                        : ''
                    }`}
                    title={holiday ? `Public Holiday: ${holiday.name}` : undefined}
                  >
                    <div className="text-[10px] text-slate-500 font-medium">{DAY_NAMES[dow]}</div>
                    <div className="text-xs font-bold tabular-nums flex items-center justify-center gap-0.5">
                      <span>{day}</span>
                      {holiday && <span className="w-1.5 h-1.5 rounded-full bg-purple-600 shrink-0" />}
                    </div>
                  </th>
                );
              })}

              {/* Metrics column */}
              <th className="p-3 text-center min-w-[85px] bg-slate-100 border-l border-slate-200">
                Total Shifts
              </th>
            </tr>
          </thead>

          {/* Table Body */}
          <tbody className="divide-y divide-slate-100 bg-white">
            {filteredEmployees.length === 0 ? (
              <tr>
                <td colSpan={daysInMonth + 2} className="p-10 text-center text-slate-500 font-medium">
                  No staff members match your search or filter.
                </td>
              </tr>
            ) : (
              filteredEmployees.map((emp) => {
                const podName = podMap.get(emp.podId) || 'General Pod';
                const empEntries = entries.filter((e) => e.employeeId === emp.id);
                const workingDaysCount = empEntries.filter((e) => e.status === 'WORKING').length;

                return (
                  <tr key={emp.id} className="hover:bg-slate-50/80 transition-colors group">
                    {/* Employee Info Header Column (Sticky) */}
                    <td className="p-2.5 sticky left-0 z-10 bg-white group-hover:bg-slate-50 border-r border-slate-200 min-w-[220px]">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-md bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-700 shrink-0 font-bold text-[11px]">
                          {emp.role === 'Pod Lead' ? (
                            <ShieldCheck className="w-3.5 h-3.5 text-indigo-600" />
                          ) : (
                            emp.name.split(' ').map((n) => n[0]).join('')
                          )}
                        </div>
                        <div className="truncate">
                          <div className="font-bold text-slate-900 flex items-center gap-1.5 leading-tight">
                            <span className="truncate">{emp.name}</span>
                            {emp.role === 'Pod Lead' && (
                              <span className="px-1.5 py-0.2 rounded text-[9px] bg-indigo-50 text-indigo-700 font-bold border border-indigo-200 shrink-0">
                                Lead
                              </span>
                            )}
                          </div>
                          <div className="text-[10px] text-slate-500 truncate mt-0.5">
                            {podName.split('(')[0].trim()} &bull; {emp.skills.join(', ')}
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* Day Cells */}
                    {Array.from({ length: daysInMonth }, (_, i) => i + 1).map((day) => {
                      const dateStr = formatDateStr(year, month, day);
                      const entry = entryIndex.get(`${dateStr}_${emp.id}`);
                      const status = entry ? entry.status : 'WORKING';
                      const badge = getStatusBadge(status);
                      const conflict = conflictByDateEmp.get(`${dateStr}_${emp.id}`);
                      const dow = getDayOfWeek(dateStr);
                      const isSun = dow === 0;

                      return (
                        <td
                          key={day}
                          className={`p-1 text-center border-r border-slate-100 transition-colors ${
                            isSun ? 'bg-indigo-50/15' : ''
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => {
                              if (conflict) {
                                setActiveConflictDrawer(conflict);
                              } else if (entry) {
                                setEditingEntry(entry);
                              }
                            }}
                            title={`${emp.name} on ${dateStr}: ${badge.title}${
                              conflict ? ` (Conflict: ${conflict.severity})` : ''
                            } • Click to change`}
                            className={`w-7 h-7 rounded text-[10px] font-bold border inline-flex items-center justify-center transition-all hover:scale-105 cursor-pointer relative ${
                              badge.className
                            } ${
                              conflict ? 'ring-2 ring-rose-500 font-black' : ''
                            }`}
                          >
                            {badge.label}
                            {conflict && (
                              <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-rose-600 animate-ping" />
                            )}
                          </button>
                        </td>
                      );
                    })}

                    {/* Total Working Days Metric */}
                    <td className="p-2 text-center font-bold text-slate-800 border-l border-slate-200 tabular-nums">
                      <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 text-xs font-bold border border-slate-200">
                        {workingDaysCount}d
                      </span>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
