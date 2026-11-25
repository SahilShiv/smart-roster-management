'use client';

import React, { useState } from 'react';
import { useRoster } from '@/context/RosterContext';
import {
  X,
  BookOpen,
  Scale,
  Layers,
  Cpu,
  GitFork,
  CheckCircle2,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';

export default function ArchitectureModal() {
  const { docsModalOpen, setDocsModalOpen } = useRoster();
  const [activeSection, setActiveSection] = useState<'problem' | 'constraints' | 'algorithm' | 'scoring' | 'architecture'>('problem');

  if (!docsModalOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-slate-900/40 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="w-full max-w-4xl bg-white border border-slate-200 rounded-2xl shadow-2xl flex flex-col max-h-[90vh] overflow-hidden">
        {/* Modal Header */}
        <div className="p-4 sm:px-6 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-indigo-50 border border-indigo-200 flex items-center justify-center text-indigo-700">
              <BookOpen className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-900">Operations Research & System Architecture</h2>
              <p className="text-xs text-slate-500">Mathematical formulation, constraint hierarchy, and algorithmic solver</p>
            </div>
          </div>
          <button
            onClick={() => setDocsModalOpen(false)}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Sub-navigation Bar */}
        <div className="flex items-center gap-1 p-2 border-b border-slate-200 bg-white overflow-x-auto text-xs">
          <button
            onClick={() => setActiveSection('problem')}
            className={`px-3 py-1.5 rounded-lg font-semibold whitespace-nowrap transition-all ${
              activeSection === 'problem' ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            1. Problem Formulation
          </button>
          <button
            onClick={() => setActiveSection('constraints')}
            className={`px-3 py-1.5 rounded-lg font-semibold whitespace-nowrap transition-all ${
              activeSection === 'constraints' ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            2. Constraint Hierarchy
          </button>
          <button
            onClick={() => setActiveSection('algorithm')}
            className={`px-3 py-1.5 rounded-lg font-semibold whitespace-nowrap transition-all ${
              activeSection === 'algorithm' ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            3. Two-Pass Algorithm
          </button>
          <button
            onClick={() => setActiveSection('scoring')}
            className={`px-3 py-1.5 rounded-lg font-semibold whitespace-nowrap transition-all ${
              activeSection === 'scoring' ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            4. Smart Backup Scoring
          </button>
          <button
            onClick={() => setActiveSection('architecture')}
            className={`px-3 py-1.5 rounded-lg font-semibold whitespace-nowrap transition-all ${
              activeSection === 'architecture' ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            5. Deployment & Parity
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-5 text-xs text-slate-700 leading-relaxed">
          {activeSection === 'problem' && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-indigo-800 font-bold text-sm">
                <Scale className="w-4 h-4 text-indigo-600" />
                <span>The D2C Operational Problem: Non-Uniform Staffing & Fragile Redundancy</span>
              </div>
              <p>
                Unlike retail shifts where staff are homogeneous units, D2C customer operations feature <strong>asymmetric client SLAs and non-uniform team structures</strong>:
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <h4 className="font-bold text-slate-900 mb-1">80% Single-Resource Rule (12 Brands)</h4>
                  <p className="text-slate-600">
                    Managed by 1 single dedicated agent handling CS + ACC + NDR. When this employee takes a rest day or medical leave, the client account faces an immediate coverage shortfall.
                  </p>
                </div>
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <h4 className="font-bold text-slate-900 mb-1">20% Multi-Resource Rule (3 Brands)</h4>
                  <p className="text-slate-600">
                    Staffed by 2 to 3 agents who either specialize in separate processes (e.g. CS vs ACC vs NDR on GlowBotanics) or share high-volume demand (e.g. 2 CS agents required daily on FitPro).
                  </p>
                </div>
              </div>
              <div className="p-4 rounded-xl bg-indigo-50/60 border border-indigo-200">
                <h4 className="font-bold text-indigo-900 mb-1">Calendar vs Schedule Duality</h4>
                <p className="text-slate-700">
                  A Brand Operating Calendar is not an Employee Schedule. Brands may operate 365 days a year, but labor policies dictate employees cannot work 365 days. The solver decouples client demand from employee availability.
                </p>
              </div>
            </div>
          )}

          {activeSection === 'constraints' && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-indigo-800 font-bold text-sm">
                <Layers className="w-4 h-4 text-indigo-600" />
                <span>Mathematical Constraint Hierarchy</span>
              </div>

              <div className="p-4 rounded-xl bg-rose-50/70 border border-rose-200 space-y-2">
                <div className="flex items-center gap-1.5 font-bold text-rose-800">
                  <ShieldAlert className="w-4 h-4 text-rose-600" />
                  <span>Hard Constraints (Never Silently Breached)</span>
                </div>
                <ul className="list-disc list-inside space-y-1 text-slate-700">
                  <li><strong>Client Coverage SLA:</strong> If brand operates on date t, active working staff must satisfy minimum staffing required (<code className="px-1 py-0.5 rounded bg-white text-emerald-800 font-bold border border-emerald-200">Staff &ge; MinStaff</code>).</li>
                  <li><strong>Approved Absences:</strong> Approved planned leaves and comp-offs take absolute precedence.</li>
                  <li><strong>Labor Limit:</strong> Maximum 6 consecutive calendar working days without a mandatory rest day.</li>
                  <li><strong>Skill Verification:</strong> Agents can only be assigned to processes they are certified in.</li>
                </ul>
              </div>

              <div className="p-4 rounded-xl bg-indigo-50/70 border border-indigo-200 space-y-2">
                <div className="flex items-center gap-1.5 font-bold text-indigo-800">
                  <Sparkles className="w-4 h-4 text-indigo-600" />
                  <span>Soft Constraints (Optimized When Feasible)</span>
                </div>
                <ul className="list-disc list-inside space-y-1 text-slate-700">
                  <li><strong>Preferred Weekly Off:</strong> Honor employee&apos;s requested off-day provided client coverage is preserved.</li>
                  <li><strong>Fairness & Workload Equity:</strong> Target ~25-26 shifts per month per employee across the team.</li>
                  <li><strong>Pod Locality:</strong> Prioritize backup allocations from within the same operational pod.</li>
                </ul>
              </div>
            </div>
          )}

          {activeSection === 'algorithm' && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-indigo-800 font-bold text-sm">
                <Cpu className="w-4 h-4 text-indigo-600" />
                <span>Two-Pass Constraint Solver Algorithm</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
                  <h4 className="font-bold text-slate-900">Pass 1: Coverage Protection & Staggering</h4>
                  <ul className="list-disc list-inside space-y-1 text-slate-600">
                    <li>Injects approved leaves and public holiday closures.</li>
                    <li>Evaluates brand operating calendars (365 days vs Sundays off).</li>
                    <li>Staggers off-days across multi-employee brands so minimum staffing is preserved.</li>
                    <li>Client coverage takes precedence over preferred rest days.</li>
                  </ul>
                </div>
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
                  <h4 className="font-bold text-slate-900">Pass 2: Fairness & Labor Audits</h4>
                  <ul className="list-disc list-inside space-y-1 text-slate-600">
                    <li>Audits streaks: forces rest day if consecutive working days reaches 7.</li>
                    <li>Honors preferred off-days whenever non-conflicting.</li>
                    <li>Generates diagnostic warnings when preferred rest days are overridden.</li>
                  </ul>
                </div>
              </div>
            </div>
          )}

          {activeSection === 'scoring' && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-indigo-800 font-bold text-sm">
                <GitFork className="w-4 h-4 text-indigo-600" />
                <span>Smart Backup Ranking & Scoring Formula</span>
              </div>
              <p>
                When an employee becomes unavailable, the system scans all qualified staff across pods and computes a heuristic suitability score (0 to 100):
              </p>
              <div className="p-4 rounded-xl bg-slate-900 text-emerald-400 font-mono text-[11px] leading-relaxed">
                Score = (ProcessSkillMatch ? 40 : 0)<br />
                &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;+ (SamePod ? 25 : 10)<br />
                &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;+ (Status == &apos;WEEKLY_OFF&apos; ? 30 : (Allocation &lt; 100% ? 20 : 0))<br />
                &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;+ (Role == &apos;Pod Lead&apos; ? 5 : 0)
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-slate-700">
                <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                  <strong className="text-emerald-700 block mb-0.5">95% Match:</strong>
                  Same Pod + Skill Match + Scheduled on Weekly Off.
                </div>
                <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                  <strong className="text-indigo-700 block mb-0.5">80-85% Match:</strong>
                  Pod Lead or Agent with spare capacity (&lt;100% allocation).
                </div>
                <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                  <strong className="text-blue-700 block mb-0.5">70-75% Match:</strong>
                  Cross-pod qualified agent on weekly off.
                </div>
              </div>
            </div>
          )}

          {activeSection === 'architecture' && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-indigo-800 font-bold text-sm">
                <CheckCircle2 className="w-4 h-4 text-indigo-600" />
                <span>Zero Cold-Start Architecture & Vercel Resilience</span>
              </div>
              <p>
                To avoid cold-start database connection timeouts and pooling issues on Vercel Serverless Functions, the application employs a <strong>Deterministic Synchronized Store</strong>:
              </p>
              <ul className="list-disc list-inside space-y-1.5 text-slate-600 pl-1">
                <li><strong>Dual Execution Parity:</strong> Core algorithm modules are accessible both via Next.js Route Handlers (`/api/roster/...`) and directly in the client React context for sub-millisecond execution.</li>
                <li><strong>Browser Persistence + Reset:</strong> Changes persist in localStorage, allowing reviewers to test live CRUD modifications, run sudden leave simulations, and reset back to clean seed data with 1 click.</li>
              </ul>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-4 border-t border-slate-200 bg-slate-50 flex items-center justify-end">
          <button
            onClick={() => setDocsModalOpen(false)}
            className="px-4 py-2 rounded-lg text-xs font-bold bg-slate-900 hover:bg-slate-800 text-white transition-colors"
          >
            Close Documentation
          </button>
        </div>
      </div>
    </div>
  );
}
