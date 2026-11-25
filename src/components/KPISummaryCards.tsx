'use client';

import React from 'react';
import { useRoster } from '@/context/RosterContext';
import {
  Users,
  Store,
  ShieldCheck,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
} from 'lucide-react';

export default function KPISummaryCards() {
  const { kpis, conflicts, setActiveConflictDrawer } = useRoster();

  const criticalGaps = conflicts.filter((c) => c.severity === 'CRITICAL_COVERAGE_GAP');
  const firstCriticalGap = criticalGaps[0];

  return (
    <div className="space-y-3 mb-6">
      {/* Top 3 Clean Stat Cards + Action Banner */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
        {/* Stat 1: Total Staff */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-lg bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 shrink-0">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs font-medium text-slate-500">Active Staff</div>
            <div className="text-xl font-bold text-slate-900 tracking-tight">{kpis.totalEmployees} Employees</div>
            <div className="text-[11px] text-slate-400">Across 4 Operational Pods</div>
          </div>
        </div>

        {/* Stat 2: Brands Managed */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-lg bg-purple-50 border border-purple-100 flex items-center justify-center text-purple-600 shrink-0">
            <Store className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs font-medium text-slate-500">D2C Brands</div>
            <div className="text-xl font-bold text-slate-900 tracking-tight">{kpis.totalBrands} Partner Brands</div>
            <div className="text-[11px] text-slate-400">12 Dedicated &bull; 3 Multi-agent</div>
          </div>
        </div>

        {/* Stat 3: Coverage Health */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs flex items-center gap-3.5">
          <div
            className={`w-11 h-11 rounded-lg border flex items-center justify-center shrink-0 ${
              kpis.coverageHealthPercent >= 95
                ? 'bg-emerald-50 border-emerald-100 text-emerald-600'
                : 'bg-amber-50 border-amber-100 text-amber-600'
            }`}
          >
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div className="flex-1">
            <div className="text-xs font-medium text-slate-500">Client Coverage</div>
            <div className="text-xl font-bold text-slate-900 tracking-tight">
              {kpis.coverageHealthPercent}% SLA Met
            </div>
            <div className="w-full bg-slate-100 rounded-full h-1.5 mt-1.5 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  kpis.coverageHealthPercent >= 95 ? 'bg-emerald-500' : 'bg-amber-500'
                }`}
                style={{ width: `${kpis.coverageHealthPercent}%` }}
              />
            </div>
          </div>
        </div>

        {/* Stat 4 / Action Alert Banner: Shows exact issue if any */}
        {firstCriticalGap ? (
          <div
            onClick={() => setActiveConflictDrawer(firstCriticalGap)}
            className="bg-amber-50/80 border border-amber-200/90 rounded-xl p-4 shadow-xs flex items-center justify-between gap-3 cursor-pointer hover:bg-amber-100/70 transition-all group"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-lg bg-amber-500 text-white flex items-center justify-center shrink-0 shadow-2xs">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-bold text-amber-900 truncate">
                  Coverage Gap on {firstCriticalGap.date}
                </div>
                <p className="text-[11px] text-amber-800 line-clamp-1 mt-0.5">
                  {firstCriticalGap.brandName || 'Brand'} needs backup staff
                </p>
              </div>
            </div>
            <button className="px-2.5 py-1.5 rounded-lg text-xs font-bold bg-white text-amber-900 border border-amber-300 shadow-2xs group-hover:border-amber-400 shrink-0 flex items-center gap-1">
              <span>Fix</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>
        ) : (
          <div className="bg-emerald-50/60 border border-emerald-200/80 rounded-xl p-4 shadow-xs flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-emerald-500 text-white flex items-center justify-center shrink-0 shadow-2xs">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs font-bold text-emerald-900">All Shifts Covered</div>
              <p className="text-[11px] text-emerald-700 mt-0.5">
                Every brand has required staff scheduled
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
