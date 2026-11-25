'use client';

import React from 'react';
import { useRoster } from '@/context/RosterContext';
import {
  CalendarDays,
  RotateCcw,
  Sparkles,
  Zap,
  BookOpen,
  AlertCircle,
} from 'lucide-react';

export default function Navbar() {
  const {
    resetToSeed,
    simulateSuddenLeave,
    generateRosterAction,
    isGenerating,
    setDocsModalOpen,
    conflicts,
  } = useRoster();

  const criticalGapsCount = conflicts.filter((c) => c.severity === 'CRITICAL_COVERAGE_GAP').length;

  return (
    <header className="border-b border-slate-200/90 bg-white/95 backdrop-blur sticky top-0 z-40 text-slate-900 shadow-2xs">
      <div className="max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Left: Brand Identity */}
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-slate-900 flex items-center justify-center text-white shadow-xs">
            <CalendarDays className="w-5 h-5 text-indigo-400" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-base tracking-tight text-slate-900">RosterOps</span>
              <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
                DataStraw D2C
              </span>
            </div>
            <p className="text-[11px] text-slate-500 font-medium">
              Multi-Brand Resource Allocation & Scheduling Engine
            </p>
          </div>
        </div>

        {/* Center: System SLA Status */}
        <div className="hidden lg:flex items-center gap-3 text-xs">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200/80 text-slate-700 font-medium">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>4 Pods &bull; 15 Brands &bull; 32 Agents</span>
          </div>

          {criticalGapsCount > 0 ? (
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 font-semibold animate-pulse">
              <AlertCircle className="w-3.5 h-3.5" />
              <span>{criticalGapsCount} Coverage Gap(s) Need Backup</span>
            </div>
          ) : (
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 font-semibold">
              <span>All 15 Brands Covered</span>
            </div>
          )}
        </div>

        {/* Right: Operational Actions */}
        <div className="flex items-center gap-2">
          {/* Docs & Architecture Modal Trigger */}
          <button
            onClick={() => setDocsModalOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-700 hover:text-indigo-600 hover:bg-indigo-50/60 border border-slate-200 transition-colors"
            title="Inspect operations research logic, constraints hierarchy, and mathematical formulation"
          >
            <BookOpen className="w-3.5 h-3.5 text-indigo-600" />
            <span className="hidden sm:inline">Docs &amp; Logic</span>
          </button>

          {/* Simulate Sudden Leave Trigger */}
          <button
            onClick={() => simulateSuddenLeave()}
            title="Simulate sudden medical absence on single-agent 365-day brand to test dynamic backup recommendations"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-300 transition-all shadow-2xs"
          >
            <Zap className="w-3.5 h-3.5 text-amber-600 fill-amber-500" />
            <span className="hidden sm:inline">Simulate</span> Absence
          </button>

          {/* Recalculate Roster */}
          <button
            onClick={() => generateRosterAction()}
            disabled={isGenerating}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold bg-slate-900 hover:bg-slate-800 text-white transition-all shadow-xs disabled:opacity-50"
          >
            <Sparkles className={`w-3.5 h-3.5 text-indigo-400 ${isGenerating ? 'animate-spin' : ''}`} />
            <span>{isGenerating ? 'Solving...' : 'Recalculate Roster'}</span>
          </button>

          {/* Reset */}
          <button
            onClick={() => {
              if (window.confirm('Reset all schedules and overrides to clean seed dataset?')) {
                resetToSeed();
              }
            }}
            title="Reset to default seed data"
            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 border border-slate-200 transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
}
