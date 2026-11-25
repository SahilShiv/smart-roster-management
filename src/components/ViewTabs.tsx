'use client';

import React from 'react';
import { useRoster, TabView } from '@/context/RosterContext';
import {
  Grid,
  Users2,
  Store,
  Layers,
  User,
  Sliders,
} from 'lucide-react';

export default function ViewTabs() {
  const { activeTab, setActiveTab, conflicts, employees, brands } = useRoster();

  const criticalGapsCount = conflicts.filter((c) => c.severity === 'CRITICAL_COVERAGE_GAP').length;

  const tabs: { id: TabView; label: string; icon: React.ReactNode; badge?: string | number; badgeColor?: string }[] = [
    {
      id: 'company',
      label: 'Company Roster',
      icon: <Grid className="w-3.5 h-3.5" />,
      badge: employees.length,
    },
    {
      id: 'pod',
      label: 'Pod Teams',
      icon: <Users2 className="w-3.5 h-3.5" />,
      badge: '4 Pods',
    },
    {
      id: 'brand',
      label: 'Brand Accounts',
      icon: <Store className="w-3.5 h-3.5" />,
      badge: criticalGapsCount > 0 ? `${criticalGapsCount} Gap${criticalGapsCount > 1 ? 's' : ''}` : `${brands.length} Brands`,
      badgeColor: criticalGapsCount > 0 ? 'bg-rose-100 text-rose-700 border-rose-300' : undefined,
    },
    {
      id: 'process',
      label: 'Process Staffing',
      icon: <Layers className="w-3.5 h-3.5" />,
    },
    {
      id: 'employee',
      label: 'Employee Profiles',
      icon: <User className="w-3.5 h-3.5" />,
    },
    {
      id: 'config',
      label: 'Rules & Staff Settings',
      icon: <Sliders className="w-3.5 h-3.5" />,
    },
  ];

  return (
    <div className="border-b border-slate-200 mb-6 flex items-center justify-between overflow-x-auto scrollbar-none gap-2">
      <nav className="flex space-x-1" aria-label="Roster Views">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-3.5 py-2.5 text-xs font-semibold rounded-t-lg transition-all border-b-2 whitespace-nowrap ${
                isActive
                  ? 'border-indigo-600 text-indigo-700 bg-white font-bold shadow-2xs'
                  : 'border-transparent text-slate-500 hover:text-slate-800 hover:bg-slate-100/50'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
              {tab.badge !== undefined && (
                <span
                  className={`ml-1 text-[10px] px-1.5 py-0.2 rounded-full border font-bold ${
                    tab.badgeColor || 'bg-slate-100 text-slate-700 border-slate-200'
                  }`}
                >
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>
    </div>
  );
}
