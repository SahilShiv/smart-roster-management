'use client';

import React from 'react';
import { useRoster, TabView } from '@/context/RosterContext';
import {
  CalendarDays,
  Store,
  Users,
  Layers,
  UserCheck,
  Settings,
} from 'lucide-react';

export default function ViewTabs() {
  const { activeTab, setActiveTab, conflicts, employees } = useRoster();

  const criticalGapsCount = conflicts.filter((c) => c.severity === 'CRITICAL_COVERAGE_GAP').length;

  const tabs: { id: TabView; label: string; icon: React.ReactNode; badge?: string | number; badgeColor?: string }[] = [
    {
      id: 'company',
      label: 'Monthly Roster',
      icon: <CalendarDays className="w-4 h-4" />,
      badge: `${employees.length} Staff`,
    },
    {
      id: 'brand',
      label: 'Brand Coverage',
      icon: <Store className="w-4 h-4" />,
      badge: criticalGapsCount > 0 ? `${criticalGapsCount} Gap` : undefined,
      badgeColor: 'bg-amber-100 text-amber-800 border-amber-300 font-bold',
    },
    {
      id: 'pod',
      label: 'Pods & Teams',
      icon: <Users className="w-4 h-4" />,
    },
    {
      id: 'process',
      label: 'Process Staffing',
      icon: <Layers className="w-4 h-4" />,
    },
    {
      id: 'employee',
      label: 'Individual Staff',
      icon: <UserCheck className="w-4 h-4" />,
    },
    {
      id: 'config',
      label: 'Manage Settings',
      icon: <Settings className="w-4 h-4" />,
    },
  ];

  return (
    <div className="border-b border-slate-200 mb-5 flex items-center justify-between overflow-x-auto scrollbar-none">
      <nav className="flex space-x-2" aria-label="Tabs">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-3.5 py-2.5 text-xs font-semibold rounded-t-lg transition-all border-b-2 whitespace-nowrap cursor-pointer ${
                isActive
                  ? 'border-indigo-600 text-indigo-700 bg-white font-bold'
                  : 'border-transparent text-slate-500 hover:text-slate-800 hover:bg-slate-100/50'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
              {tab.badge !== undefined && (
                <span
                  className={`ml-1 text-[10px] px-1.5 py-0.2 rounded-full border ${
                    tab.badgeColor || 'bg-slate-100 text-slate-600 border-slate-200'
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
