'use client';

import React from 'react';
import { useRoster } from '@/context/RosterContext';
import {
  Users,
  Store,
  CheckCircle2,
  AlertTriangle,
  Clock,
  HeartHandshake,
} from 'lucide-react';

export default function KPISummaryCards() {
  const { kpis, setFilterSeverity, setActiveTab, setQuickFilter } = useRoster();

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 mb-6">
      {/* 1. Total Staff */}
      <div className="p-4 rounded-xl bg-white border border-slate-200/90 shadow-2xs flex flex-col justify-between hover:border-slate-300 transition-colors">
        <div className="flex items-center justify-between text-slate-500 mb-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Total Staff</span>
          <div className="p-1.5 rounded-lg bg-indigo-50 text-indigo-700">
            <Users className="w-3.5 h-3.5" />
          </div>
        </div>
        <div>
          <div className="text-2xl font-extrabold text-slate-900 tracking-tight tabular-nums">{kpis.totalEmployees}</div>
          <div className="text-[11px] text-slate-500 mt-0.5 font-medium">4 Pods &bull; 4 Pod Leads</div>
        </div>
      </div>

      {/* 2. Total Brands */}
      <div className="p-4 rounded-xl bg-white border border-slate-200/90 shadow-2xs flex flex-col justify-between hover:border-slate-300 transition-colors">
        <div className="flex items-center justify-between text-slate-500 mb-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Brands Managed</span>
          <div className="p-1.5 rounded-lg bg-purple-50 text-purple-700">
            <Store className="w-3.5 h-3.5" />
          </div>
        </div>
        <div>
          <div className="text-2xl font-extrabold text-slate-900 tracking-tight tabular-nums">{kpis.totalBrands}</div>
          <div className="text-[11px] text-slate-500 mt-0.5 font-medium">12 Dedicated &bull; 3 Shared</div>
        </div>
      </div>

      {/* 3. Coverage Health % */}
      <div className="p-4 rounded-xl bg-white border border-slate-200/90 shadow-2xs flex flex-col justify-between hover:border-slate-300 transition-colors">
        <div className="flex items-center justify-between text-slate-500 mb-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">SLA Coverage</span>
          <div
            className={`p-1.5 rounded-lg ${
              kpis.coverageHealthPercent >= 95
                ? 'bg-emerald-50 text-emerald-700'
                : kpis.coverageHealthPercent >= 80
                ? 'bg-amber-50 text-amber-700'
                : 'bg-rose-50 text-rose-700'
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
          </div>
        </div>
        <div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl font-extrabold text-slate-900 tracking-tight tabular-nums">{kpis.coverageHealthPercent}%</span>
            <span className="text-[10px] text-slate-400 font-semibold">Protected</span>
          </div>
          <div className="w-full bg-slate-100 rounded-full h-1.5 mt-2 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                kpis.coverageHealthPercent >= 95
                  ? 'bg-emerald-500'
                  : kpis.coverageHealthPercent >= 80
                  ? 'bg-amber-500'
                  : 'bg-rose-500'
              }`}
              style={{ width: `${kpis.coverageHealthPercent}%` }}
            />
          </div>
        </div>
      </div>

      {/* 4. Critical Coverage Gaps */}
      <button
        onClick={() => {
          setFilterSeverity('CRITICAL_COVERAGE_GAP');
          setQuickFilter('gaps');
          setActiveTab('company');
        }}
        className={`p-4 rounded-xl bg-white border shadow-2xs flex flex-col justify-between text-left transition-all group cursor-pointer ${
          kpis.criticalGapsCount > 0 ? 'border-rose-300 hover:border-rose-400 bg-rose-50/20' : 'border-slate-200/90 hover:border-slate-300'
        }`}
      >
        <div className="flex items-center justify-between text-slate-500 mb-2 w-full">
          <span className={`text-[11px] font-bold uppercase tracking-wider ${kpis.criticalGapsCount > 0 ? 'text-rose-700' : 'text-slate-500'}`}>
            Coverage Gaps
          </span>
          <div className="p-1.5 rounded-lg bg-rose-50 text-rose-700 group-hover:scale-105 transition-transform">
            <AlertTriangle className="w-3.5 h-3.5" />
          </div>
        </div>
        <div>
          <div className={`text-2xl font-extrabold tracking-tight tabular-nums ${kpis.criticalGapsCount > 0 ? 'text-rose-600' : 'text-slate-900'}`}>
            {kpis.criticalGapsCount}
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5 font-medium group-hover:text-rose-700 transition-colors">
            {kpis.criticalGapsCount > 0 ? 'Click to resolve' : 'Zero unassigned'}
          </div>
        </div>
      </button>

      {/* 5. Rule Violations */}
      <button
        onClick={() => {
          setFilterSeverity('RULE_VIOLATION');
          setActiveTab('company');
        }}
        className="p-4 rounded-xl bg-white border border-slate-200/90 hover:border-amber-300 shadow-2xs flex flex-col justify-between text-left transition-all group cursor-pointer"
      >
        <div className="flex items-center justify-between text-slate-500 mb-2 w-full">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Labor Violations</span>
          <div className="p-1.5 rounded-lg bg-amber-50 text-amber-700 group-hover:scale-105 transition-transform">
            <Clock className="w-3.5 h-3.5" />
          </div>
        </div>
        <div>
          <div className="text-2xl font-extrabold text-slate-900 tracking-tight tabular-nums">{kpis.ruleViolationsCount}</div>
          <div className="text-[11px] text-slate-500 mt-0.5 font-medium">Max 6 consecutive days</div>
        </div>
      </button>

      {/* 6. Preference Overrides */}
      <button
        onClick={() => {
          setFilterSeverity('PREFERENCE_WARNING');
          setActiveTab('company');
        }}
        className="p-4 rounded-xl bg-white border border-slate-200/90 hover:border-indigo-300 shadow-2xs flex flex-col justify-between text-left transition-all group cursor-pointer"
      >
        <div className="flex items-center justify-between text-slate-500 mb-2 w-full">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Off Overrides</span>
          <div className="p-1.5 rounded-lg bg-indigo-50 text-indigo-700 group-hover:scale-105 transition-transform">
            <HeartHandshake className="w-3.5 h-3.5" />
          </div>
        </div>
        <div>
          <div className="text-2xl font-extrabold text-slate-900 tracking-tight tabular-nums">{kpis.preferenceWarningsCount}</div>
          <div className="text-[11px] text-slate-500 mt-0.5 font-medium">Shift coverage priority</div>
        </div>
      </button>
    </div>
  );
}
