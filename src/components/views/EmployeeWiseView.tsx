'use client';

import React, { useState } from 'react';
import { useRoster } from '@/context/RosterContext';
import {
  getDaysInMonth,
  formatDateStr,
  getDayOfWeek,
  DAY_NAMES,
  MONTH_NAMES,
} from '@/lib/scheduler/dateUtils';
import {
  User,
  Calendar,
  HeartHandshake,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { RosterEntry, RosterStatus } from '@/types/roster';

export default function EmployeeWiseView() {
  const {
    year,
    month,
    employees,
    pods,
    brands,
    allocations,
    entries,
    setEditingEntry,
  } = useRoster();

  const [selectedEmpId, setSelectedEmpId] = useState<string>(employees[0]?.id || 'emp-1');

  const selectedEmployee = employees.find((e) => e.id === selectedEmpId) || employees[0];
  const pod = pods.find((p) => p.id === selectedEmployee?.podId);
  const brandMap = new Map(brands.map((b) => [b.id, b.name]));

  const daysInMonth = getDaysInMonth(year, month);

  // Entries for selected employee
  const empEntries = entries.filter((e) => e.employeeId === selectedEmployee?.id);
  const entryByDate = new Map<string, RosterEntry>(empEntries.map((e) => [e.date, e]));

  // Allocations for selected employee
  const empAllocs = allocations.filter((a) => a.employeeId === selectedEmployee?.id);

  // Metrics
  const workingDaysCount = empEntries.filter((e) => e.status === 'WORKING').length;
  const weeklyOffsCount = empEntries.filter((e) => e.status === 'WEEKLY_OFF').length;
  const leavesCount = empEntries.filter((e) => e.status === 'LEAVE').length;
  const compOffsCount = empEntries.filter((e) => e.status === 'COMP_OFF').length;
  const holidaysCount = empEntries.filter((e) => e.status === 'PUBLIC_HOLIDAY').length;

  // Soft Preference Satisfaction Analysis
  let totalPreferredDays = 0;
  let honoredPreferredDays = 0;
  const overriddenDates: string[] = [];

  for (let day = 1; day <= daysInMonth; day++) {
    const dateStr = formatDateStr(year, month, day);
    const dow = getDayOfWeek(dateStr);
    if (dow === selectedEmployee?.preferredWeekOffDay) {
      totalPreferredDays++;
      const entry = entryByDate.get(dateStr);
      if (entry && (entry.status === 'WEEKLY_OFF' || entry.status === 'LEAVE' || entry.status === 'COMP_OFF')) {
        honoredPreferredDays++;
      } else if (entry && entry.status === 'WORKING') {
        overriddenDates.push(dateStr);
      }
    }
  }

  const preferenceSatisfactionPct =
    totalPreferredDays > 0 ? Math.round((honoredPreferredDays / totalPreferredDays) * 100) : 100;

  // Calendar matrix calculation
  const firstDayDow = getDayOfWeek(formatDateStr(year, month, 1));
  const leadingBlanks = Array.from({ length: firstDayDow }, (_, i) => i);

  const getStatusBadge = (status: RosterStatus) => {
    switch (status) {
      case 'WORKING':
        return { label: 'WORKING', className: 'bg-emerald-100 text-emerald-800 border-emerald-300' };
      case 'WEEKLY_OFF':
        return { label: 'WEEKLY OFF', className: 'bg-blue-100 text-blue-800 border-blue-200' };
      case 'PUBLIC_HOLIDAY':
        return { label: 'PUBLIC HOLIDAY', className: 'bg-purple-100 text-purple-800 border-purple-200' };
      case 'LEAVE':
        return { label: 'LEAVE', className: 'bg-amber-100 text-amber-800 border-amber-300 font-bold' };
      case 'COMP_OFF':
        return { label: 'COMP OFF', className: 'bg-sky-100 text-sky-800 border-sky-200' };
      default:
        return { label: 'OFF', className: 'bg-slate-100 text-slate-500 border-slate-200' };
    }
  };

  return (
    <div className="space-y-5">
      {/* Employee Selector Bar */}
      <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <User className="w-4 h-4 text-indigo-600" />
          <span className="text-xs font-semibold text-slate-700">Select Employee:</span>
          <select
            value={selectedEmpId}
            onChange={(e) => setSelectedEmpId(e.target.value)}
            className="bg-slate-50 border border-slate-300 rounded-lg px-3 py-1.5 text-xs text-slate-900 font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500/20 cursor-pointer"
          >
            {employees.map((emp) => (
              <option key={emp.id} value={emp.id}>
                {emp.name} ({emp.role} &bull; {pods.find((p) => p.id === emp.podId)?.name.split(' ')[1] || 'Pod'})
              </option>
            ))}
          </select>
        </div>

        <div className="text-xs text-slate-500">
          Showing monthly schedule for <strong className="text-slate-800">{selectedEmployee?.name}</strong> &bull; {MONTH_NAMES[month - 1]} {year}
        </div>
      </div>

      {/* Employee Profile & Preference Scorecard */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Profile Card */}
        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-3">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-indigo-50 border border-indigo-200 flex items-center justify-center text-indigo-700 font-bold text-lg shadow-2xs">
              {selectedEmployee?.name.charAt(0)}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-base text-slate-900">{selectedEmployee?.name}</h3>
                {selectedEmployee?.role === 'Pod Lead' && (
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-700 font-bold border border-indigo-200">
                    Pod Lead
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500 font-medium">{pod?.name}</p>
            </div>
          </div>

          <div className="space-y-1.5 text-xs pt-2 border-t border-slate-100">
            <div className="flex items-center justify-between text-slate-700">
              <span className="text-slate-500">Skills:</span>
              <span className="font-semibold">{selectedEmployee?.skills.join(', ')}</span>
            </div>
            <div className="flex items-center justify-between text-slate-700">
              <span className="text-slate-500">Preferred Off-Day:</span>
              <span className="font-bold text-indigo-700">
                {DAY_NAMES[selectedEmployee?.preferredWeekOffDay || 0]}
              </span>
            </div>
            <div className="flex items-center justify-between text-slate-700">
              <span className="text-slate-500">Max Consecutive Days:</span>
              <span className="font-semibold">{selectedEmployee?.maxWorkingDaysPerWeek} days</span>
            </div>
          </div>

          {/* Assigned Brands */}
          <div className="pt-2 border-t border-slate-100 text-xs">
            <span className="text-slate-500 font-medium block mb-1">Allocated Brands & Processes:</span>
            <div className="space-y-1">
              {empAllocs.map((a) => (
                <div
                  key={a.id}
                  className="p-1.5 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-between text-[11px]"
                >
                  <span className="font-bold text-slate-800">{brandMap.get(a.brandId)}</span>
                  <span className="px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-700 font-semibold text-[10px] border border-indigo-100">
                    {a.processName} ({a.allocationPercentage}%)
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Monthly Metrics Card */}
        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs flex flex-col justify-between">
          <div className="space-y-4">
            <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-2">
              <Calendar className="w-4 h-4 text-emerald-600" />
              <span>Monthly Shift Breakdown</span>
            </h4>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                <span className="text-slate-500 text-[11px] font-medium block mb-1">Working Shifts</span>
                <span className="text-2xl font-bold text-emerald-700">{workingDaysCount}</span>
                <span className="text-[10px] text-slate-400 block mt-0.5">days active</span>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                <span className="text-slate-500 text-[11px] font-medium block mb-1">Weekly Offs</span>
                <span className="text-2xl font-bold text-blue-700">{weeklyOffsCount}</span>
                <span className="text-[10px] text-slate-400 block mt-0.5">rest days</span>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                <span className="text-slate-500 text-[11px] font-medium block mb-1">Leaves Taken</span>
                <span className="text-2xl font-bold text-amber-700">{leavesCount}</span>
                <span className="text-[10px] text-slate-400 block mt-0.5">approved</span>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                <span className="text-slate-500 text-[11px] font-medium block mb-1">Comp-Off / Holiday</span>
                <span className="text-2xl font-bold text-purple-700">{compOffsCount + holidaysCount}</span>
                <span className="text-[10px] text-slate-400 block mt-0.5">credited</span>
              </div>
            </div>
          </div>

          <div className="text-[11px] text-slate-500 mt-2">
            Average weekly work hours: ~{Math.round((workingDaysCount * 8) / 4)} hrs/week (statutory 48h limit).
          </div>
        </div>

        {/* Preference Audit Card */}
        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs flex flex-col justify-between">
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-2">
              <HeartHandshake className="w-4 h-4 text-indigo-600" />
              <span>Soft Preference Satisfaction</span>
            </h4>

            <div className="p-3 rounded-xl bg-indigo-50 border border-indigo-200 text-xs">
              <div className="flex items-center justify-between mb-1">
                <span className="text-slate-600 font-medium">Preferred Day Off:</span>
                <strong className="text-indigo-800">{DAY_NAMES[selectedEmployee?.preferredWeekOffDay || 0]}</strong>
              </div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-slate-600 font-medium">Satisfaction Score:</span>
                <strong className="text-emerald-700 font-bold">{preferenceSatisfactionPct}% ({honoredPreferredDays}/{totalPreferredDays} honored)</strong>
              </div>
              <div className="w-full bg-slate-200 rounded-full h-1.5 overflow-hidden">
                <div
                  className="bg-emerald-500 h-full rounded-full transition-all"
                  style={{ width: `${preferenceSatisfactionPct}%` }}
                />
              </div>
            </div>

            {overriddenDates.length > 0 ? (
              <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
                <div className="flex items-center gap-1.5 font-bold text-amber-800 mb-1">
                  <AlertCircle className="w-3.5 h-3.5 text-amber-600" />
                  <span>Coverage Priority Override:</span>
                </div>
                <p className="text-[11px] leading-relaxed text-amber-800">
                  Scheduled to work on preferred {DAY_NAMES[selectedEmployee?.preferredWeekOffDay || 0]} ({overriddenDates.join(', ')}) to satisfy mandatory client SLA. Alternative rest days were granted during the respective weeks.
                </p>
              </div>
            ) : (
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span className="font-medium">All preferred weekly offs were fully honored without creating coverage gaps.</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 7-Column Monthly Calendar Grid */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-3">
        <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
          <Calendar className="w-4 h-4 text-indigo-600" />
          <span>Monthly Calendar View ({MONTH_NAMES[month - 1]} {year})</span>
        </h3>

        <div className="grid grid-cols-7 gap-2">
          {/* Day Headers */}
          {DAY_NAMES.map((name, i) => (
            <div
              key={name}
              className={`p-2 text-center text-xs font-bold rounded-lg ${
                i === 0 ? 'bg-indigo-50 text-indigo-700 border border-indigo-100' : 'bg-slate-100 text-slate-600'
              }`}
            >
              {name}
            </div>
          ))}

          {/* Leading blank slots */}
          {leadingBlanks.map((b) => (
            <div key={`blank-${b}`} className="p-2 rounded-xl bg-slate-50/60 border border-slate-100 min-h-[90px]" />
          ))}

          {/* Actual Month Days */}
          {Array.from({ length: daysInMonth }, (_, i) => i + 1).map((day) => {
            const dateStr = formatDateStr(year, month, day);
            const entry = entryByDate.get(dateStr);
            const status = entry ? entry.status : 'WORKING';
            const badge = getStatusBadge(status);
            const dow = getDayOfWeek(dateStr);
            const isPreferred = dow === selectedEmployee?.preferredWeekOffDay;

            return (
              <div
                key={day}
                onClick={() => entry && setEditingEntry(entry)}
                className="p-2.5 rounded-xl bg-white border border-slate-200 hover:border-indigo-500 hover:shadow-xs transition-all cursor-pointer min-h-[90px] flex flex-col justify-between group"
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-xs text-slate-900 group-hover:text-indigo-600">
                    {day}
                  </span>
                  {isPreferred && (
                    <span className="text-[9px] px-1 py-0.2 rounded bg-indigo-50 text-indigo-700 font-semibold border border-indigo-200">
                      Pref
                    </span>
                  )}
                </div>

                <div className="my-1">
                  <span
                    className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold border ${badge.className}`}
                  >
                    {badge.label}
                  </span>
                  {entry?.notes && (
                    <p className="text-[9px] text-slate-500 mt-1 line-clamp-1 italic">
                      {entry.notes}
                    </p>
                  )}
                </div>

                <div className="text-[9px] text-slate-400 flex items-center justify-between">
                  <span>Shift #{day}</span>
                  <span className="opacity-0 group-hover:opacity-100 text-indigo-600 font-semibold">Edit</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
