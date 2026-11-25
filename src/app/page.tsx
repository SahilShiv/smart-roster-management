'use client';

import React from 'react';
import Navbar from '@/components/Navbar';
import KPISummaryCards from '@/components/KPISummaryCards';
import TopControlBar from '@/components/TopControlBar';
import ViewTabs from '@/components/ViewTabs';

import CompanyWideView from '@/components/views/CompanyWideView';
import PodWiseView from '@/components/views/PodWiseView';
import BrandWiseView from '@/components/views/BrandWiseView';
import ProcessWiseView from '@/components/views/ProcessWiseView';
import EmployeeWiseView from '@/components/views/EmployeeWiseView';
import ConfigManagerView from '@/components/views/ConfigManagerView';

import CellEditModal from '@/components/CellEditModal';
import ConflictDrawer from '@/components/ConflictDrawer';
import ImpactModal from '@/components/ImpactModal';
import ArchitectureModal from '@/components/ArchitectureModal';

import { useRoster } from '@/context/RosterContext';

export default function HomePage() {
  const { activeTab, isHydrated } = useRoster();

  if (!isHydrated) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center text-slate-500">
        <div className="w-8 h-8 border-3 border-indigo-600 border-t-transparent rounded-full animate-spin mb-3" />
        <p className="text-xs font-semibold text-slate-600">Loading Operations Workspace...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 antialiased">
      <Navbar />

      <main className="flex-1 max-w-[1720px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <KPISummaryCards />
        <TopControlBar />
        <ViewTabs />

        {/* Dynamic View Tab Body */}
        <div className="transition-all duration-150">
          {activeTab === 'company' && <CompanyWideView />}
          {activeTab === 'pod' && <PodWiseView />}
          {activeTab === 'brand' && <BrandWiseView />}
          {activeTab === 'process' && <ProcessWiseView />}
          {activeTab === 'employee' && <EmployeeWiseView />}
          {activeTab === 'config' && <ConfigManagerView />}
        </div>
      </main>

      {/* Global Interactive Drawers & Modals */}
      <CellEditModal />
      <ConflictDrawer />
      <ImpactModal />
      <ArchitectureModal />

      {/* Footer */}
      <footer className="border-t border-slate-200/80 bg-white py-4 text-xs text-slate-500">
        <div className="max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-slate-800">RosterOps</span>
            <span>&bull;</span>
            <span>DataStraw Operations Research Assessment</span>
          </div>
          <div className="flex items-center gap-4 text-slate-400">
            <span>Next.js 16 App Router</span>
            <span>&bull;</span>
            <span>Deterministic Constraint Solver</span>
            <span>&bull;</span>
            <span>TypeScript</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
