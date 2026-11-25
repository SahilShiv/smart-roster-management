'use client';

import React, { useState } from 'react';
import { useRoster } from '@/context/RosterContext';
import { getDaysInMonth, formatDateStr, getDayOfWeek, DAY_NAMES } from '@/lib/scheduler/dateUtils';
import { Users2, ShieldCheck, ChevronDown, ChevronUp } from 'lucide-react';
import { RosterEntry, RosterStatus } from '@/types/roster';

export default function PodWiseView() {
  const { year, month, pods, employees, brands, allocations, entries, setEditingEntry } = useRoster();
  const [expandedPodId, setExpandedPodId] = useState<string | null>('pod-1');

  const daysInMonth = getDaysInMonth(year, month);
  const brandMap = new Map(brands.map((b) => [b.id, b.name]));

  // Index entries by `date_empId`
  const entryIndex = new Map<string, RosterEntry>();
  entries.forEach((e) => {
    entryIndex.set(`${e.date}_${e.employeeId}`, e);
  });

  const getStatusBadge = (status: RosterStatus) => {
    switch (status) {
      case 'WORKING':
        return { label: 'W', className: 'bg-emerald-100 text-emerald-800 border-emerald-300' };
      case 'WEEKLY_OFF':
        return { label: 'WO', className: 'bg-blue-100 text-blue-800 border-blue-200' };
      case 'PUBLIC_HOLIDAY':
        return { label: 'PH', className: 'bg-purple-100 text-purple-800 border-purple-200' };
      case 'LEAVE':
        return { label: 'LV', className: 'bg-amber-100 text-amber-800 border-amber-300 font-bold' };
      case 'COMP_OFF':
        return { label: 'CO', className: 'bg-sky-100 text-sky-800 border-sky-200' };
      default:
        return { label: '-', className: 'bg-slate-100 text-slate-500 border-slate-200' };
    }
  };

  return (
    <div className="space-y-4">
      {/* Overview header */}
      <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-xs flex items-center justify-between">
        <div>
          <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <Users2 className="w-4 h-4 text-indigo-600" />
            <span>Operational Pods Overview</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            4 Operational Pods oversee specific brand verticals, each managed by a dedicated Pod Lead.
          </p>
        </div>
        <div className="text-xs text-slate-600 font-medium">
          Showing 4 Pods &bull; 32 Total Staff
        </div>
      </div>

      {/* Pod Cards */}
      <div className="space-y-4">
        {pods.map((pod) => {
          const podEmployees = employees.filter((e) => e.podId === pod.id);
          const podLead = employees.find((e) => e.id === pod.podLeadId) || podEmployees[0];
          const isExpanded = expandedPodId === pod.id;

          // Pod brands
          const podBrands = brands.filter((b) => b.podId === pod.id);

          // Calculate Pod utilization
          const podEmpIds = new Set(podEmployees.map((e) => e.id));
          const podEntries = entries.filter((e) => podEmpIds.has(e.employeeId));
          const workingCount = podEntries.filter((e) => e.status === 'WORKING').length;
          const leaveCount = podEntries.filter((e) => e.status === 'LEAVE' || e.status === 'COMP_OFF').length;
          const weeklyOffCount = podEntries.filter((e) => e.status === 'WEEKLY_OFF').length;

          return (
            <div
              key={pod.id}
              className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs transition-all"
            >
              {/* Pod Header Bar */}
              <div
                onClick={() => setExpandedPodId(isExpanded ? null : pod.id)}
                className="p-4 flex flex-wrap items-center justify-between gap-3 bg-slate-50/70 cursor-pointer hover:bg-slate-100/60 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-200 flex items-center justify-center text-indigo-600">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
                      <span>{pod.name}</span>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-white text-slate-700 border border-slate-200 font-semibold shadow-2xs">
                        {podEmployees.length} Staff Members
                      </span>
                    </h3>
                    <div className="text-xs text-slate-500 flex items-center gap-2 mt-0.5 font-medium">
                      <span>Pod Lead: <strong className="text-slate-800">{podLead?.name}</strong></span>
                      <span>&bull;</span>
                      <span>Brands: <strong className="text-slate-800">{podBrands.map((b) => b.name).join(', ')}</strong></span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  {/* Utilization Metrics */}
                  <div className="flex items-center gap-3 text-xs">
                    <div className="text-right">
                      <div className="font-bold text-emerald-700">{workingCount} Shifts</div>
                      <div className="text-[10px] text-slate-500">Active Working</div>
                    </div>
                    <div className="text-right">
                      <div className="font-bold text-blue-700">{weeklyOffCount} Offs</div>
                      <div className="text-[10px] text-slate-500">Backup Capacity</div>
                    </div>
                    <div className="text-right">
                      <div className="font-bold text-amber-700">{leaveCount} Leaves</div>
                      <div className="text-[10px] text-slate-500">Total Leaves</div>
                    </div>
                  </div>

                  <button className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 bg-white border border-slate-200 shadow-2xs">
                    {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Expandable Pod Schedule Matrix */}
              {isExpanded && (
                <div className="p-4 border-t border-slate-200 bg-white">
                  <div className="overflow-x-auto max-h-[50vh] scrollbar-thin scrollbar-thumb-slate-300">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead className="bg-slate-100 sticky top-0 z-10 text-slate-700 border-b border-slate-200">
                        <tr>
                          <th className="p-2.5 min-w-[200px]">Agent</th>
                          <th className="p-2.5 min-w-[140px]">Allocated Brands</th>
                          {Array.from({ length: daysInMonth }, (_, i) => i + 1).map((day) => {
                            const dateStr = formatDateStr(year, month, day);
                            const dow = getDayOfWeek(dateStr);
                            return (
                              <th key={day} className="p-1 text-center min-w-[34px]">
                                <div className="text-[9px] text-slate-500">{DAY_NAMES[dow]}</div>
                                <div className="font-bold">{day}</div>
                              </th>
                            );
                          })}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {podEmployees.map((emp) => {
                          const empAllocs = allocations.filter((a) => a.employeeId === emp.id);
                          const brandNames = Array.from(
                            new Set(empAllocs.map((a) => brandMap.get(a.brandId) || a.brandId))
                          ).join(', ');

                          return (
                            <tr key={emp.id} className="hover:bg-indigo-50/20">
                              <td className="p-2 font-medium text-slate-800">
                                <div className="flex items-center gap-1.5">
                                  <span className="font-bold">{emp.name}</span>
                                  {emp.role === 'Pod Lead' && (
                                    <span className="text-[9px] px-1 py-0.2 rounded bg-indigo-100 text-indigo-700 font-bold">
                                      Lead
                                    </span>
                                  )}
                                </div>
                                <div className="text-[10px] text-slate-500">Skills: {emp.skills.join(', ')}</div>
                              </td>
                              <td className="p-2 text-[11px] text-slate-600 font-medium">
                                {brandNames || 'General'}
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
                                      className={`w-6 h-6 rounded border text-[10px] font-bold inline-flex items-center justify-center hover:scale-110 transition-transform ${badge.className}`}
                                    >
                                      {badge.label}
                                    </button>
                                  </td>
                                );
                              })}
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
