'use client';

import React from 'react';
import { useRoster } from '@/context/RosterContext';
import { MONTH_NAMES } from '@/lib/scheduler/dateUtils';
import { exportRosterToCSV } from '@/lib/exportCsv';
import {
  ChevronLeft,
  ChevronRight,
  Search,
  Filter,
  Download,
  ShieldAlert,
  X,
} from 'lucide-react';

export default function TopControlBar() {
  const {
    year,
    month,
    setYearAndMonth,
    pods,
    filterPodId,
    setFilterPodId,
    filterSeverity,
    setFilterSeverity,
    searchQuery,
    setSearchQuery,
    employees,
    entries,
    conflicts,
    notify,
  } = useRoster();

  const handlePrevMonth = () => {
    if (month === 1) {
      setYearAndMonth(year - 1, 12);
    } else {
      setYearAndMonth(year, month - 1);
    }
  };

  const handleNextMonth = () => {
    if (month === 12) {
      setYearAndMonth(year + 1, 1);
    } else {
      setYearAndMonth(year, month + 1);
    }
  };

  const handleExport = () => {
    exportRosterToCSV(year, month, employees, pods, entries);
    notify('CSV Export Ready', `Downloaded roster for ${MONTH_NAMES[month - 1]} ${year}.`, 'info');
  };

  const criticalGaps = conflicts.filter((c) => c.severity === 'CRITICAL_COVERAGE_GAP').length;

  return (
    <div className="bg-white border border-slate-200/90 rounded-xl p-3 mb-6 flex flex-wrap items-center justify-between gap-3 shadow-2xs">
      {/* Month / Year Navigator */}
      <div className="flex items-center gap-2">
        <div className="flex items-center bg-slate-100/90 rounded-lg p-0.5 border border-slate-200">
          <button
            onClick={handlePrevMonth}
            title="Previous Month"
            className="p-1.5 rounded-md hover:bg-white text-slate-600 hover:text-slate-900 transition-colors shadow-2xs"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <div className="px-3 text-xs font-bold text-slate-900 tracking-wide min-w-[130px] text-center select-none">
            {MONTH_NAMES[month - 1]} {year}
          </div>
          <button
            onClick={handleNextMonth}
            title="Next Month"
            className="p-1.5 rounded-md hover:bg-white text-slate-600 hover:text-slate-900 transition-colors shadow-2xs"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Search Input */}
      <div className="flex-1 min-w-[200px] max-w-sm">
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search employee, brand, or skill..."
            className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-8 pr-7 py-1.5 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/10 transition-all font-medium"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
            >
              <X className="w-3 h-3" />
            </button>
          )}
        </div>
      </div>

      {/* Filters & Export */}
      <div className="flex items-center gap-2 flex-wrap">
        {/* Pod Filter */}
        <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1 text-xs">
          <Filter className="w-3.5 h-3.5 text-slate-400" />
          <span className="text-slate-500 font-medium">Pod:</span>
          <select
            value={filterPodId}
            onChange={(e) => setFilterPodId(e.target.value)}
            className="bg-transparent text-slate-800 font-bold focus:outline-none cursor-pointer"
          >
            <option value="ALL">All Pods</option>
            {pods.map((pod) => (
              <option key={pod.id} value={pod.id}>
                {pod.name.split(' ')[1] || pod.name}
              </option>
            ))}
          </select>
        </div>

        {/* Severity Filter */}
        <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1 text-xs">
          <ShieldAlert className="w-3.5 h-3.5 text-slate-400" />
          <span className="text-slate-500 font-medium">Conflicts:</span>
          <select
            value={filterSeverity}
            onChange={(e) => setFilterSeverity(e.target.value)}
            className="bg-transparent text-slate-800 font-bold focus:outline-none cursor-pointer"
          >
            <option value="ALL">All Shifts</option>
            <option value="CRITICAL_COVERAGE_GAP" className="text-rose-600">
              Coverage Gaps ({criticalGaps})
            </option>
            <option value="RULE_VIOLATION" className="text-amber-700">
              Labor Violations
            </option>
            <option value="PREFERENCE_WARNING" className="text-indigo-600">
              Preference Warnings
            </option>
          </select>
        </div>

        {/* CSV Export */}
        <button
          onClick={handleExport}
          title="Export current monthly roster matrix to CSV"
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold text-slate-700 bg-white hover:bg-slate-50 hover:text-slate-900 border border-slate-200 transition-all shadow-2xs"
        >
          <Download className="w-3.5 h-3.5 text-slate-500" />
          <span>Export CSV</span>
        </button>
      </div>
    </div>
  );
}
