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
    searchQuery,
    setSearchQuery,
    employees,
    entries,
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
    notify('Roster Downloaded', `Exported CSV for ${MONTH_NAMES[month - 1]} ${year}`, 'info');
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-3 mb-5 flex flex-wrap items-center justify-between gap-3 shadow-xs">
      {/* 1. Month Navigation */}
      <div className="flex items-center gap-1.5 bg-slate-100 rounded-lg p-1">
        <button
          onClick={handlePrevMonth}
          className="p-1 rounded hover:bg-white text-slate-600 hover:text-slate-900 transition-colors"
          title="Previous Month"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
        <div className="px-3 text-xs font-bold text-slate-800 min-w-[120px] text-center select-none">
          {MONTH_NAMES[month - 1]} {year}
        </div>
        <button
          onClick={handleNextMonth}
          className="p-1 rounded hover:bg-white text-slate-600 hover:text-slate-900 transition-colors"
          title="Next Month"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* 2. Simple Search */}
      <div className="flex-1 min-w-[200px] max-w-sm">
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search staff, brand, or process..."
            className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-8 pr-7 py-1.5 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-indigo-500 transition-all"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* 3. Pod Filter & CSV Export */}
      <div className="flex items-center gap-2">
        <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs">
          <Filter className="w-3.5 h-3.5 text-slate-400" />
          <select
            value={filterPodId}
            onChange={(e) => setFilterPodId(e.target.value)}
            className="bg-transparent text-slate-700 font-semibold focus:outline-none cursor-pointer"
          >
            <option value="ALL">All Pods (4)</option>
            {pods.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name.split('(')[0].trim()}
              </option>
            ))}
          </select>
        </div>

        <button
          onClick={handleExport}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-700 hover:text-slate-900 bg-white hover:bg-slate-50 border border-slate-200 transition-all shadow-2xs"
        >
          <Download className="w-3.5 h-3.5 text-slate-500" />
          <span>Export CSV</span>
        </button>
      </div>
    </div>
  );
}
