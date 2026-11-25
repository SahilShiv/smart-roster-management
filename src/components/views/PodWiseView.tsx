'use client';

import React, { useState } from 'react';
import { useRoster } from '@/context/RosterContext';
import { getDaysInMonth, formatDateStr, getDayOfWeek, DAY_NAMES } from '@/lib/scheduler/dateUtils';
import { ShieldCheck, ChevronDown, ChevronUp } from 'lucide-react';
import { RosterEntry, RosterStatus } from '@/types/roster';

export default function PodWiseView() {
  const { year, month, pods, employees, brands, allocations, entries, setEditingEntry } = useRoster();
  const [expandedPodId, setExpandedPodId] = useState<string | null>('pod-1');

  const daysInMonth = getDaysInMonth(year, month);
  const brandMap = new Map(brands.map((b) => [b.id, b.name]));

  const entryIndex = new Map<string, RosterEntry>();
  entries.forEach((e) => {
    entryIndex.set(`${e.date}_${e.employeeId}`, e);
  });

  const getStatusBadge = (status: RosterStatus) => {
    switch (status) {
      case 'WORKING':
        return { label: 'W', className: 'bg-emerald-50 text-emerald-800 border-emerald-200' };
      case 'WEEKLY_OFF':
        return { label: 'Off', className: 'bg-slate-100 text-slate-500 border-slate-200' };
      case 'PUBLIC_HOLIDAY':
        return { label: 'Hol', className: 'bg-purple-50 text-purple-700 border-purple-200' };
      case 'LEAVE':
        return { label: 'Leave', className: 'bg-amber-100 text-amber-900 border-amber-300 font-bold' };
      case 'COMP_OFF':
        return { label: 'Comp', className: 'bg-sky-50 text-sky-800 border-sky-200' };
      default:
        return { label: '-', className: 'bg-slate-50 text-slate-400 border-slate-200' };
    }
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {pods.map((pod) => {
          const podEmployees = employees.filter((e) => e.podId === pod.id);
          const podLead = employees.find((e) => e.id === pod.podLeadId) || podEmployees[0];
          const isExpanded = expandedPodId === pod.id;
          const podBrands = brands.filter((b) => b.podId === pod.id);

          const podEmpIds = new Set(podEmployees.map((e) => e.id));
          const podEntries = entries.filter((e) => podEmpIds.has(e.employeeId));
          const workingCount = podEntries.filter((e) => e.status === 'WORKING').length;
          const leaveCount = podEntries.filter((e) => e.status === 'LEAVE' || e.status === 'COMP_OFF').length;

          return (
            <div
              key={pod.id}
              className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs"
            >
              <div
                onClick={() => setExpandedPodId(isExpanded ? null : pod.id)}
                className="p-4 flex items-center justify-between gap-3 bg-slate-50/70 cursor-pointer hover:bg-slate-100/60 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-700 font-bold">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-sm text-slate-900">{pod.name}</h3>
                    <div className="text-xs text-slate-500 mt-0.5">
                      Pod Lead: <strong className="text-slate-800">{podLead?.name}</strong> &bull; {podEmployees.length} Staff
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="text-right text-xs">
                    <div className="font-bold text-slate-800">{workingCount} Shifts</div>
                    <div className="text-[10px] text-slate-500">{leaveCount} Leaves</div>
                  </div>
                  <button className="p-1 rounded text-slate-400 hover:text-slate-700">
                    {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Brands overseen pill */}
              <div className="px-4 py-2 bg-white border-t border-slate-100 text-xs text-slate-500 flex items-center gap-1.5 flex-wrap">
                <span className="font-medium text-slate-400">Brands:</span>
                {podBrands.map((b) => (
                  <span key={b.id} className="px-2 py-0.5 rounded bg-slate-50 border border-slate-200 text-slate-700 font-medium">
                    {b.name}
                  </span>
                ))}
              </div>

              {/* Expanded Roster Matrix for this Pod */}
              {isExpanded && (
                <div className="p-3 border-t border-slate-200 overflow-x-auto scrollbar-thin scrollbar-thumb-slate-300">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead className="bg-slate-50 text-slate-500 border-b border-slate-200">
                      <tr>
                        <th className="p-2 min-w-[140px]">Staff</th>
                        {Array.from({ length: daysInMonth }, (_, i) => i + 1).map((day) => {
                          const dateStr = formatDateStr(year, month, day);
                          const dow = getDayOfWeek(dateStr);
                          return (
                            <th key={day} className="p-1 text-center min-w-[32px]">
                              <div className="text-[9px] text-slate-400">{DAY_NAMES[dow]}</div>
                              <div className="font-bold">{day}</div>
                            </th>
                          );
                        })}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {podEmployees.map((emp) => (
                        <tr key={emp.id} className="hover:bg-slate-50">
                          <td className="p-2 font-medium text-slate-800 whitespace-nowrap">
                            <div className="font-bold">{emp.name}</div>
                            <div className="text-[10px] text-slate-400">{emp.skills.join(', ')}</div>
                          </td>
                          {Array.from({ length: daysInMonth }, (_, i) => i + 1).map((day) => {
                            const dateStr = formatDateStr(year, month, day);
                            const entry = entryIndex.get(`${dateStr}_${emp.id}`);
                            const status = entry ? entry.status : 'WORKING';
                            const badge = getStatusBadge(status);

                            return (
                              <td key={day} className="p-1 text-center">
                                <button
                                  type="button"
                                  onClick={() => entry && setEditingEntry(entry)}
                                  className={`w-6 h-6 rounded border text-[10px] font-bold inline-flex items-center justify-center hover:scale-105 transition-all ${badge.className}`}
                                >
                                  {badge.label}
                                </button>
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
