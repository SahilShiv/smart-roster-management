'use client';

import React from 'react';
import {
  BookOpen,
  CheckCircle2,
  ShieldAlert,
  Cpu,
  Layers,
  Sparkles,
  GitFork,
  Scale,
} from 'lucide-react';

export default function ArchitectureGuideView() {
  return (
    <div className="max-w-5xl mx-auto space-y-8 text-slate-800 py-2">
      {/* Hero Summary */}
      <div className="p-6 rounded-2xl bg-gradient-to-br from-indigo-50 via-white to-slate-50 border border-indigo-200 shadow-sm">
        <div className="flex items-center gap-2 text-indigo-700 text-xs font-bold uppercase tracking-wider mb-2">
          <BookOpen className="w-4 h-4" />
          <span>Operations Research & System Architecture Document</span>
        </div>
        <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
          Smart Roster Management: Constraint-Based Resource Engine
        </h2>
        <p className="text-sm text-slate-600 mt-2 leading-relaxed">
          Designed for high-growth D2C operations managing 30+ employees across 4 operational pods, 15 partner brands, and 4 functional processes (CS, ACC, NDR, Retention). Built to solve the underlying mathematical scheduling problem under asymmetric client SLAs, labor limits, and dynamic disruptions.
        </p>
      </div>

      {/* 1. Core Problem Formulation */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4">
        <div className="flex items-center gap-3 pb-3 border-b border-slate-200">
          <div className="p-2 rounded-xl bg-purple-50 text-purple-700">
            <Scale className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900">1. Core Operational Problem & Non-Uniform Structure</h3>
            <p className="text-xs text-slate-500">Why simple spreadsheets fail in growing D2C customer operations</p>
          </div>
        </div>

        <div className="text-xs text-slate-700 space-y-3 leading-relaxed">
          <p>
            Unlike retail or traditional call centers where employees are homogeneous fungible units on rotating shifts, D2C customer operations feature <strong>highly fragmented, asymmetric brand constraints</strong>:
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
              <span className="font-bold text-indigo-800 block text-sm">The 80/20 Staffing Asymmetry:</span>
              <ul className="list-disc list-inside space-y-1 text-slate-600">
                <li><strong className="text-slate-900">80% of Brands (12/15):</strong> Single dedicated employee handling CS + ACC + NDR. When this employee takes a weekly off or leave, the brand has <em>zero natural redundancy</em>.</li>
                <li><strong className="text-slate-900">20% of Brands (3/15):</strong> Multi-resource teams where employees either split processes (CS vs ACC vs NDR) or share high-volume processes (e.g. 2 CS agents required daily).</li>
              </ul>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
              <span className="font-bold text-emerald-800 block text-sm">Calendar vs Schedule Duality:</span>
              <p className="text-slate-600">
                A critical conceptual distinction: <strong>A Brand Operating Calendar is NOT an Employee Schedule</strong>. A brand may operate 365 days/year, but labor policies dictate an employee cannot work 365 days. The system decouples the demand timeline from individual availability.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Mathematical Constraint Hierarchy */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4">
        <div className="flex items-center gap-3 pb-3 border-b border-slate-200">
          <div className="p-2 rounded-xl bg-emerald-50 text-emerald-700">
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900">2. Mathematical Constraint Hierarchy</h3>
            <p className="text-xs text-slate-500">Hard vs Soft Constraint priority ordering</p>
          </div>
        </div>

        <div className="space-y-3 text-xs text-slate-700">
          <div className="p-4 rounded-xl bg-rose-50/60 border border-rose-200 space-y-2">
            <div className="flex items-center gap-2 text-rose-800 font-bold text-sm">
              <ShieldAlert className="w-4 h-4 text-rose-600" />
              <span>HARD CONSTRAINTS (Never Violated Without Flagging)</span>
            </div>
            <ol className="list-decimal list-inside space-y-1.5 text-slate-700 pl-1">
              <li><strong>Mandatory Client Coverage SLA:</strong> If brand B operates on day t, active working staffing must be greater than or equal to minimum staffing required: <code className="px-1.5 py-0.5 rounded bg-white text-emerald-800 border border-emerald-200 font-bold">Staff(B, P, t) &ge; MinStaff(B, P)</code>.</li>
              <li><strong>Approved Leaves &amp; Comp-Offs:</strong> Employees with approved leave on date t cannot be scheduled as WORKING.</li>
              <li><strong>Labor Limit (Max Consecutive Days):</strong> No employee may work more than 6 consecutive calendar days without a mandatory rest day (<code className="px-1.5 py-0.5 rounded bg-white text-amber-800 border border-amber-200 font-bold">ConsecutiveDays &le; 6</code>).</li>
              <li><strong>Process Skill Qualification:</strong> No employee can be assigned to a process without having that skill verified in their profile.</li>
            </ol>
          </div>

          <div className="p-4 rounded-xl bg-indigo-50/60 border border-indigo-200 space-y-2">
            <div className="flex items-center gap-2 text-indigo-800 font-bold text-sm">
              <Sparkles className="w-4 h-4 text-indigo-600" />
              <span>SOFT CONSTRAINTS (Optimized When Feasible)</span>
            </div>
            <ol className="list-decimal list-inside space-y-1.5 text-slate-700 pl-1">
              <li><strong>Preferred Weekly Off Day:</strong> Honor employee&apos;s requested day of rest (e.g. Sunday) provided it does not create a client coverage breach.</li>
              <li><strong>Workload Equity:</strong> Distribute total monthly working shifts evenly across all agents (~25-26 shifts in a 30-day month).</li>
              <li><strong>Pod Locality:</strong> Keep emergency backup coverage inside the same operational pod to minimize operational context switching.</li>
            </ol>
          </div>
        </div>
      </section>

      {/* 3. Two-Pass Scheduling Algorithm Architecture */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4">
        <div className="flex items-center gap-3 pb-3 border-b border-slate-200">
          <div className="p-2 rounded-xl bg-indigo-50 text-indigo-700">
            <Cpu className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900">3. Two-Pass Constraint Solver Algorithm</h3>
            <p className="text-xs text-slate-500">Deterministic execution pipeline in generator.ts</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
            <span className="font-bold text-indigo-800 block text-sm">Pass 1: Hard Constraints & Coverage Protection</span>
            <ul className="space-y-1.5 text-slate-600 list-disc list-inside">
              <li>Locks approved leaves, sick leaves, and compensatory offs into entries.</li>
              <li>Evaluates brand operating calendars: closed days (holidays/Sundays) default to PUBLIC_HOLIDAY or WEEKLY_OFF.</li>
              <li><strong>Multi-Employee Staggering:</strong> For brands with two or more agents on the same process, partitions days into weekly buckets and staggers off-days so no two agents take the same day off when demand exists.</li>
              <li>Prioritizes client coverage over preferred off-days.</li>
            </ul>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
            <span className="font-bold text-emerald-800 block text-sm">Pass 2: Fairness & Soft Constraints</span>
            <ul className="space-y-1.5 text-slate-600 list-disc list-inside">
              <li>Enforces maximum consecutive working days (max 6 days). If an agent reaches day 7, injects a rest day and alerts operations to provide backup.</li>
              <li>Honors preferred off-days whenever doing so leaves sufficient staffing.</li>
              <li>Generates rich explanation warnings when preferred off-days are overridden for client SLAs.</li>
            </ul>
          </div>
        </div>
      </section>

      {/* 4. Smart Backup Recommendation Scoring Formula */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4">
        <div className="flex items-center gap-3 pb-3 border-b border-slate-200">
          <div className="p-2 rounded-xl bg-amber-50 text-amber-700">
            <GitFork className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900">4. Smart Backup Ranking & Scoring Formula</h3>
            <p className="text-xs text-slate-500">How impactAnalyzer.ts ranks replacement candidates</p>
          </div>
        </div>

        <div className="text-xs text-slate-700 space-y-3 leading-relaxed">
          <p>
            When an employee becomes unavailable (e.g. sudden medical leave, shift swap), the engine scans all available employees across pods and computes a heuristic suitability score (0 to 100):
          </p>

          <div className="p-4 rounded-xl bg-slate-900 font-mono text-[11px] text-emerald-400 border border-slate-800">
            Score = (ProcessSkillMatch ? 40 : 0)<br />
            &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;+ (SamePod ? 25 : 10)<br />
            &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;+ (Status == &apos;WEEKLY_OFF&apos; ? 30 : (Allocation &lt; 100% ? 20 : 0))<br />
            &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;+ (Role == &apos;Pod Lead&apos; ? 5 : 0)
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1 text-slate-700">
            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
              <span className="font-bold text-emerald-700 block mb-1">95% Match:</span>
              Same Pod + Matching Skill + Scheduled on Weekly Off.
            </div>
            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
              <span className="font-bold text-indigo-700 block mb-1">80-85% Match:</span>
              Pod Lead / Same Pod with &lt;100% current daily allocation.
            </div>
            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
              <span className="font-bold text-blue-700 block mb-1">70-75% Match:</span>
              Cross-Pod backup qualified in skill, on weekly off.
            </div>
          </div>
        </div>
      </section>

      {/* 5. Vercel Zero Cold-Start Architecture */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-3">
        <div className="flex items-center gap-3 pb-3 border-b border-slate-200">
          <div className="p-2 rounded-xl bg-sky-50 text-sky-700">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900">5. Vercel Zero Cold-Start Deployment Guarantee</h3>
            <p className="text-xs text-slate-500">Reliability without fragile external DB connection pooling</p>
          </div>
        </div>

        <p className="text-xs text-slate-700 leading-relaxed">
          To ensure 100% uptime, instant preview testing by recruiters, and zero database timeout or connection pool exhaustion errors on Vercel Serverless Functions, the system utilizes a <strong>Deterministic Synchronized Store</strong> architecture:
        </p>

        <ul className="text-xs text-slate-600 list-disc list-inside space-y-1 pl-1">
          <li><strong>Client + Server Parity:</strong> Core algorithm modules (<code className="text-indigo-700 font-semibold">generator.ts</code>, <code className="text-indigo-700 font-semibold">validator.ts</code>, <code className="text-indigo-700 font-semibold">impactAnalyzer.ts</code>) are pure TypeScript functions accessible via both Next.js App Router API endpoints (<code className="text-slate-800">/api/roster/...</code>) and client-side React Context.</li>
          <li><strong>Zero Cold-Starts:</strong> Instant interactive edits, one-click backup assignments, and sudden leave simulations execute in sub-millisecond time.</li>
          <li><strong>Browser LocalStorage Persistence + Seed Reset:</strong> Reviewers can modify schedules, simulate leaves, add new brands/employees, and reset back to clean seed data with 1 click.</li>
        </ul>
      </section>
    </div>
  );
}
